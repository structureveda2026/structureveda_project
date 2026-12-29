/**
 * ──────────────────────────────────────────────────────────────────────────
 *  ASTRO REPORT PAGE — IMAGES  (edit this one file to add pictures)
 * ──────────────────────────────────────────────────────────────────────────
 *
 * Every slot below is `null` by default, which keeps the built-in illustrations.
 * Set a slot and that picture replaces the illustration. If a path is wrong or
 * the file is missing, the illustration is shown instead (never a broken icon).
 *
 * TWO WAYS TO ADD AN IMAGE (use whichever your other pages use):
 *
 *  A) Public folder (no import needed)
 *       1. Put the file at:      public/images/astro-report/about.jpg
 *       2. Reference it here as:  about: { art: "/images/astro-report/about.jpg" }
 *     (Start the path with "/" and do NOT write the word "public".)
 *
 *  B) src/assets (imported, like most of your other pages)
 *       1. Put the file at:      src/assets/images/astro-report/about.jpg
 *       2. Add an import below:
 *            import aboutArt from "../../../assets/images/astro-report/about.jpg";
 *       3. Use it:               about: { art: aboutArt }
 *
 * Recommended sizes and the full slot list are in ../IMAGES.md.
 */

// (B) imports go here, for example:
// import aboutArt from "../../../assets/images/astro-report/about.jpg";
import heroBackground from "../../../assets/images/astro-report/hero.background.jpg";

export const ASTRO_REPORT_IMAGES = {
  // Dark, low-detail photo/texture behind the hero (shown softly under a navy overlay).
  hero: {
    background: heroBackground,
  },

  // The arch-shaped picture beside "Your Personal Astrological Guide for 2027".
  about: {
    art: null, // e.g. "/images/astro-report/about.jpg"
  },

  // Optional picture on the cover of the delivered report (leave null for the built-in artwork).
  report: {
    coverImage: null, // e.g. "/images/astro-report/report-cover-photo.jpg"
  },

  // Optional cover mock-up of the PDF, shown in the pricing card.
  pricing: {
    reportCover: null, // e.g. "/images/astro-report/report-cover.jpg"
  },

  // "Everything You Need to Understand Your Horoscope" — six cards.
  features: {
    lagna: null,
    chandra: null,
    mahadasha: null,
    periods: null,
    remedies: null,
    monthly: null,
  },

  // "Insights Into Every Important Area of Your Life" — eight cards.
  aspects: {
    career: null,
    financial: null,
    business: null,
    health: null,
    love: null,
    family: null,
    job: null,
    dharma: null,
  },

  // "Take a Look Inside Your Annual Report" — REAL sample pages (portrait, ~3:4).
  // Leave a slot null until you have a genuine page to show.
  samples: {
    lagna: null, // e.g. "/images/astro-report/samples/lagna-kundali.jpg"
    chandra: null,
    mahadasha: null,
    monthly: null,
    remedies: null,
  },
};