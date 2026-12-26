/**
 * Tiny, dependency-free site search.
 * Every word typed must appear somewhere in an entry (title, keywords or description);
 * matches in the title rank highest. Pure functions, easy to test.
 */

const normalise = (text) =>
  String(text ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

export const tokenize = (query) => normalise(query).split(" ").filter(Boolean);

const prepare = (entry) => ({
  entry,
  title: normalise(entry.title),
  keywords: normalise((entry.keywords ?? []).join(" ")),
  body: normalise(`${entry.description ?? ""} ${entry.group ?? ""}`),
});

/** Build once, reuse for every keystroke. */
export const buildSearchIndex = (entries) => entries.map(prepare);

const scoreToken = (token, item) => {
  if (item.title === token) return 100;
  if (item.title.startsWith(token)) return 60;
  if (item.title.split(" ").some((word) => word.startsWith(token))) return 45;
  if (item.title.includes(token)) return 30;
  if (item.keywords.split(" ").some((word) => word.startsWith(token))) return 20;
  if (item.keywords.includes(token)) return 14;
  if (item.body.includes(token)) return 6;
  return 0;
};

/** -> entries sorted best-first; empty array when nothing matches or the query is blank. */
export const searchIndex = (index, query, limit = 60) => {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const results = [];
  for (const item of index) {
    let total = 0;
    let matchedAll = true;
    for (const token of tokens) {
      const score = scoreToken(token, item);
      if (score === 0) {
        matchedAll = false;
        break;
      }
      total += score;
    }
    if (matchedAll) results.push({ entry: item.entry, score: total });
  }

  results.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
  return results.slice(0, limit).map((r) => r.entry);
};