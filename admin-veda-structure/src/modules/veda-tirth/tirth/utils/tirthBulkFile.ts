import type { TirthDestinationInput, TirthStatus } from "../types/tirth.types";

const makeSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);

export const SAMPLE_TIRTH_BULK_JSON: TirthDestinationInput[] = [
  {
    slug: "kashi",
    name: "Kashi (Varanasi)",
    hindiName: "श्री काशी विश्वनाथ धाम",
    tagline: "The Eternal City of Lord Shiva & Moksha",
    description:
      "Perched on the sacred crescent of Maa Ganga, Kashi is the eternal abode of Mahadev.",
    mantra: "ॐ नमः शिवाय",
    mainDeity: "Lord Shiva (Kashi Vishwanath)",
    templeName: "Shri Kashi Vishwanath Jyotirlinga",
    location: "Varanasi, Uttar Pradesh",
    state: "Varanasi, Uttar Pradesh",
    river: "Holy Maa Ganga (Dashashwamedh & Manikarnika Ghat)",
    jyotirlingaInfo: "7th Dwadash Jyotirlinga (Pavitra Kashi Kshetra)",
    archakaTrust: "Sevas conducted by traditional temple Archakas.",
    heroImage: { url: "https://vedatirth.com/hero_kashi_temple.jpg", altText: "Kashi Vishwanath Dham" },
    templesCount: 3000,
    pilgrimCountYearly: "70M+",
    darshanTimings: "3:00 AM – 11:00 PM Daily",
    aartiSchedule: [
      { name: "Mangala Aarti", time: "3:00 AM – 4:00 AM" },
      { name: "Bhog Aarti", time: "11:15 AM – 12:20 PM" },
      { name: "Sandhya Aarti", time: "7:00 PM – 8:15 PM" },
      { name: "Shayan Aarti", time: "10:30 PM – 11:00 PM" },
    ],
    howToReach: {
      air: "Lal Bahadur Shastri Airport (VNS) — 26 km (45 mins)",
      rail: "Varanasi Junction (BSB) — 5 km | Banaras (BSBS) — 6 km",
    },
    prasadHighlights: [
      "Pure Desi Cow Ghee Banarasi Lal Peda (250g)",
      "Dashashwamedh Ghat Brahma Kund Holy Gangajal",
    ],
    pujaHref: "/puja-booking?puja=rudrabhishek-kashi",
    chadhavaHref: "/chadhava?offer=kashi-bilva-gangajal",
    status: "published",
    isActive: true,
    isFeatured: true,
    displayOrder: 1,
  },
];

const splitCsvRow = (line: string): string[] => {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
};

const parsePipeList = (value: string) =>
  value
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

const parseAartiSlots = (value: string) =>
  parsePipeList(value).map((entry) => {
    const [name, ...rest] = entry.split("::");
    return { name: (name || "").trim(), time: rest.join("::").trim() };
  });

export const parseTirthBulkText = (rawText: string): TirthDestinationInput[] => {
  const trimmed = rawText.trim();
  if (!trimmed) throw new Error("Paste JSON or CSV content first.");

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed) as unknown;
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as { items?: unknown[] })?.items)
        ? (parsed as { items: unknown[] }).items
        : null;
    if (!list || list.length === 0) {
      throw new Error("JSON must be a non-empty array of Tirth destinations.");
    }
    return list.map((entry, idx) => {
      const item = entry as Record<string, unknown>;
      const name = String(item.name || "").trim();
      const slug = makeSlug(String(item.slug || name));
      if (!name || !slug) {
        throw new Error(`Row ${idx + 1} requires at least a valid name or slug.`);
      }
      const status = (["draft", "published", "archived"].includes(String(item.status))
        ? item.status
        : "draft") as TirthStatus;
      return {
        ...(item as Partial<TirthDestinationInput>),
        name,
        slug,
        status,
        isActive: typeof item.isActive === "boolean" ? item.isActive : true,
        isFeatured: Boolean(item.isFeatured),
        displayOrder: Number.isInteger(Number(item.displayOrder)) ? Number(item.displayOrder) : idx + 1,
      };
    });
  }

  // CSV parsing
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }
  const headers = splitCsvRow(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line, idx) => {
    const cells = splitCsvRow(line);
    const row: Record<string, string> = {};
    headers.forEach((h, colIdx) => {
      row[h] = cells[colIdx] ?? "";
    });
    const name = (row.name || "").trim();
    const slug = makeSlug(row.slug || name);
    if (!name || !slug) {
      throw new Error(`CSV row ${idx + 2} requires a name or slug.`);
    }
    const status = (["draft", "published", "archived"].includes(row.status)
      ? row.status
      : "draft") as TirthStatus;
    return {
      slug,
      name,
      hindiName: row.hindiName || undefined,
      tagline: row.tagline || undefined,
      description: row.description || undefined,
      mantra: row.mantra || undefined,
      mainDeity: row.mainDeity || undefined,
      templeName: row.templeName || undefined,
      location: row.location || undefined,
      state: row.state || undefined,
      river: row.river || undefined,
      jyotirlingaInfo: row.jyotirlingaInfo || undefined,
      darshanTimings: row.darshanTimings || undefined,
      templesCount: row.templesCount ? Number(row.templesCount) : 0,
      pilgrimCountYearly: row.pilgrimCountYearly || undefined,
      heroImage: row.heroImageUrl ? { url: row.heroImageUrl } : undefined,
      aartiSchedule: row.aartiSchedule ? parseAartiSlots(row.aartiSchedule) : [],
      howToReach:
        row.air || row.rail
          ? { air: row.air || undefined, rail: row.rail || undefined }
          : undefined,
      prasadHighlights: row.prasadHighlights ? parsePipeList(row.prasadHighlights) : [],
      pujaHref: row.pujaHref || undefined,
      chadhavaHref: row.chadhavaHref || undefined,
      status,
      isActive: row.isActive ? row.isActive.toLowerCase() === "true" : true,
      isFeatured: row.isFeatured ? row.isFeatured.toLowerCase() === "true" : false,
      displayOrder: row.displayOrder ? Number(row.displayOrder) : idx + 1,
    };
  });
};
