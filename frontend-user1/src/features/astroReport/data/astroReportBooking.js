/**
 * Copy for the Phase 4 pricing card and birth-details form.
 */

export const PRICING_CONTENT = {
  eyebrow: "Pricing",
  heading: "Simple, Transparent Pricing",
  productLabel: "Annual Astrology Report 2027",
  type: "Personalized Digital PDF Report",
  currencyLabel: "INR",
  badges: ["One-time purchase", "No subscription"],
  deliveryNote:
    "Delivered as a PDF by Email or WhatsApp within 24–48 hours after complete details are received.",
  includesHeading: "What's included",
};

export const PRICING_INCLUDES = [
  "Lagna Kundali",
  "Chandra Kundali",
  "Vimshottari Mahadasha",
  "Favorable Periods",
  "Gemstone Recommendations",
  "Rudraksha Recommendations",
  "12-Month Predictions",
  "Career, Financial, Business, Health, Love, Marriage, Job, Family and Dharma-Karma Insights",
];

export const FORM_CONTENT = {
  eyebrow: "Birth Details",
  heading: "Enter Your Birth Details",
  description:
    "Please provide accurate birth details to help us prepare your personalized Annual Astrology Report.",
  consentLabel:
    "I confirm that the information provided is accurate and agree to the",
  consentLinkLabel: "privacy policy",
  submitLabel: "CONTINUE TO PAYMENT",
  submittingLabel: "PLEASE WAIT…",
};

export const TIME_ACCURACY_OPTIONS = [
  { value: "exact", label: "Exact", hint: "I know the precise time" },
  { value: "approximate", label: "Approximate", hint: "I'm fairly sure of it" },
  { value: "unknown", label: "Unknown", hint: "I don't know the time" },
];

export const TIME_ACCURACY_WARNINGS = {
  approximate:
    "Your birth time is approximate. The Lagna (Ascendant) and house-based analysis depend on an accurate birth time, so parts of your report may be less precise.",
  unknown:
    "Without a known birth time, the Lagna (Ascendant), house placements and some predictions may be less accurate. Please enter your best estimate of the time above.",
};

export const FORM_STATUS_MESSAGES = {
  unavailable:
    "Online payment isn't switched on for this page yet. Your details look good, and nothing has been submitted, saved or charged.",
  error:
    "Something went wrong while continuing. Nothing has been charged — please try again in a moment.",
};