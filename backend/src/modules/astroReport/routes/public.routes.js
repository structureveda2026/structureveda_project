import { Router } from "express";

import { astroReportErrorHandler } from "../middleware/errorHandler.js";
import { AppError } from "../utils/errors.js";

const MAX_BODY_CHARS = 20_000;

/**
 * Public + webhook routes, mounted at /api/astro-report.
 *
 * `ready` is middleware that makes sure the astro_report_* tables exist (and
 * answers 503 if the database is unavailable) — so a database problem can
 * only ever affect these routes, never the rest of the API.
 */
export const createPublicRouter = ({ service, gateway, limiters, ready, checkDatabase }) => {
  const router = Router();

  router.get("/health", async (req, res) => {
    const database = await checkDatabase();
    res.status(database ? 200 : 503).json({
      success: database,
      status: database ? "ok" : "degraded",
      database,
      paymentConfigured: gateway.configured,
      cashfreeEnvironment: gateway.environment,
    });
  });

  // Cashfree webhook. The signature covers the exact raw bytes; the project's
  // global express.json() already keeps them on `req.rawBody`.
  router.post("/webhooks/cashfree", ready, async (req, res) => {
    const valid = gateway.verifyWebhook({
      signature: req.get("x-webhook-signature"),
      timestamp: req.get("x-webhook-timestamp"),
      rawBody: req.rawBody,
    });
    if (!valid) {
      throw new AppError(401, "INVALID_SIGNATURE", "Webhook signature verification failed.");
    }

    let event;
    try {
      event = JSON.parse(req.rawBody);
    } catch {
      throw new AppError(400, "INVALID_WEBHOOK", "Webhook body is not valid JSON.");
    }

    const result = await service.handleWebhookEvent(event);
    // 200 tells Cashfree to stop retrying; only verified events get here.
    res.json({ received: true, ...result });
  });

  router.post("/bookings", limiters.create, ready, async (req, res) => {
    // The global parser allows 50mb; this endpoint only needs a small form.
    if ((req.rawBody?.length ?? 0) > MAX_BODY_CHARS) {
      throw new AppError(413, "PAYLOAD_TOO_LARGE", "Request is too large.");
    }
    const { statusCode, body } = await service.createBooking(req.body);
    res.status(statusCode).json(body);
  });

  router.get("/bookings/:reference/status", limiters.status, ready, async (req, res) => {
    res.json(await service.getPublicStatus(req.params.reference));
  });

  router.use(astroReportErrorHandler);
  return router;
};