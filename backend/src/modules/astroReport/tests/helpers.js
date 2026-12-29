import "./testEnv.js";

import express from "express";

import sequelize from "../../../config/database.js";
import { createBookingRepository } from "../bookingRepository.js";
import { createBookingService } from "../bookingService.js";
import { getAstroReportConfig } from "../config.js";
import { ensureAstroReportSchema } from "../db.js";
import { mountAstroReportRoutes } from "../index.js";
import { computeWebhookSignature } from "../utils/webhookSignature.js";

export { sequelize };
export const SECRET = "test-secret-key-abcdefghijklmnop";
export const ADMIN_KEY = "admin-key-with-at-least-24-chars!!";

/** A controllable stand-in for Cashfree. Records every call. */
export const createFakeGateway = () => {
  const state = {
    configured: true,
    createCalls: [],
    createError: null,
    order: { orderStatus: "ACTIVE", orderAmount: 149, currency: "INR" },
    payments: [],
    fetchOrderError: null,
  };
  return {
    state,
    get configured() {
      return state.configured;
    },
    environment: "SANDBOX",
    async createOrder(args) {
      state.createCalls.push(args);
      if (state.createError) throw state.createError;
      return { cfOrderId: `cf_${state.createCalls.length}`, paymentSessionId: `session_${args.orderId}`, orderStatus: "ACTIVE" };
    },
    async fetchOrder() {
      if (state.fetchOrderError) throw state.fetchOrderError;
      return state.order;
    },
    async fetchPayments() {
      return state.payments;
    },
    verifyWebhook: ({ signature, timestamp, rawBody }) =>
      typeof rawBody === "string" &&
      signature === computeWebhookSignature({ timestamp, rawBody, secretKey: SECRET }),
  };
};

const noLimit = (req, res, next) => next();
/** Stand-in for the project's authenticate + authorizeAdmin. */
const fakeAdminAuth = (req, res, next) =>
  req.get("x-admin-key") === ADMIN_KEY
    ? next()
    : res.status(401).json({ success: false, message: "Unauthorized" });

export const resetTables = () =>
  sequelize.query("TRUNCATE astro_report_settings, astro_report_sends, astro_report_payment_events, astro_report_documents, astro_report_content, astro_report_bookings RESTART IDENTITY");

/**
 * Builds an Express app that mirrors the real one where it matters: the same
 * global `express.json` that keeps `req.rawBody`. The module is mounted with
 * the production code path, with only the gateway / limiters / admin guard swapped.
 */
export const startTestServer = async ({ gateway = createFakeGateway(), limiters, env = {}, extra = {} } = {}) => {
  await ensureAstroReportSchema();
  await resetTables();

  const app = express();
  app.use(
    express.json({
      limit: "50mb",
      verify: (req, res, buf) => {
        req.rawBody = buf.toString();
      },
    }),
  );

  const config = getAstroReportConfig({ ...env });
  const quiet = { error: () => {}, warn: () => {}, log: () => {} };
  const repo = createBookingRepository();
  const service = extra.pricing || extra.mailer ? undefined : createBookingService({ config, repo, gateway, logger: quiet });
  mountAstroReportRoutes(app, {
    config,
    gateway,
    repo,
    service,
    limiters: limiters ?? { create: noLimit, status: noLimit },
    adminAuth: [fakeAdminAuth],
    ...extra,
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const origin = `http://127.0.0.1:${server.address().port}`;

  const request = async (path, { method = "GET", body, headers = {}, raw } = {}) => {
    const url = path.startsWith("/admin")
      ? `${origin}/api/admin/astro-report${path.slice("/admin".length)}`
      : `${origin}/api/astro-report${path}`;
    const response = await fetch(url, {
      method,
      headers: { ...(raw === undefined && body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* non-JSON */
    }
    return { status: response.status, json, headers: response.headers, text };
  };

  return {
    config,
    repo,
    gateway,
    request,
    async close() {
      await new Promise((resolve) => server.close(resolve));
    },
  };
};

/** A payload exactly as the landing page's buildBookingPayload produces it. */
export const validPayload = (overrides = {}) => ({
  schemaVersion: 1,
  source: "astro-report-landing",
  productId: "annual-astrology-report-2027",
  customer: { fullName: "Anita Sharma", email: "anita@example.com", whatsapp: "+919876543210" },
  birthDetails: { date: "1994-03-12", time: "06:45", timeAccuracy: "exact", city: "Varanasi", countryCode: "IN", countryName: "India" },
  consent: { detailsAccurateAndPrivacyAccepted: true, acceptedAt: "2026-01-01T00:00:00.000Z", policyPath: "/privacy" },
  ...overrides,
});

export const signedWebhook = (event, { timestamp = "1700000000", secret = SECRET } = {}) => {
  const rawBody = JSON.stringify(event);
  return {
    raw: rawBody,
    headers: {
      "Content-Type": "application/json",
      "x-webhook-timestamp": timestamp,
      "x-webhook-signature": computeWebhookSignature({ timestamp, rawBody, secretKey: secret }),
    },
  };
};

export const successEvent = (reference, { amount = 149, paymentId = 777, currency = "INR" } = {}) => ({
  type: "PAYMENT_SUCCESS_WEBHOOK",
  event_time: "2026-12-12T10:00:00+05:30",
  data: {
    order: { order_id: reference, order_amount: amount, order_currency: currency },
    payment: { cf_payment_id: paymentId, payment_status: "SUCCESS", payment_amount: amount, payment_currency: currency },
  },
});