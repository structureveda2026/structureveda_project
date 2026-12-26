/**
 * Boots the project's REAL backend/src/app.js (all of its existing routes plus
 * the astro-report mount) and checks the integration: the new routes exist and
 * are guarded, and existing routes are unaffected.
 */
import "./testEnv.js";

import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";

import jwt from "jsonwebtoken";

import app from "../../../app.js";
import sequelize from "../../../config/database.js";
import { createBookingRepository } from "../bookingRepository.js";
import { validPayload } from "./helpers.js";

let server;
let base;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

const call = async (path, options) => {
  const response = await fetch(`${base}${path}`, options);
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  return { status: response.status, json, text };
};

const tokenFor = (role) =>
  jwt.sign({ id: 987654, email: `${role}@example.com`, role }, process.env.JWT_SECRET, { expiresIn: "5m" });
const asAdmin = { Authorization: `Bearer ${tokenFor("admin")}` };

describe("real app.js integration", () => {
  test("existing health endpoint is unchanged", async () => {
    const res = await call("/api/health");
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, { success: true, message: "Veda Structure API is running" });
  });

  test("astro-report health is mounted and reports payment is not configured", async () => {
    const res = await call("/api/astro-report/health");
    assert.equal(res.status, 200);
    assert.equal(res.json.database, true);
    assert.equal(res.json.paymentConfigured, false);
  });

  test("booking is refused with an honest 503 when Cashfree keys are missing", async () => {
    const res = await call("/api/astro-report/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload()),
    });
    assert.equal(res.status, 503);
    assert.equal(res.json.code, "PAYMENT_NOT_CONFIGURED");
  });

  test("invalid bookings are rejected with field errors by the real app", async () => {
    const res = await call("/api/astro-report/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload({ customer: { fullName: "x", email: "bad", whatsapp: "1" } })),
    });
    // Validation runs before the payment-configured check.
    assert.equal(res.status, 400);
    assert.equal(res.json.code, "VALIDATION_ERROR");
    assert.ok(res.json.fields.email && res.json.fields.fullName && res.json.fields.whatsapp);
  });

  test("the admin endpoints require the project's admin login (no token => 401)", async () => {
    for (const path of ["/api/admin/astro-report/bookings", "/api/admin/astro-report/bookings/AR27-AAAAAAAAAAAAA"]) {
      const res = await call(path);
      assert.equal(res.status, 401, path);
    }
    const patch = await call("/api/admin/astro-report/bookings/AR27-AAAAAAAAAAAAA/delivery", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deliveryStatus: "DELIVERED" }),
    });
    assert.equal(patch.status, 401);
  });

  test("a forged token does not unlock the admin endpoints", async () => {
    const res = await call("/api/admin/astro-report/bookings", { headers: { Authorization: "Bearer not.a.real.token" } });
    assert.ok([401, 403].includes(res.status));
  });

  test("webhook route rejects unsigned calls", async () => {
    const res = await call("/api/astro-report/webhooks/cashfree", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(res.status, 401);
  });

  test("the existing payments webhook route still exists (not shadowed)", async () => {
    const res = await call("/api/payments/webhook", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    assert.notEqual(res.status, 404, "route must still be registered");
  });

  test("an unknown path under /api is still the app's normal 404", async () => {
    const res = await call("/api/definitely-not-a-route");
    assert.equal(res.status, 404);
  });

  test("admin token (through the project's REAL authenticate + authorizeAdmin) can list and track delivery", async () => {
    await call("/api/astro-report/health");
    await call("/api/astro-report/bookings/AR27-AAAAAAAAAAAAA/status"); // triggers lazy table creation
    await sequelize.query("TRUNCATE astro_report_payment_events, astro_report_documents, astro_report_content, astro_report_bookings RESTART IDENTITY");

    const repo = createBookingRepository();
    const p = validPayload();
    const booking = await repo.insert({
      reference: "AR27-0123456789ABC",
      productId: p.productId,
      amountInr: 149,
      customer: p.customer,
      birthDetails: p.birthDetails,
      consentAcceptedAt: new Date().toISOString(),
    });
    await repo.markPaid(booking.reference, { cfPaymentId: "55" });

    const list = await call("/api/admin/astro-report/bookings?status=PAID", { headers: asAdmin });
    assert.equal(list.status, 200);
    assert.equal(list.json.bookings.length, 1);
    assert.equal(list.json.bookings[0].customer.fullName, "Anita Sharma");
    assert.equal(list.json.bookings[0].birthDetails.city, "Varanasi");

    const one = await call(`/api/admin/astro-report/bookings/${booking.reference}`, { headers: asAdmin });
    assert.equal(one.status, 200);
    assert.equal(one.json.booking.status, "PAID");

    const done = await call(`/api/admin/astro-report/bookings/${booking.reference}/delivery`, {
      method: "PATCH",
      headers: { ...asAdmin, "Content-Type": "application/json" },
      body: JSON.stringify({ deliveryStatus: "DELIVERED", note: "Sent on WhatsApp" }),
    });
    assert.equal(done.status, 200);
    assert.equal(done.json.booking.deliveryStatus, "DELIVERED");
  });

  test("a non-admin token cannot use the admin endpoints", async () => {
    const res = await call("/api/admin/astro-report/bookings", {
      headers: { Authorization: `Bearer ${tokenFor("user")}` },
    });
    assert.ok([401, 403].includes(res.status), `got ${res.status}`);
  });

  test("the public sample report is served by the real app", async () => {
    const res = await call("/api/astro-report/sample");
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
    assert.equal(res.json.report.data.cover.name, "Opal Robinson");
    assert.equal(res.json.report.data.monthly.length, 12);
  });

  test("a private report link that doesn't exist is a plain 404", async () => {
    const res = await call(`/api/astro-report/reports/${"A".repeat(43)}`);
    assert.equal(res.status, 404);
  });

  test("report admin endpoints all require the project's admin login", async () => {
    const paths = [
      ["GET", "/api/admin/astro-report/content"],
      ["PUT", "/api/admin/astro-report/content"],
      ["DELETE", "/api/admin/astro-report/content"],
      ["GET", "/api/admin/astro-report/sample"],
      ["PUT", "/api/admin/astro-report/sample"],
      ["GET", "/api/admin/astro-report/report-schema"],
      ["GET", "/api/admin/astro-report/reports/AR27-0123456789ABC"],
      ["POST", "/api/admin/astro-report/reports/AR27-0123456789ABC/publish"],
    ];
    for (const [method, path] of paths) {
      const res = await call(path, { method, headers: { "Content-Type": "application/json" }, body: method === "GET" || method === "DELETE" ? undefined : "{}" });
      assert.equal(res.status, 401, `${method} ${path}`);
    }
  });

  test("with the admin login, content can be read and the sample can be edited and reset", async () => {
    await call("/api/astro-report/health");
    const json = { ...asAdmin, "Content-Type": "application/json" };

    const content = await call("/api/admin/astro-report/content", { headers: asAdmin });
    assert.equal(content.status, 200);
    assert.equal(content.json.content.brand.name, "Veda Structure");

    const sample = await call("/api/admin/astro-report/sample", { headers: asAdmin });
    const edited = JSON.parse(JSON.stringify(sample.json.data));
    edited.cover.name = "Real Guard Test";
    const put = await call("/api/admin/astro-report/sample", { method: "PUT", headers: json, body: JSON.stringify({ data: edited }) });
    assert.equal(put.status, 200);
    assert.equal((await call("/api/astro-report/sample")).json.report.data.cover.name, "Real Guard Test");

    const reset = await call("/api/admin/astro-report/sample", { method: "DELETE", headers: asAdmin });
    assert.equal(reset.status, 200);
    assert.equal((await call("/api/astro-report/sample")).json.report.data.cover.name, "Opal Robinson");
  });
});