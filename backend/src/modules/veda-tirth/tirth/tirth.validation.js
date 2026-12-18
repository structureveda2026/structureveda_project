export class TirthValidationError extends Error {
  constructor(errors, message = "Tirth destination validation failed.") {
    super(message);
    this.name = "TirthValidationError";
    this.errors = errors;
    this.statusCode = 400;
  }
}

export const ALLOWED_STATUSES = ["draft", "published", "archived"];

const isPlainObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const trimmed = (value) => (typeof value === "string" ? value.trim() : "");

export const makeSlug = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);

const normalizeOptionalString = (value, field, maxLength, errors) => {
  if (typeof value === "undefined") return undefined;
  if (value === null) return null;
  if (typeof value !== "string") {
    errors.push({ field, message: `${field} must be text.` });
    return undefined;
  }
  const clean = value.trim();
  if (!clean) return null;
  if (clean.length > maxLength) {
    errors.push({ field, message: `${field} must be at most ${maxLength} characters.` });
    return undefined;
  }
  return clean;
};

const normalizeNonNegativeInt = (value, field, errors) => {
  if (typeof value === "undefined") return undefined;
  if (value === null || value === "") return 0;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    errors.push({ field, message: `${field} must be a non-negative integer.` });
    return undefined;
  }
  return parsed;
};

const normalizeBoolean = (value, field, errors) => {
  if (typeof value === "undefined") return undefined;
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  errors.push({ field, message: `${field} must be a boolean.` });
  return undefined;
};

const normalizeImageObject = (value, field, errors) => {
  if (typeof value === "undefined") return undefined;
  if (value === null || value === "") return null;
  if (typeof value === "string") {
    const clean = value.trim();
    return clean ? { url: clean } : null;
  }
  if (!isPlainObject(value) || typeof value.url !== "string" || !value.url.trim()) {
    errors.push({ field, message: `${field} must include a valid image url.` });
    return undefined;
  }
  const clean = { url: value.url.trim() };
  if (typeof value.publicId === "string" && value.publicId.trim()) {
    clean.publicId = value.publicId.trim();
  }
  if (typeof value.altText === "string" && value.altText.trim()) {
    clean.altText = value.altText.trim().slice(0, 200);
  }
  return clean;
};

const normalizeGallery = (value, errors) => {
  if (typeof value === "undefined") return undefined;
  if (value === null) return [];
  if (!Array.isArray(value)) {
    errors.push({ field: "galleryImages", message: "galleryImages must be an array." });
    return undefined;
  }
  const normalized = [];
  for (let i = 0; i < value.length; i += 1) {
    const item = normalizeImageObject(value[i], `galleryImages[${i}]`, errors);
    if (item) normalized.push(item);
  }
  return normalized;
};

const normalizeAartiSchedule = (value, errors) => {
  if (typeof value === "undefined") return undefined;
  if (value === null) return [];
  if (!Array.isArray(value)) {
    errors.push({ field: "aartiSchedule", message: "aartiSchedule must be an array." });
    return undefined;
  }
  const result = [];
  for (let i = 0; i < value.length; i += 1) {
    const item = value[i];
    if (typeof item === "string") {
      const text = item.trim();
      if (text) result.push({ name: text, time: "" });
      continue;
    }
    if (!isPlainObject(item) || !trimmed(item.name)) {
      errors.push({ field: `aartiSchedule[${i}]`, message: "Each Aarti entry requires a name." });
      continue;
    }
    result.push({
      name: trimmed(item.name).slice(0, 120),
      time: trimmed(item.time || "").slice(0, 120),
    });
  }
  return result;
};

const normalizeHowToReach = (value, errors) => {
  if (typeof value === "undefined") return undefined;
  if (value === null) return {};
  if (!isPlainObject(value)) {
    errors.push({ field: "howToReach", message: "howToReach must be an object." });
    return undefined;
  }
  const result = {};
  for (const key of ["air", "rail", "road"]) {
    if (typeof value[key] === "string" && value[key].trim()) {
      result[key] = value[key].trim().slice(0, 300);
    }
  }
  return result;
};

const normalizeStringList = (value, field, errors) => {
  if (typeof value === "undefined") return undefined;
  if (value === null) return [];
  if (!Array.isArray(value)) {
    errors.push({ field, message: `${field} must be an array of strings.` });
    return undefined;
  }
  const result = [];
  for (const item of value) {
    if (typeof item === "string" && item.trim()) {
      result.push(item.trim().slice(0, 300));
    }
  }
  return result;
};

export const validateTirthPayload = (payload, { isUpdate = false } = {}) => {
  if (!isPlainObject(payload)) {
    throw new TirthValidationError([{ field: "body", message: "Request body must be a JSON object." }]);
  }

  const errors = [];
  const data = {};

  if (!isUpdate || typeof payload.name !== "undefined") {
    const name = trimmed(payload.name);
    if (!name) {
      errors.push({ field: "name", message: "Tirth name is required." });
    } else if (name.length > 200) {
      errors.push({ field: "name", message: "Tirth name must be at most 200 characters." });
    } else {
      data.name = name;
    }
  }

  if (!isUpdate || typeof payload.slug !== "undefined") {
    const rawSlug = typeof payload.slug !== "undefined" ? payload.slug : data.name;
    const slug = makeSlug(rawSlug);
    if (!slug) {
      errors.push({ field: "slug", message: "A valid URL slug is required." });
    } else {
      data.slug = slug;
    }
  }

  const optionalStrings = [
    ["hindiName", 200],
    ["tagline", 300],
    ["description", 8000],
    ["mantra", 200],
    ["mainDeity", 200],
    ["templeName", 220],
    ["location", 220],
    ["state", 160],
    ["river", 220],
    ["jyotirlingaInfo", 240],
    ["archakaTrust", 2000],
    ["colorTheme", 180],
    ["iconName", 80],
    ["pilgrimCountYearly", 80],
    ["darshanTimings", 200],
    ["pujaHref", 255],
    ["chadhavaHref", 255],
    ["seoTitle", 255],
    ["seoDescription", 1000],
  ];

  for (const [field, maxLen] of optionalStrings) {
    const val = normalizeOptionalString(payload[field], field, maxLen, errors);
    if (typeof val !== "undefined") data[field] = val;
  }

  const templesCount = normalizeNonNegativeInt(payload.templesCount, "templesCount", errors);
  if (typeof templesCount !== "undefined") data.templesCount = templesCount;

  const displayOrder = normalizeNonNegativeInt(payload.displayOrder, "displayOrder", errors);
  if (typeof displayOrder !== "undefined") data.displayOrder = displayOrder;

  const isActive = normalizeBoolean(payload.isActive, "isActive", errors);
  if (typeof isActive !== "undefined") data.isActive = isActive;

  const isFeatured = normalizeBoolean(payload.isFeatured, "isFeatured", errors);
  if (typeof isFeatured !== "undefined") data.isFeatured = isFeatured;

  if (typeof payload.status !== "undefined") {
    if (!ALLOWED_STATUSES.includes(payload.status)) {
      errors.push({ field: "status", message: "status must be draft, published, or archived." });
    } else {
      data.status = payload.status;
      if (payload.status === "archived") {
        data.archivedAt = new Date();
      } else {
        data.archivedAt = null;
      }
    }
  }

  const heroImage = normalizeImageObject(payload.heroImage, "heroImage", errors);
  if (typeof heroImage !== "undefined") data.heroImage = heroImage;

  const galleryImages = normalizeGallery(payload.galleryImages, errors);
  if (typeof galleryImages !== "undefined") data.galleryImages = galleryImages;

  const aartiSchedule = normalizeAartiSchedule(payload.aartiSchedule, errors);
  if (typeof aartiSchedule !== "undefined") data.aartiSchedule = aartiSchedule;

  const howToReach = normalizeHowToReach(payload.howToReach, errors);
  if (typeof howToReach !== "undefined") data.howToReach = howToReach;

  const prasadHighlights = normalizeStringList(payload.prasadHighlights, "prasadHighlights", errors);
  if (typeof prasadHighlights !== "undefined") data.prasadHighlights = prasadHighlights;

  if (typeof payload.pageMetadata !== "undefined") {
    if (payload.pageMetadata === null) {
      data.pageMetadata = {};
    } else if (!isPlainObject(payload.pageMetadata)) {
      errors.push({ field: "pageMetadata", message: "pageMetadata must be an object." });
    } else {
      data.pageMetadata = payload.pageMetadata;
    }
  }

  if (errors.length > 0) {
    throw new TirthValidationError(errors);
  }

  return data;
};

export const validatePublishableTirth = (record) => {
  const errors = [];
  if (!trimmed(record.name)) {
    errors.push({ field: "name", message: "Tirth name is required before publishing." });
  }
  if (!trimmed(record.slug)) {
    errors.push({ field: "slug", message: "Slug is required before publishing." });
  }
  if (!record.heroImage?.url) {
    errors.push({ field: "heroImage", message: "Hero image is required before publishing." });
  }
  if (errors.length > 0) {
    throw new TirthValidationError(errors, "Tirth destination is not ready to publish.");
  }
};
