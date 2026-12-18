/**
 * Server-side copy of the landing page validation rules
 * (frontend-user1/src/features/astroReport/utils/bookingValidation.js).
 * The browser is never trusted: every booking is re-validated here.
 * Keep both files in sync when a rule changes.
 */

import { findCountryByCode } from "./countries.js";

export const FIELD_ORDER = [
  "fullName",
  "birthDate",
  "birthTime",
  "timeAccuracy",
  "birthCity",
  "country",
  "whatsapp",
  "email",
  "consent",
];

export const TIME_ACCURACY_VALUES = ["exact", "approximate", "unknown"];

export const EMPTY_FORM_VALUES = {
  fullName: "",
  birthDate: "",
  birthTime: "",
  timeAccuracy: "",
  birthCity: "",
  country: "",
  whatsapp: "",
  email: "",
  consent: false,
};

export const MIN_BIRTH_YEAR = 1900;

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u;
const CITY_PATTERN = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}\s.,'’()/-]*$/u;
const EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

const pad = (value) => String(value).padStart(2, "0");

/** Local calendar date as YYYY-MM-DD (what <input type="date"> produces). */
export const toDateInputValue = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const minBirthDateValue = `${MIN_BIRTH_YEAR}-01-01`;

const toTimeInputValue = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** Collapses internal whitespace and trims. */
export const cleanText = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

/* ---------- Individual field validators (return an error string or "") ---------- */

export const validateFullName = (raw) => {
  const value = cleanText(raw);
  if (!value) return "Please enter your full name.";
  if (value.length < 2) return "Your name looks too short.";
  if (value.length > 80) return "Please keep your name under 80 characters.";
  if (!NAME_PATTERN.test(value))
    return "Use letters only — spaces, dots, hyphens and apostrophes are fine.";
  return "";
};

export const validateBirthDate = (raw, now = new Date()) => {
  const value = String(raw ?? "").trim();
  if (!value) return "Please enter your date of birth.";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return "Enter a valid date of birth.";

  const [, year, month, day] = match.map(Number);
  const parsed = new Date(year, month - 1, day);
  const isRealDate =
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day;
  if (!isRealDate) return "That date doesn't exist. Please check it.";

  if (year < MIN_BIRTH_YEAR)
    return `Please enter a birth year of ${MIN_BIRTH_YEAR} or later.`;
  if (value > toDateInputValue(now)) return "Date of birth can't be in the future.";
  return "";
};

export const validateBirthTime = (rawTime, rawDate, now = new Date()) => {
  const value = String(rawTime ?? "").trim();
  if (!value) return "Please enter your time of birth.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))
    return "Enter a valid time, for example 06:45.";

  // A birth earlier today can't be later than the current time.
  if (
    String(rawDate ?? "").trim() === toDateInputValue(now) &&
    value > toTimeInputValue(now)
  ) {
    return "Birth time can't be in the future.";
  }
  return "";
};

export const validateTimeAccuracy = (raw) =>
  TIME_ACCURACY_VALUES.includes(raw)
    ? ""
    : "Please choose how accurate your birth time is.";

export const validateBirthCity = (raw) => {
  const value = cleanText(raw);
  if (!value) return "Please enter your city of birth.";
  if (value.length < 2) return "City name looks too short.";
  if (value.length > 80) return "Please keep the city under 80 characters.";
  if (!CITY_PATTERN.test(value)) return "Please enter a valid city name.";
  return "";
};

export const validateCountry = (raw) =>
  findCountryByCode(raw) ? "" : "Please select your country of birth.";

export const validateEmail = (raw) => {
  const value = String(raw ?? "").trim();
  if (!value) return "Please enter your email address.";
  if (value.length > 254) return "That email address is too long.";
  if (!EMAIL_PATTERN.test(value) || value.includes(".."))
    return "Enter a valid email address, for example name@example.com.";
  return "";
};

/**
 * Normalises a WhatsApp number to E.164.
 * - "+<country code><number>" is accepted for any country.
 * - Without a "+", an Indian number (10 digits starting 6–9, optional 0 / 91
 *   prefix) is accepted when the selected country is India.
 * Returns { value, error }; `value` is "" when invalid.
 */
export const normalizeWhatsapp = (raw, countryCode = "") => {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return { value: "", error: "Please enter your WhatsApp number." };

  const compact = trimmed.replace(/[\s\-().]/g, "");
  if (!/^\+?\d+$/.test(compact))
    return {
      value: "",
      error: "Use digits only. Spaces, dashes and a leading + are fine.",
    };

  let e164;
  if (compact.startsWith("+")) {
    e164 = compact;
  } else if (compact.startsWith("00")) {
    e164 = `+${compact.slice(2)}`;
  } else if (countryCode === "IN") {
    let digits = compact;
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    e164 = `+91${digits}`;
  } else {
    return {
      value: "",
      error: "Add your country code, for example +44 7911 123456.",
    };
  }

  if (!/^\+[1-9]\d{7,14}$/.test(e164))
    return {
      value: "",
      error: "That doesn't look like a valid number. Please check the digits.",
    };

  if (e164.startsWith("+91") && !/^\+91[6-9]\d{9}$/.test(e164))
    return {
      value: "",
      error: "Enter a valid 10-digit Indian mobile number starting with 6–9.",
    };

  return { value: e164, error: "" };
};

export const validateWhatsapp = (raw, countryCode) =>
  normalizeWhatsapp(raw, countryCode).error;

export const validateConsent = (checked) =>
  checked
    ? ""
    : "Please confirm the details are accurate and accept the privacy policy.";

/* ---------- Whole-form validation ---------- */

/**
 * Returns an object of { fieldName: errorMessage } — empty when the form is valid.
 * `now` is injectable so date/time rules can be tested deterministically.
 */
export const validateBookingForm = (values, now = new Date()) => {
  const errors = {
    fullName: validateFullName(values.fullName),
    birthDate: validateBirthDate(values.birthDate, now),
    birthTime: validateBirthTime(values.birthTime, values.birthDate, now),
    timeAccuracy: validateTimeAccuracy(values.timeAccuracy),
    birthCity: validateBirthCity(values.birthCity),
    country: validateCountry(values.country),
    whatsapp: validateWhatsapp(values.whatsapp, values.country),
    email: validateEmail(values.email),
    consent: validateConsent(values.consent),
  };

  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};