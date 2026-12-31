/** node --test src/modules/bookingWhatsapp/tests/sender.test.js   (no database, nothing is really sent) */
import assert from "node:assert/strict";
import { test } from "node:test";

import { isConfigured, sendBookingCard, toRecipient } from "../sender.js";

const env = { WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_NUMBER_ID: "555", WHATSAPP_BOOKING_TEMPLATE: "booking_update" };
const booking = {
  phone: "98765 43210",
  picture: Buffer.from("png"),
  variables: ["Rohit", "Confirmed", "Puja", "3 January", "", "₹5,100\n(paid)", "VEDA-1"],
};
const answer = (body, status = 200) => new Response(JSON.stringify(body), { status });

test("one message carries both the picture and the text", async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return url.endsWith("/media") ? answer({ id: "MEDIA" }) : answer({ messages: [{ id: "wamid.1" }] });
  };
  assert.deepEqual(await sendBookingCard(booking, { env, fetchImpl }), { messageId: "wamid.1" });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].options.body.get("file").type, "image/png");
  const message = JSON.parse(calls[1].options.body);
  assert.equal(message.to, "919876543210");
  assert.equal(message.template.name, "booking_update");
  assert.equal(message.template.components[0].parameters[0].image.id, "MEDIA");
  assert.deepEqual(message.template.components[1].parameters.map((item) => item.text), ["Rohit", "Confirmed", "Puja", "3 January", "-", "₹5,100 (paid)", "VEDA-1"]);
});

test("a refused picture sends no message and explains why", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return answer({ error: { code: 190, message: "expired" } }, 401);
  };
  await assert.rejects(sendBookingCard(booking, { env, fetchImpl }), /token has expired/);
  assert.equal(calls, 1);
});

test("nothing is sent without settings or a valid number", async () => {
  const fetchImpl = async () => assert.fail("must not call Meta");
  assert.equal(isConfigured({}), false);
  await assert.rejects(sendBookingCard(booking, { env: {}, fetchImpl }), /not set up/);
  await assert.rejects(sendBookingCard({ ...booking, phone: "123" }, { env, fetchImpl }), /no valid WhatsApp number/);
  assert.equal(toRecipient("+1 415 555 2671"), "14155552671");
  assert.equal(toRecipient("09876543210"), "919876543210");
});