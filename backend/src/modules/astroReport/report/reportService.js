import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import { AppError } from "../utils/errors.js";
import { REFERENCE_PATTERN } from "../utils/reference.js";
import { DEFAULT_SITE_CONTENT } from "./defaultContent.js";
import { describeReportSchemas, reportDocumentSchema, siteContentSchema } from "./reportSchema.js";
import { SAMPLE_REPORT_DATA } from "./sampleReport.js";
import { deepMerge, validate } from "./schemaKit.js";

export const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const digest = (value) => createHash("sha256").update(String(value)).digest();
const sameText = (a, b) => timingSafeEqual(digest(a), digest(b));

/** "1994-03-12" -> "12 Mar 1994" */
const formatDateLine = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
};

/** "18:05" -> "06:05 PM" */
const formatTimeLine = (hhmm) => {
  const [h, m] = String(hhmm).split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
};

const invalid = (errors, message = "Some fields are invalid.") =>
  new AppError(400, "VALIDATION_ERROR", message, { errors });

/**
 * Business logic for the delivered report: public viewing (sample, private link,
 * customer look-up) and everything an admin panel needs (shared wording, sample,
 * per-booking reports, publishing).
 */
export const createReportService = ({ config, bookingRepo, reportRepo }) => {
  /* ---------- shared wording ---------- */

  const effectiveContent = async () => {
    const stored = await reportRepo.getContent();
    return {
      content: stored ? deepMerge(DEFAULT_SITE_CONTENT, stored.value) : DEFAULT_SITE_CONTENT,
      version: stored?.version ?? 0,
      source: stored ? "database" : "default",
    };
  };

  const checkedVersion = (ifVersion) => {
    if (ifVersion === undefined || ifVersion === null) return null;
    if (!Number.isInteger(ifVersion) || ifVersion < 0) {
      throw new AppError(400, "INVALID_BODY", "ifVersion must be a whole number.");
    }
    return ifVersion;
  };

  const conflict = (currentVersion) =>
    new AppError(409, "VERSION_CONFLICT", "Someone else changed this since you opened it. Reload and try again.", {
      currentVersion,
    });

  const requireBooking = async (reference) => {
    if (!REFERENCE_PATTERN.test(String(reference))) throw new AppError(404, "NOT_FOUND", "Booking not found.");
    const booking = await bookingRepo.findByReference(reference);
    if (!booking) throw new AppError(404, "NOT_FOUND", "Booking not found.");
    return booking;
  };

  /** A valid starting point for a booking, pre-filled from what the customer submitted. */
  const suggestDocument = (booking) => ({
    cover: {
      name: booking.customer.fullName,
      birthDateLine: formatDateLine(booking.birthDetails.date),
      birthTimeLine: formatTimeLine(booking.birthDetails.time),
      place: booking.birthDetails.city,
    },
    profile: {
      personalRows: [
        { label: "Date of Birth", value: formatDateLine(booking.birthDetails.date), highlight: true },
        { label: "Time of Birth", value: formatTimeLine(booking.birthDetails.time), highlight: true },
        { label: "Birth time accuracy", value: booking.birthDetails.timeAccuracy },
        { label: "City", value: booking.birthDetails.city, highlight: true },
        { label: "Country", value: booking.birthDetails.countryName },
      ],
      astronomyRows: [],
      avakahadaRows: [],
    },
  });

  const documentView = (doc) =>
    doc && {
      status: doc.status,
      version: doc.version,
      data: doc.data,
      accessToken: doc.accessToken,
      reportUrl: doc.accessToken ? `${config.returnBaseUrl}/astro-report/report/${doc.accessToken}` : null,
      publishedAt: doc.publishedAt,
      updatedAt: doc.updatedAt,
    };

  return {
    /* ===================== PUBLIC ===================== */

    /** The sample as shipped in code (no database needed). */
    getBuiltInSample() {
      return { content: DEFAULT_SITE_CONTENT, data: SAMPLE_REPORT_DATA, meta: { kind: "sample", version: 0 } };
    },

    async getPublicSample() {
      const [{ content }, stored] = await Promise.all([effectiveContent(), reportRepo.findSample()]);
      return {
        content,
        data: stored ? stored.data : SAMPLE_REPORT_DATA,
        meta: { kind: "sample", version: stored?.version ?? 0 },
      };
    },

    /** A customer's private link. Unknown, unpublished and unpaid all look the same: 404. */
    async getPublicReport(token) {
      if (!TOKEN_PATTERN.test(String(token))) throw new AppError(404, "NOT_FOUND", "Report not found.");

      const doc = await reportRepo.findByToken(token);
      const booking = doc && (await bookingRepo.findByReference(doc.reference));
      if (!doc || doc.status !== "PUBLISHED" || !booking || booking.status !== "PAID") {
        throw new AppError(404, "NOT_FOUND", "Report not found.");
      }

      const { content } = await effectiveContent();
      return {
        content,
        data: doc.data,
        meta: { kind: "report", reference: booking.reference, version: doc.version, publishedAt: doc.publishedAt },
      };
    },

    /** Customer self-service: reference + email -> where is my report? */
    async lookup({ reference, email }) {
      const notFound = () => new AppError(404, "NOT_FOUND", "We couldn't find a booking with those details.");
      if (typeof reference !== "string" || typeof email !== "string") throw notFound();

      const ref = reference.trim().toUpperCase();
      if (!REFERENCE_PATTERN.test(ref)) throw notFound();

      const booking = await bookingRepo.findByReference(ref);
      if (!booking || !sameText(booking.customer.email, email.trim().toLowerCase())) throw notFound();

      const doc = await reportRepo.findByReference(ref);
      const ready = Boolean(doc && doc.status === "PUBLISHED" && booking.status === "PAID" && doc.accessToken);

      return {
        found: true,
        reference: booking.reference,
        status: booking.status,
        deliveryStatus: booking.deliveryStatus,
        paidAt: booking.paidAt,
        reportReady: ready,
        reportPath: ready ? `/astro-report/report/${doc.accessToken}` : null,
      };
    },

    /* ===================== ADMIN: schema ===================== */

    schemaDescription() {
      return describeReportSchemas();
    },

    /* ===================== ADMIN: shared wording ===================== */

    async adminGetContent() {
      const { content, version, source } = await effectiveContent();
      return { content, defaults: DEFAULT_SITE_CONTENT, version, source };
    },

    /** Partial or full object; merged over the current wording, validated, stored in full. */
    async adminPutContent(input, ifVersion) {
      const expected = checkedVersion(ifVersion);
      if (input === null || typeof input !== "object" || Array.isArray(input)) {
        throw new AppError(400, "INVALID_BODY", "content must be an object.");
      }

      const { content: current, version } = await effectiveContent();
      if (expected !== null && expected !== version) throw conflict(version);

      const { value, errors } = validate(siteContentSchema, deepMerge(current, input));
      if (errors.length > 0) throw invalid(errors);

      const saved = await reportRepo.saveContent(value, expected);
      if (!saved) throw conflict((await reportRepo.getContent())?.version ?? 0);
      return { content: saved.value, version: saved.version, source: "database" };
    },

    async adminResetContent() {
      await reportRepo.deleteContent();
      return { content: DEFAULT_SITE_CONTENT, version: 0, source: "default" };
    },

    /* ===================== ADMIN: sample report ===================== */

    async adminGetSample() {
      const stored = await reportRepo.findSample();
      return {
        data: stored ? stored.data : SAMPLE_REPORT_DATA,
        version: stored?.version ?? 0,
        source: stored ? "database" : "default",
      };
    },

    async adminPutSample(data, ifVersion) {
      const expected = checkedVersion(ifVersion);
      const { value, errors } = validate(reportDocumentSchema, data);
      if (errors.length > 0) throw invalid(errors);

      const current = await reportRepo.findSample();
      if (expected !== null && expected !== (current?.version ?? 0)) throw conflict(current?.version ?? 0);

      const saved = await reportRepo.saveSample(value, current ? expected : null);
      if (!saved) throw conflict((await reportRepo.findSample())?.version ?? 0);
      return { data: saved.data, version: saved.version, source: "database" };
    },

    async adminResetSample() {
      await reportRepo.deleteSample();
      return { data: SAMPLE_REPORT_DATA, version: 0, source: "default" };
    },

    /* ===================== ADMIN: a booking's report ===================== */

    async adminGetReport(reference) {
      const booking = await requireBooking(reference);
      const doc = await reportRepo.findByReference(reference);
      return {
        booking: {
          reference: booking.reference,
          status: booking.status,
          deliveryStatus: booking.deliveryStatus,
          customer: booking.customer,
          birthDetails: booking.birthDetails,
        },
        report: documentView(doc),
        // A ready-made starting point, built from what the customer submitted.
        suggestion: doc ? null : suggestDocument(booking),
      };
    },

    async adminPutReport(reference, data, ifVersion) {
      const expected = checkedVersion(ifVersion);
      await requireBooking(reference);

      const { value, errors } = validate(reportDocumentSchema, data);
      if (errors.length > 0) throw invalid(errors);

      const current = await reportRepo.findByReference(reference);
      if (expected !== null && expected !== (current?.version ?? 0)) throw conflict(current?.version ?? 0);

      const saved = await reportRepo.saveForBooking(reference, value, current ? expected : null);
      if (!saved) throw conflict((await reportRepo.findByReference(reference))?.version ?? 0);
      return { report: documentView(saved) };
    },

    async adminPublish(reference) {
      const booking = await requireBooking(reference);
      const doc = await reportRepo.findByReference(reference);
      if (!doc) throw new AppError(409, "NO_REPORT", "Save the report before publishing it.");
      if (booking.status !== "PAID") {
        throw new AppError(409, "NOT_PAID", "Only a paid booking's report can be published.");
      }
      const token = doc.accessToken ?? randomBytes(32).toString("base64url");
      return { report: documentView(await reportRepo.publish(reference, token)) };
    },

    async adminUnpublish(reference) {
      await requireBooking(reference);
      const doc = await reportRepo.unpublish(reference);
      if (!doc) throw new AppError(404, "NO_REPORT", "This booking has no report yet.");
      return { report: documentView(doc) };
    },

    async adminDeleteReport(reference) {
      await requireBooking(reference);
      const removed = await reportRepo.deleteForBooking(reference);
      if (!removed) throw new AppError(404, "NO_REPORT", "This booking has no report yet.");
      return { deleted: true };
    },

    /** For the admin booking list. */
    reportStatuses: (references) => reportRepo.statusesFor(references),
  };
};