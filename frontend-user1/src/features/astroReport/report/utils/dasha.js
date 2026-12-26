/**
 * Helpers for the Vimshottari dasha tables. Dates in the report are DD/MM/YYYY.
 * `now` is always a parameter, so results are testable and never depend on the clock.
 */

export const parseDMY = (text) => {
  if (typeof text !== "string") return null;
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [, dd, mm, yyyy] = match.map(Number);
  if (dd === 0 || mm === 0) return null; // "00/00/0000" means "not applicable"
  const date = new Date(Date.UTC(yyyy, mm - 1, dd));
  return date.getUTCMonth() === mm - 1 ? date : null;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "03/11/2010" -> "3 Nov 2010" ; null -> "—" */
export const prettyDate = (text) => {
  const date = parseDMY(text);
  return date ? `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}` : "—";
};

export const yearOf = (text) => {
  const date = parseDMY(text);
  return date ? date.getUTCFullYear() : null;
};

const toUtcDay = (now) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));

/**
 * Finds the mahadasha and antardasha running on `now`.
 * @returns { mdIndex, adIndex, md, ad, adEnds } — indexes are -1 when `now` falls outside the tables.
 */
export const findRunning = (mahadashas, now) => {
  const today = toUtcDay(now);

  for (let mdIndex = 0; mdIndex < mahadashas.length; mdIndex += 1) {
    const md = mahadashas[mdIndex];
    const start = parseDMY(md.starts);
    const end = parseDMY(md.ends);
    if (start && today < start) continue;
    if (end && today >= end) continue;
    if (!start && !end) continue;

    let previousEnd = start;
    for (let adIndex = 0; adIndex < md.antardashas.length; adIndex += 1) {
      const adEnd = parseDMY(md.antardashas[adIndex].ends);
      if (!adEnd) continue; // before birth or beyond the printed table
      if (today >= (previousEnd ?? new Date(0)) && today < adEnd) {
        return { mdIndex, adIndex, md, ad: md.antardashas[adIndex], adEnds: md.antardashas[adIndex].ends };
      }
      previousEnd = adEnd;
    }
    return { mdIndex, adIndex: -1, md, ad: null, adEnds: null };
  }
  return { mdIndex: -1, adIndex: -1, md: null, ad: null, adEnds: null };
};

/**
 * Lifetime bar: one segment per mahadasha, widths proportional to the real
 * length of each period. `marker` is `now` as a 0-100 position, or null if outside.
 */
export const buildTimeline = (mahadashas, now) => {
  const days = (a, b) => (b - a) / 86_400_000;

  const spans = mahadashas.map((md) => {
    const start = parseDMY(md.starts);
    const end = parseDMY(md.ends);
    return start && end ? days(start, end) : md.years * 365.25;
  });
  const total = spans.reduce((sum, s) => sum + s, 0);

  let cursor = 0;
  const segments = mahadashas.map((md, index) => {
    const left = (cursor / total) * 100;
    const width = (spans[index] / total) * 100;
    cursor += spans[index];
    return { ...md, left, width, index };
  });

  const first = parseDMY(mahadashas[0]?.starts);
  let marker = null;
  if (first) {
    const offset = days(first, toUtcDay(now));
    if (offset >= 0 && offset <= total) marker = (offset / total) * 100;
  }
  return { segments, marker, total };
};