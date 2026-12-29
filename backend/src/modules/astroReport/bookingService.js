import { AppError } from "./utils/errors.js";
import { createKeyedLock } from "./utils/keyedLock.js";
import { generateReference, REFERENCE_PATTERN } from "./utils/reference.js";
import { findCountryByCode } from "./validation/countries.js";
import {
  cleanText,
  normalizeWhatsapp,
  validateBookingForm,
} from "./validation/bookingValidation.js";

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/** Maps the landing-page payload onto the form-value shape the validators use. */
const toFormValues = (payload) => ({
  fullName: payload.customer?.fullName,
  email: payload.customer?.email,
  whatsapp: payload.customer?.whatsapp,
  birthDate: payload.birthDetails?.date,
  birthTime: payload.birthDetails?.time,
  timeAccuracy: payload.birthDetails?.timeAccuracy,
  birthCity: payload.birthDetails?.city,
  country: payload.birthDetails?.countryCode,
  consent: payload.consent?.detailsAccurateAndPrivacyAccepted === true,
});

const PUBLIC_STATUS_VIEW = (booking, extra = {}) => ({
  reference: booking.reference,
  status: booking.status,
  amountInr: booking.amountInr,
  currency: "INR",
  paidAt: booking.paidAt,
  ...extra,
});

const RECONCILE_MIN_INTERVAL_MS = 4_000;

/**
 * Booking + payment logic. Collaborators are injected, so it is testable with a
 * real database and a fake payment gateway.
 */
export const createBookingService = ({
  config,
  repo,
  gateway,
  pricing = null,
  onPaid = () => {},
  logger = console,
  now = () => new Date(),
}) => {
  const withCustomerLock = createKeyedLock();

  /** Validates and normalises a client payload. Never trusts price or time from the client. */
  const parseAndValidate = (payload) => {
    if (!isPlainObject(payload)) {
      throw new AppError(400, "VALIDATION_ERROR", "Request body must be a JSON object.");
    }
    if (payload.productId !== config.product.id) {
      throw new AppError(400, "UNKNOWN_PRODUCT", "Unknown product.");
    }

    const values = toFormValues(payload);
    const errors = validateBookingForm(values, now());
    if (Object.keys(errors).length > 0) {
      throw new AppError(400, "VALIDATION_ERROR", "Some details are invalid.", { fields: errors });
    }

    const country = findCountryByCode(values.country);
    return {
      productId: config.product.id,
      customer: {
        fullName: cleanText(values.fullName),
        email: String(values.email).trim().toLowerCase(),
        whatsapp: normalizeWhatsapp(values.whatsapp, values.country).value,
      },
      birthDetails: {
        date: values.birthDate,
        time: values.birthTime,
        timeAccuracy: values.timeAccuracy,
        city: cleanText(values.birthCity),
        countryCode: country.code,
        countryName: country.name,
      },
      consentAcceptedAt: now().toISOString(), // server clock, not the browser's
    };
  };

  const checkoutResponse = (booking, { reused = false } = {}) => ({
    reference: booking.reference,
    status: booking.status,
    amountInr: booking.amountInr,
    paymentSessionId: booking.paymentSessionId,
    cashfreeEnvironment: gateway.environment,
    reused,
  });

  const markPaid = async (reference, payment) => {
    const booking = await repo.markPaid(reference, payment);
    // Not awaited: an alert email must never slow down or break a payment.
    if (booking) Promise.resolve(onPaid(booking)).catch((error) => logger.error(`[astro-report] onPaid: ${error.message}`));
    return booking;
  };

  /** Asks Cashfree what happened to an unpaid booking and records the answer. */
  const reconcile = async (booking) => {
    await repo.touchReconciled(booking.reference);

    let order;
    try {
      order = await gateway.fetchOrder(booking.reference);
    } catch (error) {
      logger.error(`[astro-report] fetchOrder failed for ${booking.reference}: ${error.message}`);
      return { booking };
    }

    if (order.orderStatus === "PAID") {
      const payments = await gateway.fetchPayments(booking.reference);
      const success = payments.find((payment) => payment.status === "SUCCESS");
      if (!success) return { booking };

      if (order.orderAmount !== booking.amountInr || success.amount !== booking.amountInr) {
        const flagged = await repo.flagForReview(
          booking.reference,
          `Amount mismatch: expected ${booking.amountInr}, order ${order.orderAmount}, payment ${success.amount}`,
        );
        return { booking: flagged };
      }
      return { booking: await markPaid(booking.reference, { cfPaymentId: success.cfPaymentId }) };
    }

    if (order.orderStatus === "EXPIRED" || order.orderStatus === "TERMINATED") {
      const updated = await repo.markUnpaid(booking.reference, "EXPIRED", "Payment window ended");
      return { booking: updated ?? booking };
    }

    // Still ACTIVE: tell the page whether the customer's last attempt failed.
    const payments = await gateway.fetchPayments(booking.reference);
    const lastPaymentFailed =
      payments.length > 0 && !payments.some((payment) => payment.status === "SUCCESS") &&
      payments.some((payment) => payment.status === "FAILED" || payment.status === "USER_DROPPED");
    return { booking, lastPaymentFailed };
  };

  /** The check-then-create sequence; callers hold the per-customer lock. */
  const createUnderLock = async (parsed) => {
    // A repeat of the same request within minutes reuses the open order.
    const pending = await repo.findRecentPending({
      email: parsed.customer.email,
      whatsapp: parsed.customer.whatsapp,
      birthDate: parsed.birthDetails.date,
      birthTime: parsed.birthDetails.time,
      withinMinutes: config.pendingReuseMinutes,
    });
    if (pending && pending.amountInr === parsed.amountInr) {
      const { booking } = await reconcile(pending);
      if (booking.status === "PAID") {
        return { statusCode: 200, body: PUBLIC_STATUS_VIEW(booking) };
      }
      if (booking.status === "PENDING_PAYMENT" && booking.paymentSessionId) {
        return { statusCode: 200, body: checkoutResponse(booking, { reused: true }) };
      }
      // Expired/terminated on Cashfree's side: fall through and start fresh.
    }

    const booking = await repo.insert({ ...parsed, reference: generateReference() });

    try {
      const order = await gateway.createOrder({
        orderId: booking.reference,
        amount: booking.amountInr,
        customer: {
          id: booking.reference,
          name: booking.customer.fullName,
          email: booking.customer.email,
          phone: booking.customer.whatsapp,
        },
        returnUrl: `${config.returnBaseUrl}/astro-report/payment-status?order_id={order_id}`,
        notifyUrl: `${config.backendPublicUrl}/api/astro-report/webhooks/cashfree`,
        note: `${config.product.name} - ${booking.reference}`,
      });
      const saved = await repo.attachOrder(booking.reference, order);
      return { statusCode: 201, body: checkoutResponse(saved) };
    } catch (error) {
      logger.error(`[astro-report] createOrder failed for ${booking.reference}: ${error.message}`);
      await repo.markUnpaid(booking.reference, "FAILED", "Could not create payment order");
      throw new AppError(502, "PAYMENT_GATEWAY_ERROR", "We couldn't start the payment. Please try again.");
    }
  };

  return {
    /** Creates (or safely reuses) a booking and its Cashfree order. */
    async createBooking(payload) {
      const parsed = parseAndValidate(payload);

      // Refuse (never guess) if payments or the price are not properly configured.
      const price = pricing ? await pricing.quote() : { finalInr: config.product.priceInr, listPriceInr: config.product.priceInr };
      parsed.amountInr = price.finalInr; // authoritative price, never from the client
      parsed.listPriceInr = price.listPriceInr;

      if (!gateway.configured || price.finalInr == null) {
        throw new AppError(503, "PAYMENT_NOT_CONFIGURED", "Online payment is not available right now.");
      }

      const lockKey = [
        parsed.customer.email,
        parsed.customer.whatsapp,
        parsed.birthDetails.date,
        parsed.birthDetails.time,
      ].join("|");
      return withCustomerLock(lockKey, () => createUnderLock(parsed));
    },

    /** Public status for the post-payment page. Exposes no personal details. */
    async getPublicStatus(reference) {
      if (!REFERENCE_PATTERN.test(String(reference))) {
        throw new AppError(404, "NOT_FOUND", "Booking not found.");
      }
      let booking = await repo.findByReference(reference);
      if (!booking) throw new AppError(404, "NOT_FOUND", "Booking not found.");

      let extra = {};
      const stale =
        !booking.lastReconciledAt ||
        now().getTime() - new Date(booking.lastReconciledAt).getTime() > RECONCILE_MIN_INTERVAL_MS;

      if (booking.status === "PENDING_PAYMENT" && gateway.configured && stale) {
        const result = await reconcile(booking);
        booking = result.booking;
        if (result.lastPaymentFailed) extra = { lastPaymentFailed: true };
      }
      return PUBLIC_STATUS_VIEW(booking, extra);
    },

    /** Processes a verified Cashfree webhook event. Idempotent. */
    async handleWebhookEvent(event) {
      const type = event?.type;
      const orderId = event?.data?.order?.order_id;
      if (typeof type !== "string" || typeof orderId !== "string") {
        throw new AppError(400, "INVALID_WEBHOOK", "Malformed webhook event.");
      }

      const booking = await repo.findByReference(orderId);
      if (!booking) return { handled: false, reason: "unknown_order" };

      const payment = event.data.payment ?? {};
      await repo.recordEvent({
        reference: booking.reference,
        eventType: type,
        cfPaymentId: payment.cf_payment_id == null ? "" : String(payment.cf_payment_id),
        payload: event,
      });

      if (type !== "PAYMENT_SUCCESS_WEBHOOK") {
        // Failed / dropped attempts are recorded only: the customer can retry
        // on the same order, and status polling reports `lastPaymentFailed`.
        return { handled: true, reason: "recorded" };
      }

      const amount = Number(payment.payment_amount);
      const currency = payment.payment_currency || event.data.order.order_currency || "INR";
      if (amount !== booking.amountInr || currency !== "INR") {
        await repo.flagForReview(
          booking.reference,
          `Webhook amount mismatch: expected INR ${booking.amountInr}, got ${currency} ${payment.payment_amount}`,
        );
        return { handled: true, reason: "flagged_for_review" };
      }

      await markPaid(booking.reference, {
        cfPaymentId: payment.cf_payment_id == null ? null : String(payment.cf_payment_id),
      });
      return { handled: true, reason: "paid" };
    },
  };
};