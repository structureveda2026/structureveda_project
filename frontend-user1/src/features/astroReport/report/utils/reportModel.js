/**
 * Turns a report payload into the list of chapters the viewer should show.
 * A chapter appears only if the report actually has content for it, so a shorter
 * report (e.g. without gems) simply has fewer chapters.
 */

const hasRows = (rows) => Array.isArray(rows) && rows.length > 0;

export const buildChapters = (data, content) => {
  const titles = content.chapters;
  const defs = [
    { id: "profile", title: titles.profile.title, present: Boolean(data.profile) && (hasRows(data.profile.personalRows) || hasRows(data.profile.astronomyRows) || hasRows(data.profile.avakahadaRows)) },
    { id: "charts", title: titles.charts.title, present: Boolean(data.charts) },
    { id: "dasha", title: titles.dasha.title, present: Boolean(data.dasha) && hasRows(data.dasha.mahadashas) },
    { id: "favourable", title: titles.favourable.title, present: Boolean(data.favourable) && hasRows(data.favourable.rows) },
    { id: "gems", title: titles.gems.title, present: Boolean(data.gems) && hasRows(data.gems.rows) },
    { id: "yearly", title: titles.yearly.title, present: Boolean(data.yearly) && (hasRows(data.yearly.overview) || hasRows(data.yearly.sections)) },
    { id: "monthly", title: titles.monthly.title, present: hasRows(data.monthly) },
  ];

  return defs
    .filter((chapter) => chapter.present)
    .map((chapter, index) => ({ ...chapter, number: String(index + 1).padStart(2, "0") }));
};

/** Shared intro paragraphs, unless this report supplies its own. */
export const introFor = (chapterKey, data, content) => {
  const own = data?.[chapterKey]?.intro;
  if (Array.isArray(own) && own.length > 0) return own;
  return content.chapters[chapterKey]?.intro ?? [];
};

/** Safe contact links built from plain text (never from markup). */
export const contactLinks = (brand) => {
  const digits = String(brand.phone ?? "").replace(/[^\d+]/g, "");
  const site = String(brand.website ?? "").trim();
  const href = /^https?:\/\//i.test(site) ? site : `https://${site}`;
  return {
    tel: digits ? `tel:${digits}` : null,
    mail: brand.email ? `mailto:${brand.email}` : null,
    web: site ? href : null,
  };
};