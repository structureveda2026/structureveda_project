import {
  HERO_BANNER_SECTION_KEYS,
  HERO_BANNER_OVERLAY_THEMES,
  HERO_BANNER_FOCAL_POSITIONS,
} from "../models/heroBannerModel.js";

export const normalizeSectionKey = (value) => {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase();
};

export const isValidSectionKey = (value) => {
  return HERO_BANNER_SECTION_KEYS.includes(normalizeSectionKey(value));
};

export const validateImagePath = (value, fieldName) => {
  if (value === undefined) return { provided: false };
  if (value === null) return { provided: true, value: null };
  if (typeof value !== "string") {
    return {
      error: `${fieldName} must be a string URL or relative path`,
    };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { provided: true, value: null };
  }

  if (trimmed.length > 1000) {
    return {
      error: `${fieldName} must not exceed 1000 characters`,
    };
  }

  // Reject dangerous protocols
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return {
      error: `${fieldName} contains an unsupported protocol`,
    };
  }

  // Allow relative paths starting with "/" (e.g. /uploads/...) or http/https URLs
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//")) {
      return {
        error: `${fieldName} must be a valid relative path or http(s) URL`,
      };
    }
    return { provided: true, value: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        error: `${fieldName} must use http://, https://, or a relative / path`,
      };
    }
    return { provided: true, value: trimmed };
  } catch {
    return {
      error: `${fieldName} must be a valid URL or relative path starting with '/'`,
    };
  }
};

export const validateCTALink = (value, fieldName) => {
  if (value === undefined) return { provided: false };
  if (value === null) return { provided: true, value: null };
  if (typeof value !== "string") {
    return {
      error: `${fieldName} must be a string route, anchor, or URL`,
    };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { provided: true, value: null };
  }

  if (trimmed.length > 500) {
    return {
      error: `${fieldName} must not exceed 500 characters`,
    };
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return {
      error: `${fieldName} contains an unsupported protocol`,
    };
  }

  // Allow relative routes ("/..."), hash anchors ("#..."), or http(s) URLs
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { provided: true, value: trimmed };
  }
  if (trimmed.startsWith("#") && trimmed.length > 1) {
    return { provided: true, value: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        error: `${fieldName} must use http://, https://, '/', or '#'`,
      };
    }
    return { provided: true, value: trimmed };
  } catch {
    return {
      error: `${fieldName} must be a valid relative route ('/...'), anchor ('#...'), or http(s) URL`,
    };
  }
};

export const validateOverlayTheme = (value) => {
  if (value === undefined) return { provided: false };
  if (typeof value !== "string") {
    return {
      error: `overlayTheme must be one of: ${HERO_BANNER_OVERLAY_THEMES.join(", ")}`,
    };
  }
  const normalized = value.trim().toLowerCase();
  if (!HERO_BANNER_OVERLAY_THEMES.includes(normalized)) {
    return {
      error: `overlayTheme must be one of: ${HERO_BANNER_OVERLAY_THEMES.join(", ")}`,
    };
  }
  return { provided: true, value: normalized };
};

export const validateOverlayIntensity = (value) => {
  if (value === undefined) return { provided: false };
  if (value === null || value === "" || typeof value === "boolean") {
    return { error: "overlayIntensity must be an integer between 0 and 100" };
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0 || num > 100) {
    return { error: "overlayIntensity must be an integer between 0 and 100" };
  }
  return { provided: true, value: num };
};

export const validateImageFocalPosition = (value) => {
  if (value === undefined) return { provided: false };
  if (typeof value !== "string") {
    return {
      error: `imageFocalPosition must be one of: ${HERO_BANNER_FOCAL_POSITIONS.join(", ")}`,
    };
  }
  const normalized = value.trim().toLowerCase();
  if (!HERO_BANNER_FOCAL_POSITIONS.includes(normalized)) {
    return {
      error: `imageFocalPosition must be one of: ${HERO_BANNER_FOCAL_POSITIONS.join(", ")}`,
    };
  }
  return { provided: true, value: normalized };
};

export const validateBooleanField = (value, fieldName) => {
  if (value === undefined) return { provided: false };
  if (typeof value !== "boolean") {
    return { error: `${fieldName} must be a boolean` };
  }
  return { provided: true, value };
};

export const validateOptionalText = (value, fieldName, maxLength) => {
  if (value === undefined) return { provided: false };
  if (value === null) return { provided: true, value: null };
  if (typeof value !== "string") {
    return { error: `${fieldName} must be a string` };
  }
  const trimmed = value.trim();
  if (!trimmed) return { provided: true, value: null };
  if (maxLength && trimmed.length > maxLength) {
    return { error: `${fieldName} must not exceed ${maxLength} characters` };
  }
  return { provided: true, value: trimmed };
};

export const serializeHeroBanner = (banner) => {
  if (!banner) return null;
  const raw = typeof banner.toJSON === "function" ? banner.toJSON() : banner;
  return {
    id: raw.id,
    sectionKey: raw.sectionKey,
    desktopImage: raw.desktopImage ?? null,
    mobileImage: raw.mobileImage ?? null,
    showTextContent: Boolean(raw.showTextContent),
    heading: raw.heading ?? null,
    subheading: raw.subheading ?? null,
    description: raw.description ?? null,
    overlayTheme: raw.overlayTheme || "light",
    overlayIntensity:
      typeof raw.overlayIntensity === "number" ? raw.overlayIntensity : 85,
    imageFocalPosition: raw.imageFocalPosition || "center",
    showPrimaryCTA: Boolean(raw.showPrimaryCTA),
    primaryCTAText: raw.primaryCTAText ?? null,
    primaryCTALink: raw.primaryCTALink ?? null,
    showSecondaryCTA: Boolean(raw.showSecondaryCTA),
    secondaryCTAText: raw.secondaryCTAText ?? null,
    secondaryCTALink: raw.secondaryCTALink ?? null,
    isActive: Boolean(raw.isActive),
    createdAt: raw.created_at || raw.createdAt || null,
    updatedAt: raw.updated_at || raw.updatedAt || null,
  };
};
