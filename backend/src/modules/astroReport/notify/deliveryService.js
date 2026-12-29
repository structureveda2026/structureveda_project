import { exec, rows } from "../db.js";
import { AppError } from "../utils/errors.js";
import { createKeyedLock } from "../utils/keyedLock.js";
import { REFERENCE_PATTERN } from "../utils/reference.js";
import { newOrderMessage, reportMessage } from "./messages.js";
import { chatLink } from "./whatsapp.js";

const CHANNELS = ["email", "whatsapp"];
const CONTENT_SECTIONS = ["charts", "dasha", "favourable", "gems", "yearly", "monthly"];
const isLocal = (url) => /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(url);

export const createSendLog = () => ({
  async add(reference, channel, status, detail = null) {
    await exec(
      `INSERT INTO astro_report_sends (booking_reference, channel, status, detail) VALUES ($1,$2,$3,$4)`,
      [reference, channel, status, detail],
    );
  },
  async list(reference) {
    return rows(
      `SELECT channel, status, detail, created_at AS "createdAt" FROM astro_report_sends
        WHERE booking_reference = $1 ORDER BY id DESC LIMIT 30`,
      [reference],
    );
  },
  /** True exactly once per booking, however many times payment is confirmed. */
  async claimAdminNotice(reference) {
    const result = await rows(
      `UPDATE astro_report_bookings SET admin_notified_at = now()
        WHERE reference = $1 AND admin_notified_at IS NULL RETURNING id`,
      [reference],
    );
    return result.length === 1;
  },
});

/** Sends a finished report to the customer, and new-order alerts to the admin. */
export const createDeliveryService = ({
  config,
  notifyConfig,
  mailer,
  whatsapp,
  bookingRepo,
  reportService,
  log = createSendLog(),
  logger = console,
  env = process.env,
}) => {
  const lock = createKeyedLock();

  const requireBooking = async (reference) => {
    const booking = REFERENCE_PATTERN.test(String(reference)) && (await bookingRepo.findByReference(reference));
    if (!booking) throw new AppError(404, "NOT_FOUND", "Booking not found.");
    return booking;
  };

  const sendNow = async (reference, channels) => {
    const booking = await requireBooking(reference);
    if (booking.status !== "PAID") {
      throw new AppError(409, "NOT_PAID", "Only a paid booking's report can be sent.");
    }
    const { report } = await reportService.adminGetReport(reference);
    if (!report) throw new AppError(409, "NO_REPORT", "Save the report before sending it.");
    if (!CONTENT_SECTIONS.some((key) => report.data[key])) {
      throw new AppError(409, "EMPTY_REPORT", "The report has only the customer's details. Add predictions first.");
    }
    if (env.NODE_ENV === "production" && isLocal(config.returnBaseUrl)) {
      throw new AppError(503, "BAD_LINK", "Set FRONTEND_URL to your website address; the report link points to localhost.");
    }

    const published = await reportService.adminPublish(reference);
    const link = published.report.reportUrl;
    const message = reportMessage({
      name: booking.customer.fullName,
      link,
      reference,
      productName: config.product.name,
    });

    const results = {};
    for (const channel of channels) {
      try {
        if (channel === "email") {
          if (!mailer.configured) {
            results.email = { status: "NOT_CONFIGURED", detail: "SMTP settings are missing on the server." };
            continue;
          }
          await mailer.send({ to: booking.customer.email, ...message });
          results.email = { status: "SENT", detail: booking.customer.email };
        } else if (!whatsapp.apiConfigured) {
          results.whatsapp = { status: "MANUAL", link: chatLink(booking.customer.whatsapp, message.whatsapp) };
          continue;
        } else {
          await whatsapp.sendTemplate({ to: booking.customer.whatsapp, name: booking.customer.fullName, link });
          results.whatsapp = { status: "SENT", detail: booking.customer.whatsapp };
        }
      } catch (error) {
        logger.error(`[astro-report] ${channel} send failed for ${reference}: ${error.message}`);
        results[channel] = { status: "FAILED", detail: String(error.message).slice(0, 300) };
      }
      await log.add(reference, channel, results[channel].status, results[channel].detail ?? null);
    }

    if (Object.values(results).some((r) => r.status === "SENT")) {
      await bookingRepo.updateDelivery(reference, {
        deliveryStatus: "DELIVERED",
        deliveryNote: booking.deliveryNote,
      });
    }
    return { results, reportUrl: link };
  };

  return {
    status() {
      return {
        email: { configured: mailer.configured, from: mailer.from || null },
        whatsapp: { apiConfigured: whatsapp.apiConfigured },
        adminEmail: notifyConfig.adminEmail || null,
        reportBaseUrl: config.returnBaseUrl,
        localLink: isLocal(config.returnBaseUrl),
      };
    },

    async sendReport(reference, channels) {
      if (!Array.isArray(channels) || !channels.length || channels.some((c) => !CHANNELS.includes(c))) {
        throw new AppError(400, "INVALID_BODY", 'channels must list "email" and/or "whatsapp".');
      }
      return lock(String(reference), () => sendNow(reference, [...new Set(channels)]));
    },

    async history(reference) {
      await requireBooking(reference);
      return log.list(reference);
    },

    async testEmail(to) {
      if (typeof to !== "string" || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(to)) {
        throw new AppError(400, "INVALID_BODY", "Enter a valid email address.");
      }
      try {
        await mailer.send({
          to,
          subject: "Veda Structure: test email",
          text: "Email sending is working.",
          html: "<p>Email sending is working.</p>",
        });
      } catch (error) {
        throw new AppError(502, "EMAIL_FAILED", `Email failed: ${String(error.message).slice(0, 250)}`);
      }
    },

    /** Never throws and never delays the payment flow. */
    async notifyNewOrder(booking) {
      try {
        if (!mailer.configured || !notifyConfig.adminEmail) return;
        if (!(await log.claimAdminNotice(booking.reference))) return;
        await mailer.send({ to: notifyConfig.adminEmail, ...newOrderMessage(booking) });
      } catch (error) {
        logger.error(`[astro-report] new-order email failed for ${booking.reference}: ${error.message}`);
      }
    },
  };
};