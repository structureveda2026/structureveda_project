/**
 * Annual Astrology Report 2027 — static page content.
 *
 * Keeping copy, pricing and anchor ids in one place means later phases
 * (pricing section, booking form, payment checkout) can import the same
 * product facts instead of re-typing them.
 */

export const REPORT_PRODUCT = {
  id: "annual-astrology-report-2027",
  name: "Veda Structure Annual Astrology Report 2027",
  shortName: "Annual Astrology Report 2027",
  price: 149,
  currency: "INR",
  displayPrice: "₹149",
  delivery: "Personalized PDF via Email or WhatsApp",
  deliveryWindow: "24–48 hours after order confirmation",
};

/** DOM ids used by in-page navigation. Sections are added in later phases. */
export const SECTION_IDS = {
  details: "report-details",
  booking: "book-report",
  birthDetails: "birth-details",
};

export const HERO_CONTENT = {
  eyebrow: "Personalized Vedic Astrology Report 2027",
  headingLines: ["Your Year.", "Your Stars."],
  headingAccent: "Your Personalized Astrological Guide.",
  description:
    "Discover what 2027 may hold for your career, finances, business, marriage, relationships and personal growth. Explore your planetary influences, understand your Mahadasha and receive personalized astrological insights based on your birth chart.",
  priceCaption: "Annual Report 2027",
  priceSubCaption: "Personalized PDF",
  primaryCta: `GET YOUR REPORT – ${REPORT_PRODUCT.displayPrice}`,
  secondaryCta: "EXPLORE REPORT DETAILS",
  deliveryNote: "Delivered by Email or WhatsApp · 24–48 hours after confirmation",
  trustLabels: [
    { id: "pdf", label: "Personalized PDF Report", icon: "pdf" },
    { id: "months", label: "12-Month Predictions", icon: "calendar" },
    { id: "kundali", label: "Kundali Analysis", icon: "kundali" },
  ],
};

/**
 * Floating highlight chips around the hero artwork.
 * `visibility` controls the breakpoint where the chip appears; `position`
 * places it outside the kundali so the chart stays unobstructed.
 */
export const HERO_ART_CHIPS = [
  {
    id: "lagna",
    title: "Lagna Kundali",
    caption: "Birth chart analysis",
    icon: "kundali",
    visibility: "hidden sm:flex",
    position: "-left-[4%] top-[8%]",
    delay: "0s",
  },
  {
    id: "gems",
    title: "Gemstones & Rudraksha",
    caption: "Recommendations",
    icon: "gem",
    visibility: "hidden xl:flex",
    position: "-right-[6%] top-[46%]",
    delay: "1.4s",
  },
  {
    id: "forecast",
    title: "12-Month Predictions",
    caption: "Year 2027",
    icon: "calendar",
    visibility: "hidden sm:flex",
    position: "-left-[3%] bottom-[7%]",
    delay: "2.6s",
  },
];

/** Rashi names (Devanagari) used on the zodiac ring, starting from Mesha. */
export const RASHI_LABELS = [
  "मेष",
  "वृषभ",
  "मिथुन",
  "कर्क",
  "सिंह",
  "कन्या",
  "तुला",
  "वृश्चिक",
  "धनु",
  "मकर",
  "कुंभ",
  "मीन",
];