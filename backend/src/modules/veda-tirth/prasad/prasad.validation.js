const PRODUCT_FIELDS = new Set([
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
  "mainImage",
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
]);

const STRING_LIMITS = {
  name: 200,
  hindiName: 200,
  slug: 180,
  shortDescription: 5000,
  fullDescription: 20000,
  category: 120,
  destination: 120,
  templeName: 200,
  hindiTempleName: 200,
  deity: 160,
  packageWeight: 100,
  spiritualSignificance: 10000,
  sourcingDetails: 10000,
  badge: 80,
  seoTitle: 255,
  seoDescription: 2000,
};

const OPTIONAL_NULLABLE = new Set([
  "hindiName",
  "shortDescription",
  "fullDescription",
  "originalPrice",
  "category",
  "destination",
  "templeName",
  "hindiTempleName",
  "deity",
  "mainImage",
  "packageWeight",
  "shelfLifeDays",
  "spiritualSignificance",
  "sourcingDetails",
  "badge",
  "seoTitle",
  "seoDescription",
]);

export class PrasadValidationError extends Error {
  constructor(errors) {
    super("Prasad product validation failed.");
    this.name = "PrasadValidationError";
    this.errors = errors;
  }
}

export const makeSlug = (value) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);

const validateImage = (image, field, errors) => {
  if (image === null) return null;
  if (!image || typeof image !== "object" || Array.isArray(image)) {
    errors.push({ field, message: "Must be an image object with url and altText." });
    return undefined;
  }

  const url = typeof image.url === "string" ? image.url.trim() : "";
  let safeUrl = /^\/uploads\/[A-Za-z0-9._/-]+$/.test(url) && !url.includes("..");
  if (/^https?:\/\//i.test(url)) {
    try {
      const parsed = new URL(url);
      safeUrl = ["http:", "https:"].includes(parsed.protocol) && Boolean(parsed.hostname);
    } catch {
      safeUrl = false;
    }
  }
  if (!safeUrl) errors.push({ field: `${field}.url`, message: "Must be an http(s) URL or a /uploads/ path." });
  if (url.length > 2000) {
    errors.push({ field: `${field}.url`, message: "Must be 2000 characters or fewer." });
  }
  if (
    typeof image.altText !== "string" ||
    !image.altText.trim() ||
    image.altText.trim().length > 500
  ) {
    errors.push({ field: `${field}.altText`, message: "Required; maximum 500 characters." });
  }

  const normalized = {
    url,
    altText: typeof image.altText === "string" ? image.altText.trim() : "",
  };
  if (typeof image.publicId === "string" && image.publicId.trim()) {
    normalized.publicId = image.publicId.trim().slice(0, 500);
  }
  return normalized;
};

const validateInclusions = (value, errors) => {
  if (!Array.isArray(value)) {
    errors.push({ field: "inclusions", message: "Must be an array of inclusion objects." });
    return undefined;
  }
  if (value.length > 50) {
    errors.push({ field: "inclusions", message: "Cannot contain more than 50 items." });
    return undefined;
  }
  return value.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push({ field: `inclusions.${index}`, message: "Must be an object with title and desc." });
      return item;
    }
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const desc = typeof item.desc === "string" ? item.desc.trim() : "";
    if (!title || title.length > 200) {
      errors.push({ field: `inclusions.${index}.title`, message: "Required; maximum 200 characters." });
    }
    if (desc.length > 2000) {
      errors.push({ field: `inclusions.${index}.desc`, message: "Maximum 2000 characters." });
    }
    return {
      title,
      desc,
      ...(typeof item.icon === "string" && item.icon.trim()
        ? { icon: item.icon.trim().slice(0, 80) }
        : {}),
    };
  });
};

const validateGallery = (value, errors) => {
  if (!Array.isArray(value)) {
    errors.push({ field: "galleryImages", message: "Must be an array of image objects." });
    return undefined;
  }
  if (value.length > 20) {
    errors.push({ field: "galleryImages", message: "Cannot contain more than 20 images." });
    return undefined;
  }
  return value.map((image, index) => {
    if (image === null) {
      errors.push({ field: `galleryImages.${index}`, message: "Gallery image cannot be null." });
      return image;
    }
    return validateImage(image, `galleryImages.${index}`, errors);
  });
};

const validateMetadata = (value, errors) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push({ field: "pageMetadata", message: "Must be a JSON object." });
    return undefined;
  }
  try {
    if (Buffer.byteLength(JSON.stringify(value), "utf8") > 16000) {
      errors.push({ field: "pageMetadata", message: "Must be 16 KB or smaller." });
      return undefined;
    }
  } catch {
    errors.push({ field: "pageMetadata", message: "Must be valid JSON data." });
    return undefined;
  }
  return value;
};

export const validateProductPayload = (
  input,
  { partial = false, enforcePublish = !partial } = {},
) => {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new PrasadValidationError([{ field: "body", message: "Must be a JSON object." }]);
  }

  const payload = {};
  for (const key of Object.keys(input)) {
    if (!PRODUCT_FIELDS.has(key)) {
      errors.push({ field: key, message: "Unknown field." });
    }
  }

  const source = { ...input };
  if (!partial && !Object.hasOwn(source, "slug") && source.name) {
    source.slug = makeSlug(source.name);
  }
  if (Object.hasOwn(source, "slug") && (!source.slug || !String(source.slug).trim()) && source.name) {
    source.slug = makeSlug(source.name);
  }

  for (const [field, maxLength] of Object.entries(STRING_LIMITS)) {
    if (!Object.hasOwn(source, field)) continue;
    const value = source[field];
    if (value === null && OPTIONAL_NULLABLE.has(field)) {
      payload[field] = null;
      continue;
    }
    if (typeof value !== "string") {
      errors.push({ field, message: "Must be text." });
      continue;
    }
    const trimmed = value.trim();
    if (trimmed.length > maxLength) {
      errors.push({ field, message: `Must be ${maxLength} characters or fewer.` });
    }
    if (field === "name" && !trimmed) {
      errors.push({ field, message: "Product name cannot be empty." });
    }
    if (field === "slug" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmed)) {
      errors.push({ field, message: "Use lowercase letters, numbers, and single hyphens only." });
    }
    payload[field] = trimmed;
  }

  for (const field of ["price", "originalPrice"]) {
    if (!Object.hasOwn(source, field)) continue;
    const value = source[field];
    if (value === null && field === "originalPrice") {
      payload[field] = null;
      continue;
    }
    const number = Number(value);
    if (
      !Number.isFinite(number) ||
      number < 0 ||
      number > 99999999.99 ||
      Math.abs(number * 100 - Math.round(number * 100)) > 1e-8
    ) {
      errors.push({ field, message: "Must be a non-negative amount with at most two decimal places." });
    } else {
      payload[field] = number.toFixed(2);
    }
  }

  for (const field of ["stock", "displayOrder", "shelfLifeDays"]) {
    if (!Object.hasOwn(source, field)) continue;
    const value = source[field];
    if (value === null && field === "shelfLifeDays") {
      payload[field] = null;
      continue;
    }
    const maximum = field === "shelfLifeDays" ? 36500 : 2147483647;
    if (
      value === null ||
      value === "" ||
      !Number.isInteger(Number(value)) ||
      Number(value) < 0 ||
      Number(value) > maximum
    ) {
      errors.push({ field, message: "Must be a non-negative integer." });
    } else {
      payload[field] = Number(value);
    }
  }

  for (const field of ["isActive", "isFeatured"]) {
    if (!Object.hasOwn(source, field)) continue;
    if (typeof source[field] !== "boolean") {
      errors.push({ field, message: "Must be true or false." });
    } else {
      payload[field] = source[field];
    }
  }

  if (Object.hasOwn(source, "status")) {
    if (!["draft", "published"].includes(source.status)) {
      errors.push({ field: "status", message: "Must be draft or published; use archive actions to remove a product." });
    } else {
      payload.status = source.status;
    }
  }

  if (Object.hasOwn(source, "mainImage")) {
    const image = validateImage(source.mainImage, "mainImage", errors);
    if (image !== undefined) payload.mainImage = image;
  }
  if (Object.hasOwn(source, "galleryImages")) {
    const gallery = validateGallery(source.galleryImages, errors);
    if (gallery !== undefined) payload.galleryImages = gallery;
  }
  if (Object.hasOwn(source, "inclusions")) {
    const inclusions = validateInclusions(source.inclusions, errors);
    if (inclusions !== undefined) payload.inclusions = inclusions;
  }
  if (Object.hasOwn(source, "pageMetadata")) {
    const metadata = validateMetadata(source.pageMetadata, errors);
    if (metadata !== undefined) payload.pageMetadata = metadata;
  }

  if (Object.hasOwn(payload, "price") && Object.hasOwn(payload, "originalPrice") &&
      payload.originalPrice !== null && Number(payload.originalPrice) <= Number(payload.price)) {
    errors.push({ field: "originalPrice", message: "Must be greater than the current price." });
  }
  if (Object.hasOwn(payload, "shelfLifeDays") && payload.shelfLifeDays === 0) {
    errors.push({ field: "shelfLifeDays", message: "Must be greater than zero." });
  }

  if (!partial) {
    if (!payload.name) errors.push({ field: "name", message: "Product name is required." });
    if (!payload.slug) errors.push({ field: "slug", message: "A slug is required; enter an English name or set the slug manually." });
  }

  if (payload.status === "published" && enforcePublish) {
    const required = {
      name: payload.name ?? source.name,
      slug: payload.slug ?? source.slug,
      shortDescription: payload.shortDescription ?? source.shortDescription,
      fullDescription: payload.fullDescription ?? source.fullDescription,
      price: payload.price ?? source.price,
      stock: payload.stock ?? source.stock,
      category: payload.category ?? source.category,
      destination: payload.destination ?? source.destination,
      templeName: payload.templeName ?? source.templeName,
      deity: payload.deity ?? source.deity,
      mainImage: payload.mainImage ?? source.mainImage,
    };
    for (const [field, value] of Object.entries(required)) {
      if (value === undefined || value === null || value === "") {
        errors.push({ field, message: "Required before publishing." });
      }
    }
    if (required.mainImage && !required.mainImage.url) {
      errors.push({ field: "mainImage", message: "A main image is required before publishing." });
    }
  }

  if (errors.length) throw new PrasadValidationError(errors);
  return payload;
};

export const validatePublishableProduct = (product) => {
  const editable = {};
  for (const field of PRODUCT_FIELDS) {
    if (Object.hasOwn(product, field)) editable[field] = product[field];
  }
  return validateProductPayload(
    { ...editable, status: "published" },
    { partial: true, enforcePublish: true },
  );
};
