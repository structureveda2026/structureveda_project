import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  ADMIN_KEY,
  createFakeGateway,
  sequelize,
  signedWebhook,
  startTestServer,
  successEvent,
  validPayload,
} from "./helpers.js";
import { createRateLimiter } from "../../../middleware/rateLimiter.middleware.js";

let t;
before(async () => {
  t = await startTestServer();
});
after(async () => {
  await t.close();
});
beforeEach(async () => {
  await sequelize.query("TRUNCATE astro_report_payment_events, astro_report_documents, astro_report_content, astro_report_bookings RESTART IDENTITY");
  Object.assign(t.gateway.state, {
    configured: true,
    createCalls: [],
    createError: null,
    order: { orderStatus: "ACTIVE", orderAmount: 149, currency: "INR" },
    payments: [],
    fetchOrderError: null,
  });
});

const createBooking = (overrides) => t.request("/bookings", { method: "POST", body: validPayload(overrides) });
const scalar = async (sql) => Number(Object.values((await sequelize.query(sql, { type: "SELECT" }))[0])[0]);
const rowCount = () => scalar("SELECT count(*) FROM astro_report_bookings");

describe("health", () => {
  test("reports database and payment configuration", async () => {
    const { status, json } = await t.request("/health");
    assert.equal(status, 200);
    assert.deepEqual(json, { success: true, status: "ok", database: true, paymentConfigured: true, cashfreeEnvironment: "SANDBOX" });
  });
});

describe("POST /bookings", () => {
  test("creates a pending booking and a payment order", async () => {
    const { status, json } = await createBooking();
    assert.equal(status, 201);
    assert.match(json.reference, /^AR27-[0-9A-Z]{13}$/);
    assert.equal(json.status, "PENDING_PAYMENT");
    assert.equal(json.amountInr, 149);
    assert.equal(json.paymentSessionId, `session_${json.reference}`);
    assert.equal(json.cashfreeEnvironment, "SANDBOX");
    assert.equal(json.reused, false);

    const row = await t.repo.findByReference(json.reference);
    assert.equal(row.status, "PENDING_PAYMENT");
    assert.equal(row.customer.fullName, "Anita Sharma");
    assert.equal(row.birthDetails.date, "1994-03-12");
    assert.equal(row.birthDetails.countryName, "India");
    assert.equal(row.cfOrderId, "cf_1");
  });

  test("sends Cashfree the order, the server's price and a return/notify URL", async () => {
    const { json } = await createBooking();
    const call = t.gateway.state.createCalls[0];
    assert.equal(call.orderId, json.reference);
    assert.equal(call.amount, 149);
    assert.equal(call.customer.phone, "+919876543210");
    assert.equal(call.returnUrl, "http://localhost:5173/astro-report/payment-status?order_id={order_id}");
    assert.equal(call.notifyUrl, "http://localhost:5000/api/astro-report/webhooks/cashfree");
  });

  test("ignores any price the client tries to send", async () => {
    const { status, json } = await createBooking({ amount: 1, price: 1, amountInr: 1 });
    assert.equal(status, 201);
    assert.equal(json.amountInr, 149);
    assert.equal(t.gateway.state.createCalls[0].amount, 149);
    assert.equal((await t.repo.findByReference(json.reference)).amountInr, 149);
  });

  test("normalises the data it stores", async () => {
    const { json } = await createBooking({
      customer: { fullName: "  Anita   Sharma ", email: " Anita@Example.COM ", whatsapp: "98765 43210" },
    });
    const row = await t.repo.findByReference(json.reference);
    assert.equal(row.customer.fullName, "Anita Sharma");
    assert.equal(row.customer.email, "anita@example.com");
    assert.equal(row.customer.whatsapp, "+919876543210");
  });

  test("uses the server clock for consent time, not the client's", async () => {
    const { json } = await createBooking();
    const row = await t.repo.findByReference(json.reference);
    assert.ok(Date.now() - new Date(row.consentAcceptedAt).getTime() < 10_000);
  });

  test("rejects invalid details with per-field errors and stores nothing", async () => {
    const { status, json } = await createBooking({
      customer: { fullName: "R2D2", email: "nope", whatsapp: "123" },
      birthDetails: { date: "2999-01-01", time: "25:00", timeAccuracy: "maybe", city: "", countryCode: "ZZ" },
      consent: { detailsAccurateAndPrivacyAccepted: false },
    });
    assert.equal(status, 400);
    assert.equal(json.code, "VALIDATION_ERROR");
    assert.deepEqual(
      Object.keys(json.fields).sort(),
      ["birthCity", "birthDate", "birthTime", "consent", "country", "email", "fullName", "timeAccuracy", "whatsapp"],
    );
    assert.equal(await rowCount(), 0);
    assert.equal(t.gateway.state.createCalls.length, 0);
  });

  test("requires consent to be exactly true", async () => {
    const { status, json } = await createBooking({ consent: { detailsAccurateAndPrivacyAccepted: "true" } });
    assert.equal(status, 400);
    assert.ok(json.fields.consent);
  });

  test("rejects an unknown product", async () => {
    const { status, json } = await createBooking({ productId: "something-else" });
    assert.equal(status, 400);
    assert.equal(json.code, "UNKNOWN_PRODUCT");
  });

  test("rejects non-object and malformed bodies", async () => {
    // A JSON array reaches the module, which answers with its own error shape.
    const array = await t.request("/bookings", { method: "POST", body: [1, 2] });
    assert.equal(array.status, 400);
    assert.equal(array.json.code, "VALIDATION_ERROR");

    // A bare string or broken JSON is rejected earlier, by the project's global
    // express.json() (strict mode) — the same behaviour every other endpoint has.
    assert.equal((await t.request("/bookings", { method: "POST", body: "text" })).status, 400);
    const broken = await t.request("/bookings", { method: "POST", raw: "{not json", headers: { "Content-Type": "application/json" } });
    assert.equal(broken.status, 400);
    assert.equal(await rowCount(), 0);
  });

  test("rejects an oversized body", async () => {
    const { status, json } = await t.request("/bookings", {
      method: "POST",
      body: validPayload({ customer: { fullName: "A".repeat(30_000), email: "a@b.co", whatsapp: "+919876543210" } }),
    });
    assert.equal(status, 413);
    assert.equal(json.code, "PAYLOAD_TOO_LARGE");
  });

  test("is not SQL-injectable through text fields", async () => {
    const { status } = await createBooking({
      birthDetails: { ...validPayload().birthDetails, city: "Delhi'); DROP TABLE astro_report_bookings;--" },
    });
    assert.equal(status, 400); // fails the city character rules
    assert.equal(await rowCount(), 0);
    await sequelize.query("SELECT 1 FROM astro_report_bookings"); // table still exists
  });

  test("refuses with 503 when payment isn't configured, storing nothing", async () => {
    t.gateway.state.configured = false;
    const { status, json } = await createBooking();
    assert.equal(status, 503);
    assert.equal(json.code, "PAYMENT_NOT_CONFIGURED");
    assert.equal(await rowCount(), 0);
  });

  test("returns 502 and marks the booking FAILED when Cashfree errors", async () => {
    t.gateway.state.createError = new Error("Cashfree is down");
    const { status, json } = await createBooking();
    assert.equal(status, 502);
    assert.equal(json.code, "PAYMENT_GATEWAY_ERROR");
    assert.ok(!JSON.stringify(json).includes("Cashfree is down"), "internal error text must not leak");
    const found = await sequelize.query("SELECT status, failure_reason FROM astro_report_bookings", { type: "SELECT" });
    assert.equal(found.length, 1);
    assert.equal(found[0].status, "FAILED");
  });

  test("reuses the open order for an identical repeat request", async () => {
    const first = await createBooking();
    const second = await createBooking();
    assert.equal(second.status, 200);
    assert.equal(second.json.reference, first.json.reference);
    assert.equal(second.json.reused, true);
    assert.equal(await rowCount(), 1);
    assert.equal(t.gateway.state.createCalls.length, 1);
  });

  test("two simultaneous identical requests create only one booking", async () => {
    const results = await Promise.all([createBooking(), createBooking(), createBooking()]);
    const references = new Set(results.map((r) => r.json.reference));
    assert.equal(references.size, 1);
    assert.equal(await rowCount(), 1);
    assert.equal(t.gateway.state.createCalls.length, 1);
  });

  test("starts a fresh booking when the earlier order has expired", async () => {
    const first = await createBooking();
    t.gateway.state.order = { orderStatus: "EXPIRED", orderAmount: 149, currency: "INR" };
    const second = await createBooking();
    assert.equal(second.status, 201);
    assert.notEqual(second.json.reference, first.json.reference);
    assert.equal((await t.repo.findByReference(first.json.reference)).status, "EXPIRED");
  });

  test("tells a customer who already paid, instead of charging twice", async () => {
    const first = await createBooking();
    t.gateway.state.order = { orderStatus: "PAID", orderAmount: 149, currency: "INR" };
    t.gateway.state.payments = [{ cfPaymentId: "9", status: "SUCCESS", amount: 149 }];
    const second = await createBooking();
    assert.equal(second.status, 200);
    assert.equal(second.json.status, "PAID");
    assert.equal(second.json.reference, first.json.reference);
    assert.equal(second.json.paymentSessionId, undefined);
  });

  test("different people get different bookings", async () => {
    const a = await createBooking();
    const b = await createBooking({ customer: { fullName: "Ravi", email: "ravi@example.com", whatsapp: "+919812345678" } });
    assert.notEqual(a.json.reference, b.json.reference);
    assert.equal(await rowCount(), 2);
  });
});

describe("GET /bookings/:reference/status", () => {
  test("pending while Cashfree order is active", async () => {
    const { json: created } = await createBooking();
    const { status, json } = await t.request(`/bookings/${created.reference}/status`);
    assert.equal(status, 200);
    assert.deepEqual(json, { reference: created.reference, status: "PENDING_PAYMENT", amountInr: 149, currency: "INR", paidAt: null });
  });

  test("exposes no personal details or payment session", async () => {
    const { json: created } = await createBooking();
    const { json } = await t.request(`/bookings/${created.reference}/status`);
    const text = JSON.stringify(json).toLowerCase();
    for (const secret of ["anita", "example.com", "9876543210", "varanasi", "session_"]) {
      assert.ok(!text.includes(secret), `status must not contain ${secret}`);
    }
  });

  test("confirms payment with Cashfree and marks the booking PAID", async () => {
    const { json: created } = await createBooking();
    t.gateway.state.order = { orderStatus: "PAID", orderAmount: 149, currency: "INR" };
    t.gateway.state.payments = [{ cfPaymentId: "555", status: "SUCCESS", amount: 149 }];
    const { json } = await t.request(`/bookings/${created.reference}/status`);
    assert.equal(json.status, "PAID");
    assert.ok(json.paidAt);
    const row = await t.repo.findByReference(created.reference);
    assert.equal(row.cfPaymentId, "555");
  });

  test("does NOT mark PAID without a successful payment record", async () => {
    const { json: created } = await createBooking();
    t.gateway.state.order = { orderStatus: "PAID", orderAmount: 149, currency: "INR" };
    t.gateway.state.payments = [{ cfPaymentId: "1", status: "FAILED", amount: 149 }];
    const { json } = await t.request(`/bookings/${created.reference}/status`);
    assert.equal(json.status, "PENDING_PAYMENT");
  });

  test("does NOT mark PAID when the amount paid is wrong; flags it for review", async () => {
    const { json: created } = await createBooking();
    t.gateway.state.order = { orderStatus: "PAID", orderAmount: 10, currency: "INR" };
    t.gateway.state.payments = [{ cfPaymentId: "2", status: "SUCCESS", amount: 10 }];
    const { json } = await t.request(`/bookings/${created.reference}/status`);
    assert.equal(json.status, "PENDING_PAYMENT");
    assert.match((await t.repo.findByReference(created.reference)).reviewNote, /Amount mismatch/);
  });

  test("marks expired orders EXPIRED", async () => {
    const { json: created } = await createBooking();
    t.gateway.state.order = { orderStatus: "EXPIRED", orderAmount: 149, currency: "INR" };
    const { json } = await t.request(`/bookings/${created.reference}/status`);
    assert.equal(json.status, "EXPIRED");
  });

  test("reports a failed last attempt while the order is still open", async () => {
    const { json: created } = await createBooking();
    t.gateway.state.payments = [{ cfPaymentId: "3", status: "FAILED", amount: 149 }];
    const { json } = await t.request(`/bookings/${created.reference}/status`);
    assert.equal(json.status, "PENDING_PAYMENT");
    assert.equal(json.lastPaymentFailed, true);
  });

  test("still answers (as pending) if Cashfree is unreachable", async () => {
    const { json: created } = await createBooking();
    t.gateway.state.fetchOrderError = new Error("network");
    const { status, json } = await t.request(`/bookings/${created.reference}/status`);
    assert.equal(status, 200);
    assert.equal(json.status, "PENDING_PAYMENT");
  });

  test("a PAID booking is never downgraded by later polling", async () => {
    const { json: created } = await createBooking();
    await t.repo.markPaid(created.reference, { cfPaymentId: "1" });
    t.gateway.state.order = { orderStatus: "EXPIRED", orderAmount: 149, currency: "INR" };
    const { json } = await t.request(`/bookings/${created.reference}/status`);
    assert.equal(json.status, "PAID");
  });

  test("404 for unknown or malformed references", async () => {
    assert.equal((await t.request("/bookings/AR27-AAAAAAAAAAAAA/status")).status, 404);
    assert.equal((await t.request("/bookings/not-a-reference/status")).status, 404);
    assert.equal((await t.request("/bookings/1%27%20OR%201=1/status")).status, 404);
  });
});

describe("POST /webhooks/cashfree", () => {
  test("rejects a missing or wrong signature", async () => {
    const { json: created } = await createBooking();
    const event = successEvent(created.reference);
    const bad = await t.request("/webhooks/cashfree", {
      method: "POST",
      raw: JSON.stringify(event),
      headers: { "Content-Type": "application/json", "x-webhook-timestamp": "1", "x-webhook-signature": "forged" },
    });
    assert.equal(bad.status, 401);
    const none = await t.request("/webhooks/cashfree", { method: "POST", raw: JSON.stringify(event), headers: { "Content-Type": "application/json" } });
    assert.equal(none.status, 401);
    assert.equal((await t.repo.findByReference(created.reference)).status, "PENDING_PAYMENT");
  });

  test("rejects a signature made with a different secret", async () => {
    const { json: created } = await createBooking();
    const { raw, headers } = signedWebhook(successEvent(created.reference), { secret: "someone-elses-secret-key-0000000" });
    const res = await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
    assert.equal(res.status, 401);
  });

  test("rejects a body that was tampered with after signing", async () => {
    const { json: created } = await createBooking();
    const { raw, headers } = signedWebhook(successEvent(created.reference));
    const res = await t.request("/webhooks/cashfree", { method: "POST", raw: raw.replace("777", "778"), headers });
    assert.equal(res.status, 401);
  });

  test("a valid success event marks the booking PAID", async () => {
    const { json: created } = await createBooking();
    const { raw, headers } = signedWebhook(successEvent(created.reference));
    const res = await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
    assert.equal(res.status, 200);
    assert.equal(res.json.reason, "paid");
    const row = await t.repo.findByReference(created.reference);
    assert.equal(row.status, "PAID");
    assert.equal(row.cfPaymentId, "777");
    assert.ok(row.paidAt);
  });

  test("is idempotent: replaying the same event changes nothing", async () => {
    const { json: created } = await createBooking();
    const { raw, headers } = signedWebhook(successEvent(created.reference));
    await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
    const firstPaidAt = (await t.repo.findByReference(created.reference)).paidAt.getTime();
    const again = await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
    assert.equal(again.status, 200);
    assert.equal((await t.repo.findByReference(created.reference)).paidAt.getTime(), firstPaidAt);
    assert.equal(await scalar("SELECT count(*) FROM astro_report_payment_events"), 1);
  });

  test("wrong amount is NOT treated as paid and is flagged", async () => {
    const { json: created } = await createBooking();
    const { raw, headers } = signedWebhook(successEvent(created.reference, { amount: 1 }));
    const res = await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
    assert.equal(res.status, 200);
    assert.equal(res.json.reason, "flagged_for_review");
    const row = await t.repo.findByReference(created.reference);
    assert.equal(row.status, "PENDING_PAYMENT");
    assert.match(row.reviewNote, /mismatch/i);
  });

  test("wrong currency is NOT treated as paid", async () => {
    const { json: created } = await createBooking();
    const { raw, headers } = signedWebhook(successEvent(created.reference, { currency: "USD" }));
    await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
    assert.equal((await t.repo.findByReference(created.reference)).status, "PENDING_PAYMENT");
  });

  test("a failed-payment event is recorded but doesn't fail or downgrade the booking", async () => {
    const { json: created } = await createBooking();
    const failed = {
      type: "PAYMENT_FAILED_WEBHOOK",
      data: { order: { order_id: created.reference }, payment: { cf_payment_id: 41, payment_status: "FAILED" } },
    };
    let signed = signedWebhook(failed);
    assert.equal((await t.request("/webhooks/cashfree", { method: "POST", ...signed })).status, 200);
    assert.equal((await t.repo.findByReference(created.reference)).status, "PENDING_PAYMENT");

    signed = signedWebhook(successEvent(created.reference));
    await t.request("/webhooks/cashfree", { method: "POST", ...signed });
    signed = signedWebhook({ ...failed, data: { ...failed.data, payment: { cf_payment_id: 42 } } });
    await t.request("/webhooks/cashfree", { method: "POST", ...signed });
    assert.equal((await t.repo.findByReference(created.reference)).status, "PAID", "late failure must not undo a payment");
  });

  test("acknowledges (200) a verified event for an unknown order so Cashfree stops retrying", async () => {
    const { raw, headers } = signedWebhook(successEvent("AR27-ZZZZZZZZZZZZZ"));
    const res = await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
    assert.equal(res.status, 200);
    assert.equal(res.json.handled, false);
  });

  test("a verified but malformed event is a 400", async () => {
    const { raw, headers } = signedWebhook({ hello: "world" });
    const res = await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
    assert.equal(res.status, 400);
  });
});

describe("admin", () => {
  const admin = { "x-admin-key": ADMIN_KEY };

  test("requires the admin key", async () => {
    assert.equal((await t.request("/admin/bookings")).status, 401);
    assert.equal((await t.request("/admin/bookings", { headers: { "x-admin-key": "wrong" } })).status, 401);
    assert.equal((await t.request("/admin/bookings", { headers: { "x-admin-key": ADMIN_KEY + "x" } })).status, 401);
  });

  test("lists bookings with birth details, filterable by status", async () => {
    const a = await createBooking();
    await createBooking({ customer: { fullName: "Ravi", email: "ravi@example.com", whatsapp: "+919812345678" } });
    await t.repo.markPaid(a.json.reference, { cfPaymentId: "1" });

    const all = await t.request("/admin/bookings", { headers: admin });
    assert.equal(all.status, 200);
    assert.equal(all.json.bookings.length, 2);
    assert.equal(all.json.bookings[0].customer.fullName, "Ravi", "newest first");

    const paid = await t.request("/admin/bookings?status=PAID", { headers: admin });
    assert.equal(paid.json.bookings.length, 1);
    assert.equal(paid.json.bookings[0].reference, a.json.reference);
    assert.equal(paid.json.bookings[0].birthDetails.city, "Varanasi");
    assert.equal(paid.json.bookings[0].paymentSessionId, undefined, "gateway session never exposed");
  });

  test("validates query parameters and paginates", async () => {
    for (let i = 0; i < 3; i += 1) {
      await createBooking({ customer: { fullName: "Priya", email: `p${i}@example.com`, whatsapp: "+919876543210" } });
    }
    assert.equal((await t.request("/admin/bookings?status=BOGUS", { headers: admin })).status, 400);
    assert.equal((await t.request("/admin/bookings?before=abc", { headers: admin })).status, 400);
    const page1 = await t.request("/admin/bookings?limit=2", { headers: admin });
    assert.equal(page1.json.bookings.length, 2);
    const page2 = await t.request(`/admin/bookings?limit=2&before=${page1.json.nextBefore}`, { headers: admin });
    assert.equal(page2.json.bookings.length, 1);
    assert.equal(page2.json.nextBefore, null);
  });

  test("fetches one booking; 404 for unknown", async () => {
    const { json: created } = await createBooking();
    assert.equal((await t.request(`/admin/bookings/${created.reference}`, { headers: admin })).status, 200);
    assert.equal((await t.request("/admin/bookings/AR27-AAAAAAAAAAAAA", { headers: admin })).status, 404);
  });

  test("tracks delivery, but only for paid bookings", async () => {
    const { json: created } = await createBooking();
    const path = `/admin/bookings/${created.reference}/delivery`;

    const unpaid = await t.request(path, { method: "PATCH", headers: admin, body: { deliveryStatus: "DELIVERED" } });
    assert.equal(unpaid.status, 409);

    await t.repo.markPaid(created.reference, { cfPaymentId: "1" });
    const done = await t.request(path, { method: "PATCH", headers: admin, body: { deliveryStatus: "DELIVERED", note: "Sent via WhatsApp" } });
    assert.equal(done.status, 200);
    assert.equal(done.json.booking.deliveryStatus, "DELIVERED");
    assert.equal(done.json.booking.deliveryNote, "Sent via WhatsApp");

    assert.equal((await t.request(path, { method: "PATCH", headers: admin, body: { deliveryStatus: "NOPE" } })).status, 400);
    assert.equal((await t.request(path, { method: "PATCH", headers: admin, body: { deliveryStatus: "DELIVERED", note: "x".repeat(501) } })).status, 400);
    assert.equal((await t.request(path, { method: "PATCH", body: { deliveryStatus: "DELIVERED" } })).status, 401);
  });
});

describe("transport and hardening", () => {




  test("errors never leak stack traces or file paths", async () => {
    const res = await t.request("/bookings", { method: "POST", raw: "{bad", headers: { "Content-Type": "application/json" } });
    assert.ok(!JSON.stringify(res.json).includes("node_modules"));
    assert.ok(!JSON.stringify(res.json).includes(" at "));
  });
});

describe("rate limiting (the project's own createRateLimiter)", () => {
  test("the booking endpoint is rate limited per IP", async () => {
    const s = await startTestServer({
      limiters: { create: createRateLimiter({ windowMs: 60_000, max: 3 }), status: (q, r, n) => n() },
    });
    try {
      const codes = [];
      for (let i = 0; i < 5; i += 1) {
        codes.push((await s.request("/bookings", { method: "POST", body: validPayload() })).status);
      }
      assert.ok(codes.slice(0, 3).every((c) => c === 201 || c === 200), `first 3 allowed: ${codes}`);
      assert.deepEqual(codes.slice(3), [429, 429]);
    } finally {
      await s.close();
    }
  });
});

describe("configuration safety", () => {
  test("a mistyped price refuses payments instead of charging a wrong amount", async () => {
    const s = await startTestServer({ env: { ASTRO_REPORT_PRICE_INR: "one hundred" } });
    try {
      assert.equal(s.config.product.priceInr, null);
      const res = await s.request("/bookings", { method: "POST", body: validPayload() });
      assert.equal(res.status, 503);
      assert.equal(res.json.code, "PAYMENT_NOT_CONFIGURED");
      assert.equal(s.gateway.state.createCalls.length, 0);
    } finally {
      await s.close();
    }
  });

  test("ASTRO_REPORT_PRICE_INR changes the server-side price", async () => {
    const s = await startTestServer({ env: { ASTRO_REPORT_PRICE_INR: "199" } });
    try {
      s.gateway.state.order = { orderStatus: "ACTIVE", orderAmount: 199, currency: "INR" };
      const res = await s.request("/bookings", { method: "POST", body: validPayload() });
      assert.equal(res.status, 201);
      assert.equal(res.json.amountInr, 199);
      assert.equal(s.gateway.state.createCalls[0].amount, 199);
    } finally {
      await s.close();
    }
  });
});