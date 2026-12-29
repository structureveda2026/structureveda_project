import { Router } from "express";

import { astroReportErrorHandler } from "../middleware/errorHandler.js";
import { AppError } from "../utils/errors.js";
import { REFERENCE_PATTERN } from "../utils/reference.js";

const STATUSES = ["PENDING_PAYMENT", "PAID", "FAILED", "EXPIRED"];
const DELIVERY_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "DELIVERED"];

/** Admin view: everything needed to prepare the report, minus gateway secrets. */
const toAdminView = (booking) => ({
  reference: booking.reference,
  status: booking.status,
  deliveryStatus: booking.deliveryStatus,
  deliveryNote: booking.deliveryNote,
  reviewNote: booking.reviewNote,
  amountInr: booking.amountInr,
  listPriceInr: booking.listPriceInr,
  customer: booking.customer,
  birthDetails: booking.birthDetails,
  consentAcceptedAt: booking.consentAcceptedAt,
  cfPaymentId: booking.cfPaymentId,
  paidAt: booking.paidAt,
  createdAt: booking.createdAt,
  updatedAt: booking.updatedAt,
});

/**
 * Admin routes, mounted at /api/admin/astro-report.
 * `adminAuth` is the project's own admin guard (authenticate + authorizeAdmin),
 * so admins sign in exactly as they do for every other admin endpoint.
 */
export const createAdminRouter = ({ repo, adminAuth, ready, reportRouter, manageRouter, reportService }) => {
  const router = Router();
  router.use(...adminAuth, ready);
  if (reportRouter) router.use(reportRouter);
  if (manageRouter) router.use(manageRouter);

  router.get("/bookings", async (req, res) => {
    const { status, delivery } = req.query;
    if (status !== undefined && !STATUSES.includes(status)) {
      throw new AppError(400, "INVALID_QUERY", `status must be one of ${STATUSES.join(", ")}.`);
    }
    if (delivery !== undefined && !DELIVERY_STATUSES.includes(delivery)) {
      throw new AppError(400, "INVALID_QUERY", `delivery must be one of ${DELIVERY_STATUSES.join(", ")}.`);
    }
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit ?? "50", 10) || 50, 1), 200);
    const beforeId = req.query.before ? Number.parseInt(req.query.before, 10) : undefined;
    if (req.query.before && !Number.isInteger(beforeId)) {
      throw new AppError(400, "INVALID_QUERY", "before must be a number.");
    }

    const search = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 80) : "";
    const bookings = await repo.list({ status, deliveryStatus: delivery, search, limit, beforeId });
    const reports = reportService ? await reportService.reportStatuses(bookings.map((b) => b.reference)) : {};
    res.json({
      success: true,
      bookings: bookings.map((booking) => ({
        ...toAdminView(booking),
        // null until a report has been started for this booking
        report: reports[booking.reference] ?? null,
      })),
      nextBefore: bookings.length === limit ? bookings[bookings.length - 1].id : null,
    });
  });

  router.get("/bookings/:reference", async (req, res) => {
    if (!REFERENCE_PATTERN.test(req.params.reference)) {
      throw new AppError(404, "NOT_FOUND", "Booking not found.");
    }
    const booking = await repo.findByReference(req.params.reference);
    if (!booking) throw new AppError(404, "NOT_FOUND", "Booking not found.");
    res.json({ success: true, booking: toAdminView(booking) });
  });

  // Track report fulfilment: NOT_STARTED -> IN_PROGRESS -> DELIVERED.
  router.patch("/bookings/:reference/delivery", async (req, res) => {
    const { deliveryStatus, note } = req.body ?? {};
    if (!DELIVERY_STATUSES.includes(deliveryStatus)) {
      throw new AppError(400, "INVALID_BODY", `deliveryStatus must be one of ${DELIVERY_STATUSES.join(", ")}.`);
    }
    if (note !== undefined && (typeof note !== "string" || note.length > 500)) {
      throw new AppError(400, "INVALID_BODY", "note must be a string of at most 500 characters.");
    }
    if (!REFERENCE_PATTERN.test(req.params.reference)) {
      throw new AppError(404, "NOT_FOUND", "Booking not found.");
    }

    const existing = await repo.findByReference(req.params.reference);
    if (!existing) throw new AppError(404, "NOT_FOUND", "Booking not found.");
    if (existing.status !== "PAID" && deliveryStatus !== "NOT_STARTED") {
      throw new AppError(409, "NOT_PAID", "Only a paid booking can be marked in progress or delivered.");
    }

    const updated = await repo.updateDelivery(req.params.reference, { deliveryStatus, deliveryNote: note });
    res.json({ success: true, booking: toAdminView(updated) });
  });

  router.use(astroReportErrorHandler);
  return router;
};