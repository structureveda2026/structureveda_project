/**
 * Run with:  node --test src/features/astroReport/utils/bookingValidation.test.js
 * (Node's built-in test runner — no extra dependencies.)
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  EMPTY_FORM_VALUES,
  normalizeWhatsapp,
  validateBirthCity,
  validateBirthDate,
  validateBirthTime,
  validateBookingForm,
  validateEmail,
  validateFullName,
  validateTimeAccuracy,
} from "./bookingValidation.js";
import { buildBookingPayload } from "./bookingPayload.js";
import { COUNTRY_OPTIONS, findCountryByCode } from "../data/countries.js";

// Fixed "now": 15 June 2026, 10:30 local time.
const NOW = new Date(2026, 5, 15, 10, 30);

const validValues = {
  fullName: "  Anita   Sharma ",
  birthDate: "1994-03-12",
  birthTime: "06:45",
  timeAccuracy: "exact",
  birthCity: "Varanasi",
  country: "IN",
  whatsapp: "98765 43210",
  email: "  Anita.Sharma@Example.com ",
  consent: true,
};

test("a fully valid form has no errors", () => {
  assert.deepEqual(validateBookingForm(validValues, NOW), {});
});

test("an empty form reports every required field", () => {
  const errors = validateBookingForm(EMPTY_FORM_VALUES, NOW);
  assert.deepEqual(Object.keys(errors).sort(), [
    "birthCity",
    "birthDate",
    "birthTime",
    "consent",
    "country",
    "email",
    "fullName",
    "timeAccuracy",
    "whatsapp",
  ]);
});

test("full name", () => {
  assert.notEqual(validateFullName(""), "");
  assert.notEqual(validateFullName("A"), "");
  assert.notEqual(validateFullName("R2D2"), "");
  assert.notEqual(validateFullName("x".repeat(81)), "");
  assert.equal(validateFullName("Anita Sharma"), "");
  assert.equal(validateFullName("O'Brien-Smith Jr."), "");
  assert.equal(validateFullName("अनीता शर्मा"), "");
});

test("date of birth", () => {
  assert.notEqual(validateBirthDate("", NOW), "");
  assert.notEqual(validateBirthDate("12/03/1994", NOW), "");
  assert.notEqual(validateBirthDate("1994-02-30", NOW), "", "30 Feb does not exist");
  assert.notEqual(validateBirthDate("1994-13-01", NOW), "");
  assert.notEqual(validateBirthDate("1899-12-31", NOW), "", "before 1900");
  assert.notEqual(validateBirthDate("2026-06-16", NOW), "", "tomorrow");
  assert.equal(validateBirthDate("2026-06-15", NOW), "", "today is allowed");
  assert.equal(validateBirthDate("2000-02-29", NOW), "", "leap day");
  assert.notEqual(validateBirthDate("2001-02-29", NOW), "", "not a leap year");
  assert.equal(validateBirthDate("1900-01-01", NOW), "");
});

test("time of birth", () => {
  assert.notEqual(validateBirthTime("", "1994-03-12", NOW), "");
  assert.notEqual(validateBirthTime("25:00", "1994-03-12", NOW), "");
  assert.notEqual(validateBirthTime("6:45", "1994-03-12", NOW), "");
  assert.notEqual(validateBirthTime("12:60", "1994-03-12", NOW), "");
  assert.equal(validateBirthTime("00:00", "1994-03-12", NOW), "");
  assert.equal(validateBirthTime("23:59", "1994-03-12", NOW), "");
  // Born today: must not be later than the current time (10:30)
  assert.equal(validateBirthTime("10:30", "2026-06-15", NOW), "");
  assert.notEqual(validateBirthTime("10:31", "2026-06-15", NOW), "");
  assert.equal(validateBirthTime("23:00", "2026-06-14", NOW), "");
});

test("birth time accuracy", () => {
  assert.notEqual(validateTimeAccuracy(""), "");
  assert.notEqual(validateTimeAccuracy("maybe"), "");
  for (const value of ["exact", "approximate", "unknown"]) {
    assert.equal(validateTimeAccuracy(value), "");
  }
});

test("birth city", () => {
  assert.notEqual(validateBirthCity(""), "");
  assert.notEqual(validateBirthCity("  "), "");
  assert.notEqual(validateBirthCity("<script>"), "");
  assert.equal(validateBirthCity("Varanasi"), "");
  assert.equal(validateBirthCity("St. John's"), "");
  assert.equal(validateBirthCity("Delhi (New Delhi)"), "");
  assert.equal(validateBirthCity("वाराणसी"), "");
});

test("country", () => {
  assert.equal(findCountryByCode("IN")?.name, "India");
  assert.equal(COUNTRY_OPTIONS.pinned[0].code, "IN");
  assert.ok(COUNTRY_OPTIONS.rest.length > 200);
  const errors = validateBookingForm({ ...validValues, country: "ZZ" }, NOW);
  assert.ok(errors.country);
});

test("email", () => {
  for (const bad of ["", "plain", "a@b", "a@@b.com", "a b@c.com", "a@b..com", "@b.com", "a@.com"]) {
    assert.notEqual(validateEmail(bad), "", `should reject "${bad}"`);
  }
  for (const good of ["a@b.co", "first.last+tag@sub.example.com", "x_y@my-site.in"]) {
    assert.equal(validateEmail(good), "", `should accept "${good}"`);
  }
});

test("whatsapp — Indian numbers", () => {
  assert.equal(normalizeWhatsapp("98765 43210", "IN").value, "+919876543210");
  assert.equal(normalizeWhatsapp("098765-43210", "IN").value, "+919876543210");
  assert.equal(normalizeWhatsapp("919876543210", "IN").value, "+919876543210");
  assert.equal(normalizeWhatsapp("+91 98765 43210", "IN").value, "+919876543210");
  assert.equal(normalizeWhatsapp("+91 98765 43210", "").value, "+919876543210");
  assert.notEqual(normalizeWhatsapp("12345 67890", "IN").error, "", "must start 6-9");
  assert.notEqual(normalizeWhatsapp("98765", "IN").error, "", "too short");
  assert.notEqual(normalizeWhatsapp("+91 12345 67890", "IN").error, "");
});

test("whatsapp — international numbers", () => {
  assert.equal(normalizeWhatsapp("+44 7911 123456", "GB").value, "+447911123456");
  assert.equal(normalizeWhatsapp("0044 7911 123456", "GB").value, "+447911123456");
  assert.equal(normalizeWhatsapp("+1 (415) 555-0132", "US").value, "+14155550132");
  assert.match(normalizeWhatsapp("7911123456", "GB").error, /country code/i);
  assert.notEqual(normalizeWhatsapp("+0 1234567", "GB").error, "");
  assert.notEqual(normalizeWhatsapp("+44 79", "GB").error, "");
  assert.notEqual(normalizeWhatsapp("+1234567890123456", "US").error, "", "over 15 digits");
});

test("whatsapp — junk input", () => {
  assert.notEqual(normalizeWhatsapp("", "IN").error, "");
  assert.notEqual(normalizeWhatsapp("call me", "IN").error, "");
  assert.notEqual(normalizeWhatsapp("98765x43210", "IN").error, "");
});

test("consent is required", () => {
  const errors = validateBookingForm({ ...validValues, consent: false }, NOW);
  assert.deepEqual(Object.keys(errors), ["consent"]);
});

test("payload is normalised, provider-neutral and carries no amount", () => {
  const payload = buildBookingPayload(validValues, NOW);

  assert.equal(payload.productId, "annual-astrology-report-2027");
  assert.equal(payload.customer.fullName, "Anita Sharma");
  assert.equal(payload.customer.email, "anita.sharma@example.com");
  assert.equal(payload.customer.whatsapp, "+919876543210");
  assert.deepEqual(payload.birthDetails, {
    date: "1994-03-12",
    time: "06:45",
    timeAccuracy: "exact",
    city: "Varanasi",
    countryCode: "IN",
    countryName: "India",
  });
  assert.equal(payload.consent.detailsAccurateAndPrivacyAccepted, true);
  assert.equal(payload.consent.acceptedAt, NOW.toISOString());
  assert.equal(payload.schemaVersion, 1);

  const serialised = JSON.stringify(payload).toLowerCase();
  for (const forbidden of ["amount", "price", "total"]) {
    assert.ok(!serialised.includes(forbidden), `payload must not contain "${forbidden}"`);
  }
});