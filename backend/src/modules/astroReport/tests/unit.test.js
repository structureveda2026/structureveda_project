import "./testEnv.js";

import { test } from "node:test";
import assert from "node:assert/strict";
import { Cashfree, CFEnvironment } from "cashfree-pg";

import { createCashfreeGateway } from "../cashfreeGateway.js";
import { getAstroReportConfig } from "../config.js";
import { createKeyedLock } from "../utils/keyedLock.js";
import { REFERENCE_PATTERN, generateReference } from "../utils/reference.js";
import { computeWebhookSignature, isValidWebhookSignature } from "../utils/webhookSignature.js";

test("our webhook signature check agrees with Cashfree's official SDK", () => {
  const secretKey = "cashfree-test-secret-1234567890";
  const timestamp = "1700000123456";
  const rawBody = JSON.stringify({
    type: "PAYMENT_SUCCESS_WEBHOOK",
    data: { order: { order_id: "AR27-ABC", order_amount: 149 }, payment: { cf_payment_id: 9 } },
  });
  const signature = computeWebhookSignature({ timestamp, rawBody, secretKey });

  const sdk = new Cashfree(CFEnvironment.SANDBOX, "app-id", secretKey);
  const event = sdk.PGVerifyWebhookSignature(signature, rawBody, timestamp); // throws if invalid
  assert.equal(event.type, "PAYMENT_SUCCESS_WEBHOOK");
  assert.equal(isValidWebhookSignature({ signature, timestamp, rawBody, secretKey }), true);

  assert.throws(() => sdk.PGVerifyWebhookSignature("AAAA" + signature.slice(4), rawBody, timestamp));
  assert.equal(isValidWebhookSignature({ signature: "AAAA" + signature.slice(4), timestamp, rawBody, secretKey }), false);
  assert.equal(isValidWebhookSignature({ signature, timestamp: "1700000123457", rawBody, secretKey }), false);
  assert.equal(isValidWebhookSignature({ signature, timestamp, rawBody: rawBody + " ", secretKey }), false);
  assert.equal(isValidWebhookSignature({ signature, timestamp, rawBody: undefined, secretKey }), false);
  assert.equal(isValidWebhookSignature({ signature: "", timestamp, rawBody, secretKey }), false);
  assert.equal(isValidWebhookSignature({ signature, timestamp, rawBody, secretKey: "" }), false);
});

test("the real gateway verifies webhooks with the configured Cashfree secret", () => {
  const cfg = getAstroReportConfig({ CASHFREE_APP_ID: "id", CASHFREE_SECRET_KEY: "my-real-secret-key-0123456789" });
  const gateway = createCashfreeGateway(cfg.cashfree);
  const rawBody = '{"type":"PAYMENT_SUCCESS_WEBHOOK"}';
  const timestamp = "1700000000";
  const signature = computeWebhookSignature({ timestamp, rawBody, secretKey: "my-real-secret-key-0123456789" });
  assert.equal(gateway.verifyWebhook({ signature, timestamp, rawBody }), true);
  assert.equal(gateway.verifyWebhook({ signature, timestamp, rawBody: rawBody + "x" }), false);
});

test("keyed lock serialises same-key tasks and lets different keys overlap", async () => {
  const lock = createKeyedLock();
  const log = [];
  const task = (name, ms) => async () => {
    log.push(`start ${name}`);
    await new Promise((r) => setTimeout(r, ms));
    log.push(`end ${name}`);
  };
  await Promise.all([lock("a", task("a1", 30)), lock("a", task("a2", 5)), lock("b", task("b1", 5))]);
  assert.ok(log.indexOf("end a1") < log.indexOf("start a2"), "same key runs one at a time");
  assert.ok(log.indexOf("start b1") < log.indexOf("end a1"), "different key runs concurrently");
});

test("keyed lock releases after a failing task", async () => {
  const lock = createKeyedLock();
  await assert.rejects(lock("k", async () => { throw new Error("boom"); }));
  assert.equal(await lock("k", async () => "ok"), "ok");
});

test("references are unguessable-format, unique and well-formed", () => {
  const seen = new Set();
  for (let i = 0; i < 5000; i += 1) {
    const ref = generateReference();
    assert.match(ref, REFERENCE_PATTERN);
    seen.add(ref);
  }
  assert.equal(seen.size, 5000);
});

test("config reads the project's existing env names, with sensible defaults", () => {
  const cfg = getAstroReportConfig({});
  assert.equal(cfg.product.priceInr, 149);
  assert.equal(cfg.cashfree.configured, false);
  assert.equal(cfg.cashfree.environment, "SANDBOX");
  assert.equal(cfg.returnBaseUrl, "http://localhost:5173");
  assert.equal(cfg.backendPublicUrl, "http://localhost:5000");

  const live = getAstroReportConfig({
    CASHFREE_APP_ID: "a",
    CASHFREE_SECRET_KEY: "b",
    CASHFREE_ENVIRONMENT: " production ",
    FRONTEND_URL: "https://vedastructure.com/",
    BACKEND_URL: "https://api.vedastructure.com",
    PORT: "8080",
  });
  assert.equal(live.cashfree.configured, true);
  assert.equal(live.cashfree.environment, "PRODUCTION");
  assert.equal(live.returnBaseUrl, "https://vedastructure.com");
  assert.equal(live.backendPublicUrl, "https://api.vedastructure.com");
  assert.equal(getAstroReportConfig({ PORT: "8080" }).backendPublicUrl, "http://localhost:8080");
});

test("config: only an explicit PRODUCTION value goes live; bad prices become null", () => {
  assert.equal(getAstroReportConfig({ CASHFREE_ENVIRONMENT: "prod" }).cashfree.environment, "SANDBOX");
  assert.equal(getAstroReportConfig({ ASTRO_REPORT_PRICE_INR: "299" }).product.priceInr, 299);
  for (const bad of ["abc", "-5", "0", "1000000", "NaN"]) {
    assert.equal(getAstroReportConfig({ ASTRO_REPORT_PRICE_INR: bad }).product.priceInr, null, bad);
  }
  assert.equal(getAstroReportConfig({ FRONTEND_URL: "https://a.com, https://b.com" }).returnBaseUrl, "https://a.com");
});

test("gateway without credentials refuses to operate (never fakes a result)", async () => {
  const gateway = createCashfreeGateway(getAstroReportConfig({}).cashfree);
  assert.equal(gateway.configured, false);
  await assert.rejects(gateway.createOrder({ orderId: "x", amount: 1, customer: { phone: "+919876543210" } }), /not configured/);
  await assert.rejects(gateway.fetchOrder("x"), /not configured/);
  assert.equal(gateway.verifyWebhook({ signature: "a", timestamp: "1", rawBody: "{}" }), false);
});