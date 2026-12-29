import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  ADMIN_KEY,
  createFakeGateway,
  resetTables,
  sequelize,
  signedWebhook,
  startTestServer,
  validPayload,
} from "./helpers.js";
import { computeQuote } from "../pricing/pricingService.js";
import { chatLink } from "../notify/whatsapp.js";
import { SAMPLE_REPORT_DATA } from "../report/sampleReport.js";

const admin = { "x-admin-key": ADMIN_KEY };
const sent = { email: [], whatsapp: [] };
let failEmail = false;
const gateway = createFakeGateway();
const mailer = {
  configured: true,
  from: "shop@example.com",
  async send(message) {
    if (failEmail) throw new Error("bad password");
    sent.email.push(message);
    return { id: "1" };
  },
};
const whatsapp = { apiConfigured: false, async sendTemplate(m) { sent.whatsapp.push(m); return { id: "w" }; } };
let t;

before(async () => {
  t = await startTestServer({
    gateway,
    env: { FRONTEND_URL: "https://vedastructure.com" },
    extra: {
      mailer,
      whatsapp,
      notifyConfig: { adminEmail: "owner@example.com", smtp: {}, whatsapp: {} },
      logger: { error() {}, warn() {}, log() {} },
    },
  });
});
after(async () => {
  await t.close();
  await sequelize.close();
});
beforeEach(async () => {
  await resetTables();
  sent.email.length = 0;
  sent.whatsapp.length = 0;
  failEmail = false;
  whatsapp.apiConfigured = false;
});

const setPricing = (body) => t.request("/admin/settings", { method: "PUT", headers: admin, body });
const book = async () => {
  const res = await t.request("/bookings", { method: "POST", body: validPayload() });
  assert.equal(res.status, 201);
  return res.json;
};
const paidWithReport = async () => {
  const { reference } = await book();
  await t.repo.markPaid(reference, { cfPaymentId: "1" });
  const saved = await t.request(`/admin/reports/${reference}`, {
    method: "PUT",
    headers: admin,
    body: { data: SAMPLE_REPORT_DATA },
  });
  assert.equal(saved.status, 200);
  return reference;
};
const send = (reference, channels) =>
  t.request(`/admin/reports/${reference}/send`, { method: "POST", headers: admin, body: { channels } });

describe("price and discount", () => {
  test("default price, then percent and flat discounts are what the customer is charged", async () => {
    assert.equal((await t.request("/pricing")).json.finalInr, 149);

    await setPricing({ priceInr: 299, discountType: "percent", discountValue: 50, discountLabel: "New Year" });
    const live = (await t.request("/pricing")).json;
    assert.deepEqual([live.listPriceInr, live.finalInr, live.discountLabel], [299, 149, "New Year"]);

    await setPricing({ priceInr: 199, discountType: "flat", discountValue: 20 });
    const booking = await book();
    assert.equal(booking.amountInr, 179);
    assert.equal(gateway.state.createCalls.at(-1).amount, 179);
    const saved = await t.repo.findByReference(booking.reference);
    assert.equal(saved.listPriceInr, 199);
  });

  test("a price change is not bypassed by reusing an older unpaid order", async () => {
    const first = await book();
    await setPricing({ priceInr: 99 });
    const second = await book();
    assert.notEqual(second.reference, first.reference);
    assert.equal(second.amountInr, 99);
  });

  test("bad settings are refused", async () => {
    for (const body of [
      { priceInr: 0 },
      { priceInr: 10.5 },
      { priceInr: 100, discountType: "percent", discountValue: 100 },
      { priceInr: 100, discountType: "flat", discountValue: 100 },
      { priceInr: 100, discountType: "percent", discountValue: 5, discountEndsAt: "2001-01-01" },
    ]) {
      assert.equal((await setPricing(body)).status, 400, JSON.stringify(body));
    }
  });

  test("an expired discount stops applying", () => {
    const q = computeQuote(
      { priceInr: 200, discountType: "percent", discountValue: 50, discountEndsAt: "2027-01-01T00:00:00Z" },
      new Date("2027-01-02T00:00:00Z"),
    );
    assert.equal(q.finalInr, 200);
    assert.equal(q.discountActive, false);
  });

  test("admin settings need the admin login", async () => {
    assert.equal((await t.request("/admin/settings")).status, 401);
    assert.equal((await t.request("/admin/channels")).status, 401);
    assert.equal((await t.request("/admin/reports/x/send", { method: "POST", body: {} })).status, 401);
  });
});

describe("orders and sending", () => {
  test("admin is emailed once per paid order, even if the webhook repeats", async () => {
    const { reference } = await book();
    const event = {
      type: "PAYMENT_SUCCESS_WEBHOOK",
      data: { order: { order_id: reference }, payment: { cf_payment_id: 5, payment_amount: 149, payment_currency: "INR" } },
    };
    const { raw, headers } = signedWebhook(event);
    for (let i = 0; i < 2; i += 1) {
      const res = await t.request("/webhooks/cashfree", { method: "POST", raw, headers });
      assert.equal(res.status, 200);
    }
    await new Promise((r) => setTimeout(r, 200));
    assert.equal(sent.email.length, 1);
    assert.equal(sent.email[0].to, "owner@example.com");
    assert.match(sent.email[0].text, /Varanasi/);
  });

  test("search finds an order by name, phone or reference", async () => {
    const { reference } = await book();
    for (const q of ["anita", "98765", reference.slice(-5)]) {
      const res = await t.request(`/admin/bookings?q=${encodeURIComponent(q)}`, { headers: admin });
      assert.equal(res.json.bookings.length, 1, q);
    }
    assert.equal((await t.request("/admin/bookings?q=%25", { headers: admin })).json.bookings.length, 0);
  });

  test("sending publishes the report, emails the private link and gives a WhatsApp chat link", async () => {
    const reference = await paidWithReport();
    const res = await send(reference, ["email", "whatsapp"]);
    assert.equal(res.status, 200);
    assert.equal(res.json.results.email.status, "SENT");
    assert.equal(res.json.results.whatsapp.status, "MANUAL");
    assert.match(res.json.reportUrl, /^https:\/\/vedastructure\.com\/astro-report\/report\//);
    assert.match(res.json.results.whatsapp.link, /^https:\/\/wa\.me\/919876543210\?text=/);
    assert.ok(sent.email.at(-1).text.includes(res.json.reportUrl));
    assert.equal((await t.repo.findByReference(reference)).deliveryStatus, "DELIVERED");
    const history = await t.request(`/admin/reports/${reference}/sends`, { headers: admin });
    assert.equal(history.json.sends.length, 1);
  });

  test("a failed email is reported and the order is not marked delivered", async () => {
    const reference = await paidWithReport();
    failEmail = true;
    const res = await send(reference, ["email"]);
    assert.equal(res.json.results.email.status, "FAILED");
    assert.equal((await t.repo.findByReference(reference)).deliveryStatus, "NOT_STARTED");
  });

  test("WhatsApp API is used when configured", async () => {
    const reference = await paidWithReport();
    whatsapp.apiConfigured = true;
    const res = await send(reference, ["whatsapp"]);
    assert.equal(res.json.results.whatsapp.status, "SENT");
    assert.equal(sent.whatsapp.length, 1);
  });

  test("nothing is sent for unpaid, missing or empty reports", async () => {
    const { reference } = await book();
    assert.equal((await send(reference, ["email"])).json.code, "NOT_PAID");
    await t.repo.markPaid(reference, { cfPaymentId: "1" });
    assert.equal((await send(reference, ["email"])).json.code, "NO_REPORT");
    await t.request(`/admin/reports/${reference}`, { method: "PUT", headers: admin, body: { data: { cover: SAMPLE_REPORT_DATA.cover } } });
    assert.equal((await send(reference, ["email"])).json.code, "EMPTY_REPORT");
    assert.equal((await send(reference, ["sms"])).status, 400);
    assert.equal(sent.email.filter((m) => m.to !== "owner@example.com").length, 0);
  });

  test("chatLink keeps digits only", () => {
    assert.equal(chatLink("+91 98765-43210", "a b"), "https://wa.me/919876543210?text=a%20b");
  });
});