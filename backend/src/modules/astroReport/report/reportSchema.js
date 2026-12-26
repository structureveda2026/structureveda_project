import { arr, bool, describe, int, obj, oneOf, str } from "./schemaKit.js";

/**
 * DATA MODEL for the delivered Annual Astrology Report.
 *
 *  - REPORT DOCUMENT: everything that is specific to ONE customer (birth details,
 *    charts, dasha tables, predictions). One document per booking.
 *  - SITE CONTENT: wording shared by EVERY report (astrologer branding, chapter
 *    titles, explanatory intro paragraphs). Edited once, applies to all reports.
 *
 * Both are validated here and described by `describeReportSchemas()` so the future
 * admin panel can build its forms from the API instead of hard-coding them.
 */

export const PLANET_CODES = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke"];
export const DASHA_PLANETS = ["Ket", "Ven", "Sun", "Mon", "Mar", "Rah", "Jup", "Sat", "Mer"];
export const SECTION_ICONS = [
  "general",
  "profession",
  "wealth",
  "family",
  "children",
  "health",
  "career",
  "travel",
  "religion",
];
export const ROW_KINDS = ["text", "numbers", "color"];

const DATE_PATTERN = /^\d{2}\/\d{2}\/\d{4}$/;

/** DD/MM/YYYY and a real calendar date (day 00 / month 00 are not allowed). */
const realDate = (text) => {
  const [dd, mm, yyyy] = text.split("/").map(Number);
  const d = new Date(Date.UTC(yyyy, mm - 1, dd));
  const ok = d.getUTCFullYear() === yyyy && d.getUTCMonth() === mm - 1 && d.getUTCDate() === dd;
  return ok ? null : "Not a real calendar date.";
};

const dateText = (extra = {}) =>
  str({ min: 10, max: 10, pattern: DATE_PATTERN, hint: "DD/MM/YYYY", check: realDate, ...extra });

const paragraph = () => str({ min: 1, max: 4000 });
const paragraphs = (max, extra = {}) => arr(paragraph(), { max, ...extra });

/** A "Label : Value" line, e.g. { label: "Sex", value: "Female" }. */
const row = () =>
  obj({
    label: str({ min: 1, max: 80 }),
    value: str({ min: 0, max: 200 }),
    highlight: bool({ optional: true }),
    kind: oneOf(ROW_KINDS, { optional: true }),
  });

export const reportDocumentSchema = obj({
  /** The cover page. */
  cover: obj({
    name: str({ min: 1, max: 80 }),
    birthDateLine: str({ min: 1, max: 40 }),
    birthTimeLine: str({ min: 1, max: 40 }),
    place: str({ min: 1, max: 120 }),
  }),

  /** Chapter: Birth Details. */
  profile: obj(
    {
      personalRows: arr(row(), { max: 40 }),
      astronomyRows: arr(row(), { max: 60 }),
      avakahadaTitle: str({ min: 1, max: 80, optional: true }),
      avakahadaRows: arr(row(), { max: 60 }),
    },
    { optional: true },
  ),

  /** Chapter: Birth Charts. Houses are computed from the two ascendant signs. */
  charts: obj(
    {
      lagnaSign: int({ min: 1, max: 12 }),
      moonSign: int({ min: 1, max: 12 }),
      placements: arr(obj({ planet: oneOf(PLANET_CODES), sign: int({ min: 1, max: 12 }) }), { max: 20 }),
    },
    { optional: true },
  ),

  /** Chapter: Vimshottari Dasha. `ends: null` means "not applicable" (before birth / beyond the table). */
  dasha: obj(
    {
      balance: str({ min: 1, max: 120 }),
      mahadashas: arr(
        obj({
          planet: oneOf(DASHA_PLANETS),
          years: int({ min: 1, max: 20 }),
          starts: dateText({ nullable: true }),
          ends: dateText({ nullable: true }),
          antardashas: arr(obj({ planet: oneOf(DASHA_PLANETS), ends: dateText({ nullable: true }) }), { max: 9 }),
        }),
        { max: 12 },
      ),
      notes: paragraphs(6),
    },
    { optional: true },
  ),

  /** Chapter: Favourable Points. `intro` overrides the shared site-wide intro when given. */
  favourable: obj(
    {
      intro: paragraphs(6, { optional: true }),
      rows: arr(row(), { max: 40 }),
    },
    { optional: true },
  ),

  /** Chapter: Gem Selection. */
  gems: obj(
    {
      intro: paragraphs(6, { optional: true }),
      rows: arr(
        obj({
          gem: str({ min: 1, max: 60 }),
          planet: str({ min: 1, max: 12 }),
          power: int({ min: 0, max: 100 }),
          area: str({ min: 0, max: 200 }),
        }),
        { max: 20 },
      ),
      dashaWise: obj(
        {
          gems: arr(str({ min: 1, max: 40 }), { max: 12 }),
          rows: arr(
            obj({
              dasha: str({ min: 1, max: 12 }),
              ending: str({ min: 1, max: 12 }),
              values: arr(int({ min: 0, max: 100 }), { max: 12 }),
            }),
            { max: 12 },
          ),
        },
        { optional: true },
      ),
    },
    { optional: true },
  ),

  /** Chapter: Yearly Prediction. */
  yearly: obj(
    {
      year: int({ min: 2000, max: 2100 }),
      overview: paragraphs(8),
      sections: arr(
        obj({
          title: str({ min: 1, max: 120 }),
          icon: oneOf(SECTION_ICONS, { optional: true }),
          paragraphs: paragraphs(12),
          list: arr(str({ min: 1, max: 600 }), { max: 20, optional: true }),
        }),
        { max: 20 },
      ),
    },
    { optional: true },
  ),

  /** Chapter: Month-wise Prediction (up to 12 months). */
  monthly: arr(obj({ month: str({ min: 1, max: 40 }), paragraphs: paragraphs(10) }), {
    max: 12,
    optional: true,
  }),
});

const optionalIntro = () => paragraphs(6, { optional: true });

const phone = () => str({ min: 5, max: 24, pattern: /^\+?[0-9 ()-]{5,24}$/, hint: "digits, spaces, ( ) - and an optional leading +" });
const email = () =>
  str({ min: 3, max: 120, pattern: /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/, hint: "name@example.com" });
const website = () =>
  str({ min: 3, max: 120, pattern: /^(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}(\/[^\s<>"']*)?$/i, hint: "www.example.com" });

export const siteContentSchema = obj({
  brand: obj({
    name: str({ min: 1, max: 60 }),
    astrologerName: str({ min: 1, max: 80 }),
    services: arr(str({ min: 1, max: 30 }), { max: 10 }),
    phone: phone(),
    email: email(),
    website: website(),
  }),
  cover: obj({
    title: str({ min: 1, max: 80 }),
    mantra: str({ min: 0, max: 80 }),
    wordLeft: str({ min: 0, max: 30 }),
    wordRight: str({ min: 0, max: 30 }),
  }),
  chapters: obj({
    profile: obj({ title: str({ min: 1, max: 80 }), intro: optionalIntro() }),
    charts: obj({ title: str({ min: 1, max: 80 }), intro: optionalIntro() }),
    dasha: obj({ title: str({ min: 1, max: 80 }), intro: optionalIntro() }),
    favourable: obj({ title: str({ min: 1, max: 80 }), intro: optionalIntro() }),
    gems: obj({ title: str({ min: 1, max: 80 }), intro: optionalIntro() }),
    yearly: obj({ title: str({ min: 1, max: 80 }), intro: optionalIntro() }),
    monthly: obj({ title: str({ min: 1, max: 80 }), intro: optionalIntro() }),
  }),
  closing: obj({
    title: str({ min: 0, max: 80 }),
    message: str({ min: 0, max: 600 }),
    disclaimer: str({ min: 0, max: 1200 }),
  }),
});

export const describeReportSchemas = () => {
  return {
    document: describe(reportDocumentSchema),
    siteContent: describe(siteContentSchema),
    enums: { planetCodes: PLANET_CODES, dashaPlanets: DASHA_PLANETS, sectionIcons: SECTION_ICONS, rowKinds: ROW_KINDS },
  };
};