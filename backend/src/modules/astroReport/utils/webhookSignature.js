import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Cashfree webhook signature:
 *   base64( HMAC-SHA256( timestamp + rawBody, clientSecret ) )
 * sent in the `x-webhook-signature` header, with `x-webhook-timestamp`.
 * The RAW body string must be used — re-serialising parsed JSON changes bytes.
 */
export const computeWebhookSignature = ({ timestamp, rawBody, secretKey }) =>
  createHmac("sha256", secretKey).update(`${timestamp}${rawBody}`).digest("base64");

export const isValidWebhookSignature = ({ signature, timestamp, rawBody, secretKey }) => {
  if (!signature || !timestamp || typeof rawBody !== "string" || !secretKey) return false;

  const expected = Buffer.from(computeWebhookSignature({ timestamp, rawBody, secretKey }));
  const received = Buffer.from(String(signature));
  return expected.length === received.length && timingSafeEqual(expected, received);
};