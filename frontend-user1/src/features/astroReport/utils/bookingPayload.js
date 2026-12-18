import { REPORT_PRODUCT } from "../data/astroReportContent.js";
import { findCountryByCode } from "../data/countries.js";
import { cleanText, normalizeWhatsapp } from "./bookingValidation.js";

export const BOOKING_SCHEMA_VERSION = 1;

/**
 * Turns validated form values into the request body the backend will receive
 * in Phase 5. Provider-neutral by design:
 *
 * - It carries `productId`, not an amount. The existing payment flow
 *   (Cashfree) has the backend decide the authoritative price, so the client
 *   never sends one.
 * - Birth date/time are ISO-style strings (YYYY-MM-DD, HH:mm, 24-hour).
 * - WhatsApp is E.164, email is lower-cased.
 *
 * Call only after `validateBookingForm` returns no errors.
 */
export const buildBookingPayload = (values, now = new Date()) => {
  const country = findCountryByCode(values.country);
  const whatsapp = normalizeWhatsapp(values.whatsapp, values.country).value;

  return {
    schemaVersion: BOOKING_SCHEMA_VERSION,
    source: "astro-report-landing",
    productId: REPORT_PRODUCT.id,
    customer: {
      fullName: cleanText(values.fullName),
      email: String(values.email).trim().toLowerCase(),
      whatsapp,
    },
    birthDetails: {
      date: values.birthDate,
      time: values.birthTime,
      timeAccuracy: values.timeAccuracy,
      city: cleanText(values.birthCity),
      countryCode: country?.code ?? values.country,
      countryName: country?.name ?? "",
    },
    consent: {
      detailsAccurateAndPrivacyAccepted: Boolean(values.consent),
      acceptedAt: now.toISOString(),
      policyPath: "/privacy",
    },
  };
};