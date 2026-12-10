import type { PrasadProduct, PrasadProductInput } from "../types/prasad.types";
import { toPrasadInput } from "../services/prasadAdmin.service";

export const BULK_CSV_COLUMNS = [
  "id",
  "name",
  "hindiName",
  "slug",
  "shortDescription",
  "fullDescription",
  "price",
  "originalPrice",
  "status",
  "isActive",
  "stock",
  "category",
  "destination",
  "templeName",
  "hindiTempleName",
  "deity",
  "mainImageUrl",
  "mainImageAltText",
  "galleryImages",
  "packageWeight",
  "shelfLifeDays",
  "inclusions",
  "spiritualSignificance",
  "sourcingDetails",
  "badge",
  "displayOrder",
  "isFeatured",
  "seoTitle",
  "seoDescription",
  "pageMetadata",
] as const;

const parseCsv = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (inQuotes && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (character === "," && !inQuotes) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !inQuotes) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }
  if (inQuotes) throw new Error("CSV contains an unclosed quoted field.");
  row.push(cell);
  if (row.some((value) => value.length > 0)) rows.push(row);
  return rows;
};

const parseJsonCell = (value: string, field: string): unknown => {
  if (!value.trim()) return undefined;
  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`${field} must contain valid JSON in the CSV cell.`);
  }
};

const parseNumberCell = (value: string, field: string): number | undefined => {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`${field} must be a number.`);
  return parsed;
};

const parseBooleanCell = (value: string, field: string): boolean | undefined => {
  if (!value.trim()) return undefined;
  if (value.toLowerCase() === "true") return true;
  if (value.toLowerCase() === "false") return false;
  throw new Error(`${field} must be true or false.`);
};

export const parsePrasadCsv = (text: string): PrasadProductInput[] => {
  const rows = parseCsv(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2) throw new Error("CSV needs a header row and at least one product row.");
  const headers = rows[0].map((header) => header.trim());
  if (headers.some((header) => !BULK_CSV_COLUMNS.includes(header as (typeof BULK_CSV_COLUMNS)[number]))) {
    throw new Error("CSV contains an unknown column. Download the latest template and try again.");
  }
  if (new Set(headers).size !== headers.length) throw new Error("CSV has duplicate column names.");

  const headerIndex = new Map(headers.map((header, index) => [header, index]));
  const cell = (row: string[], field: string) => {
    const index = headerIndex.get(field);
    return typeof index === "number" ? (row[index] || "").trim() : "";
  };

  return rows.slice(1).map((row, rowIndex) => {
    if (row.length !== headers.length) {
      throw new Error(`CSV row ${rowIndex + 2} has ${row.length} cells; expected ${headers.length}.`);
    }
    const item: Record<string, unknown> = {};
    for (const field of [
      "id", "name", "hindiName", "slug", "shortDescription", "fullDescription", "status",
      "category", "destination", "templeName", "hindiTempleName", "deity", "packageWeight",
      "spiritualSignificance", "sourcingDetails", "badge", "seoTitle", "seoDescription",
    ]) {
      const value = cell(row, field);
      if (value) item[field] = value;
    }
    const price = parseNumberCell(cell(row, "price"), "price");
    const originalPrice = parseNumberCell(cell(row, "originalPrice"), "originalPrice");
    const stock = parseNumberCell(cell(row, "stock"), "stock");
    const shelfLifeDays = parseNumberCell(cell(row, "shelfLifeDays"), "shelfLifeDays");
    const displayOrder = parseNumberCell(cell(row, "displayOrder"), "displayOrder");
    const isActive = parseBooleanCell(cell(row, "isActive"), "isActive");
    const isFeatured = parseBooleanCell(cell(row, "isFeatured"), "isFeatured");
    if (typeof price !== "undefined") item.price = price;
    if (typeof originalPrice !== "undefined") item.originalPrice = originalPrice;
    if (typeof stock !== "undefined") item.stock = stock;
    if (typeof shelfLifeDays !== "undefined") item.shelfLifeDays = shelfLifeDays;
    if (typeof displayOrder !== "undefined") item.displayOrder = displayOrder;
    if (typeof isActive !== "undefined") item.isActive = isActive;
    if (typeof isFeatured !== "undefined") item.isFeatured = isFeatured;

    const mainImageUrl = cell(row, "mainImageUrl");
    const mainImageAltText = cell(row, "mainImageAltText");
    if (mainImageUrl || mainImageAltText) {
      item.mainImage = mainImageUrl.toLowerCase() === "null"
        ? null
        : { url: mainImageUrl, altText: mainImageAltText };
    }
    for (const field of ["galleryImages", "inclusions", "pageMetadata"]) {
      const value = parseJsonCell(cell(row, field), field);
      if (typeof value !== "undefined") {
        const apiField = field === "galleryImages" ? "galleryImages" : field;
        item[apiField] = value;
      }
    }
    return item as PrasadProductInput;
  });
};

export const productsToPrasadCsv = (products: PrasadProduct[]): string => {
  const escapeCell = (value: unknown) => {
    const text = value === null || typeof value === "undefined"
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };
  const rows = [BULK_CSV_COLUMNS.join(",")];
  for (const product of products) {
    const input = toPrasadInput(product);
    const row: Record<string, unknown> = { ...input };
    row.mainImageUrl = input.mainImage?.url || "";
    row.mainImageAltText = input.mainImage?.altText || "";
    rows.push(BULK_CSV_COLUMNS.map((column) => escapeCell(row[column])).join(","));
  }
  return rows.join("\r\n");
};

export const parsePrasadJson = (text: string): PrasadProductInput[] => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }
  const items = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && "items" in parsed
      ? (parsed as { items: unknown }).items
      : undefined;
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    throw new Error("JSON must contain between 1 and 100 products in an array or an items property.");
  }
  return items as PrasadProductInput[];
};
