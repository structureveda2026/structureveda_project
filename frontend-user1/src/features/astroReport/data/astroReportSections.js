/**
 * Copy for the Phase 2 sections: About, What's Included, Aspect-Wise Predictions.
 * Illustrations are matched to items by `id` inside the card components.
 */

import { ASTRO_REPORT_IMAGES } from "./astroReportImages.js";

export const ABOUT_CONTENT = {
  eyebrow: "About the Report",
  heading: "Your Personal Astrological Guide for 2027",
  paragraphs: [
    "The Veda Structure Annual Astrology Report 2027 is a personalized Vedic astrology report prepared using your date, time and place of birth.",
    "It provides insights into your Lagna Kundali, Chandra Kundali, Vimshottari Mahadasha, favorable periods and important planetary influences throughout the year.",
    "The report covers major aspects of life, including career, finance, business, health, love, marriage, family and spiritual growth.",
    "Our objective is to present traditional Vedic astrological knowledge in a structured and easy-to-understand format.",
  ],
  basedOn: [
    { id: "date", label: "Date of Birth" },
    { id: "time", label: "Time of Birth" },
    { id: "place", label: "Place of Birth" },
  ],
};

export const INCLUDED_CONTENT = {
  eyebrow: "What's Included",
  heading: "Everything You Need to Understand Your Horoscope",
};

export const REPORT_FEATURES = [
  {
    id: "lagna",
    title: "Lagna Kundali Analysis",
    description:
      "Detailed examination of your Ascendant, twelve houses, planetary placements, strengths and important life themes.",
  },
  {
    id: "chandra",
    title: "Chandra Kundali Analysis",
    description:
      "Analysis of your Moon chart, emotional tendencies, mental outlook and planetary influences.",
  },
  {
    id: "mahadasha",
    title: "Vimshottari Mahadasha Analysis",
    description:
      "Understand your running Mahadasha and Antardasha and their possible influence on different aspects of life.",
  },
  {
    id: "periods",
    title: "Favorable Periods & Important Dates",
    description:
      "Identify astrologically favorable periods and opportunities during 2027 for planning important activities.",
  },
  {
    id: "remedies",
    title: "Gemstone & Rudraksha Recommendations",
    description:
      "Traditional recommendations according to your birth chart, with their astrological significance.",
  },
  {
    id: "monthly",
    title: "Monthly Predictions for 2027",
    description:
      "Month-by-month insights into planetary transits, potential opportunities and important life developments.",
  },
];

export const ASPECTS_CONTENT = {
  eyebrow: "Aspect-Wise Predictions",
  heading: "Insights Into Every Important Area of Your Life",
};

export const LIFE_ASPECTS = [
  {
    id: "career",
    title: "Career",
    description:
      "Professional growth, promotion possibilities, workplace environment and career direction.",
  },
  {
    id: "financial",
    title: "Financial",
    description:
      "Income, savings, expenses, financial opportunities and wealth-related matters.",
  },
  {
    id: "business",
    title: "Business",
    description:
      "Partnerships, expansion, new ventures and business decisions.",
  },
  {
    id: "health",
    title: "Health",
    description:
      "Traditional astrological observations related to well-being and periods requiring attention.",
  },
  {
    id: "love",
    title: "Love & Marriage",
    description:
      "Relationships, marriage prospects, compatibility-related themes and personal connections.",
  },
  {
    id: "family",
    title: "Family",
    description:
      "Family harmony, responsibilities and important family-related developments.",
  },
  {
    id: "job",
    title: "Job & Employment",
    description:
      "Job opportunities, career transitions, stability and professional challenges.",
  },
  {
    id: "dharma",
    title: "Dharma-Karma",
    description:
      "Spiritual interests, personal development, discipline and inner growth.",
  },
];

/* =========================================================
   Phase 3 — Who Should Get This Report, How It Works, Sample Preview
========================================================= */

export const AUDIENCE_CONTENT = {
  eyebrow: "Who It's For",
  heading: "Who Should Get This Report?",
  highlightLabel: "Good to know",
  highlight:
    "No particular astrological problem or planetary dosha is necessary to request this report.",
};

export const AUDIENCE_ITEMS = [
  {
    id: "students",
    label: "Students",
    description:
      "Students planning their academic and professional direction.",
  },
  {
    id: "professionals",
    label: "Working Professionals",
    description: "Working professionals exploring career opportunities.",
  },
  {
    id: "business",
    label: "Business Owners",
    description: "Business owners considering new ventures.",
  },
  {
    id: "relationships",
    label: "Marriage & Relationships",
    description:
      "Individuals interested in marriage and relationship insights.",
  },
  {
    id: "mahadasha",
    label: "Running Mahadasha",
    description: "People wishing to understand their running Mahadasha.",
  },
  {
    id: "guidance",
    label: "Yearly Guidance",
    description:
      "Anyone interested in personalized yearly astrological guidance.",
  },
];

export const HOW_IT_WORKS_CONTENT = {
  eyebrow: "How It Works",
  heading: "Get Your Personalized Report in 4 Simple Steps",
};

export const HOW_IT_WORKS_STEPS = [
  {
    id: "order",
    title: "Place Your Order",
    description: "Purchase your personalised report online.",
  },
  {
    id: "details",
    title: "Submit Birth Details",
    description: "Enter accurate birth information.",
  },
  {
    id: "analysis",
    title: "Astrological Analysis",
    description: "Your birth chart and planetary periods are analyzed.",
  },
  {
    id: "receive",
    title: "Receive Your Report",
    description:
      "Get your PDF through email or WhatsApp within 24–48 hours after complete details are received.",
  },
];

export const SAMPLE_PREVIEW_CONTENT = {
  eyebrow: "Sample Report Preview",
  heading: "Take a Look Inside Your Annual Report",
};

/**
 * Sample report gallery items.
 *
 * Images come from `data/astroReportImages.js` (`samples`). While a slot is
 * null the gallery shows a clearly-labelled placeholder rather than a fabricated
 * report page. Portrait ~3:4, JPG/WebP, under ~300 KB each works best.
 */
export const SAMPLE_REPORT_PAGES = [
  {
    id: "lagna",
    title: "Lagna Kundali Analysis",
    image: ASTRO_REPORT_IMAGES.samples.lagna ?? null,
    alt: "Sample page from the Lagna Kundali Analysis section of the report",
  },
  {
    id: "chandra",
    title: "Chandra Kundali Analysis",
    image: ASTRO_REPORT_IMAGES.samples.chandra ?? null,
    alt: "Sample page from the Chandra Kundali Analysis section of the report",
  },
  {
    id: "mahadasha",
    title: "Mahadasha Analysis",
    image: ASTRO_REPORT_IMAGES.samples.mahadasha ?? null,
    alt: "Sample page from the Mahadasha Analysis section of the report",
  },
  {
    id: "monthly",
    title: "Monthly Prediction",
    image: ASTRO_REPORT_IMAGES.samples.monthly ?? null,
    alt: "Sample page from the Monthly Prediction section of the report",
  },
  {
    id: "remedies",
    title: "Gemstone & Rudraksha Recommendation",
    image: ASTRO_REPORT_IMAGES.samples.remedies ?? null,
    alt: "Sample page from the Gemstone and Rudraksha Recommendation section of the report",
  },
];