import { getNotifyConfig } from "../astroReport/notify/config.js";

/**
 * Sends a booking card (picture) and its message as ONE WhatsApp message through Meta's Cloud API.
 *
 * .env: WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_BOOKING_TEMPLATE
 *       (optional: WHATSAPP_BOOKING_TEMPLATE_LANG, default "en"; WHATSAPP_API_VERSION)
 *
 * The template needs an IMAGE header and seven body variables, in this order:
 *   {{1}} customer name  {{2}} status line  {{3}} service  {{4}} date  {{5}} time  {{6}} amount  {{7}} booking ID
 */
export const VARIABLES = 7;

export class WhatsappError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const settings = (env) => ({
  ...getNotifyConfig(env).whatsapp,
  template: env.WHATSAPP_BOOKING_TEMPLATE || "",
  language: env.WHATSAPP_BOOKING_TEMPLATE_LANG || "en",
});

export const isConfigured = (env = process.env) => {
  const { token, phoneNumberId, template } = settings(env);
  return Boolean(token && phoneNumberId && template);
};

/** Digits with the country code (Indian numbers may be stored without it), or null. */
export const toRecipient = (phone) => {
  const digits = String(phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 10 || digits.length > 15) return null;
  return digits.length === 10 ? `91${digits}` : digits;
};

/** Meta refuses variables that are empty or hold line breaks, tabs or long runs of spaces. */
const cleanVariable = (value) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 300) || "-";

const KNOWN_ERRORS = {
  190: "The WhatsApp access token has expired or is wrong. Update WHATSAPP_TOKEN on the server.",
  131026: "WhatsApp could not deliver to this number. It may not be on WhatsApp.",
  131030: "This number is not on the test list of your WhatsApp API account.",
  131042: "WhatsApp needs a payment method. Add one in Meta Business settings.",
  132000: "The WhatsApp template has a different number of variables. It needs exactly seven.",
  132001: "WhatsApp cannot find the template. Check its name, language and approval.",
};

const callMeta = async (fetchImpl, url, options) => {
  let response;
  try {
    response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new WhatsappError("WhatsApp did not answer. Check the customer's chat before you send again.", 504);
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const { code, message } = body?.error ?? {};
    console.error("[booking-whatsapp] Meta refused:", response.status, code, message);
    throw new WhatsappError(KNOWN_ERRORS[code] || message || `WhatsApp answered with an error (${response.status}).`);
  }
  return body;
};

export const sendBookingCard = async ({ phone, picture, variables }, { env = process.env, fetchImpl = globalThis.fetch } = {}) => {
  if (!isConfigured(env)) throw new WhatsappError("Direct WhatsApp sending is not set up on the server.", 409);
  const to = toRecipient(phone);
  if (!to) throw new WhatsappError("This booking has no valid WhatsApp number.", 422);

  const { token, phoneNumberId, apiVersion, template, language } = settings(env);
  const base = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}`;
  const headers = { Authorization: `Bearer ${token}` };

  const form = new FormData();
  form.append("messaging_product", "whatsapp");
  form.append("type", "image/png");
  form.append("file", new Blob([picture], { type: "image/png" }), "booking.png");
  const media = await callMeta(fetchImpl, `${base}/media`, { method: "POST", headers, body: form });

  const sent = await callMeta(fetchImpl, `${base}/messages`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: template,
        language: { code: language },
        components: [
          { type: "header", parameters: [{ type: "image", image: { id: media.id } }] },
          { type: "body", parameters: variables.map((value) => ({ type: "text", text: cleanVariable(value) })) },
        ],
      },
    }),
  });
  return { messageId: sent?.messages?.[0]?.id ?? null };
};