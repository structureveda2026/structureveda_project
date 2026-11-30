import api from "./api.js";

export const HERO_BANNER_SECTION_KEYS = [
  "puja",
  "yagya",
  "japa",
  "path",
  "homa",
  "kashi",
  "special-puja",
];

// Session-level cache & in-flight deduplication to avoid duplicate API calls
const bannerCache = new Map();
const inFlightRequests = new Map();

const getApiOrigin = () => {
  const base =
    api.defaults?.baseURL ||
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
    "http://localhost:5000/api";
  return String(base).replace(/\/api\/?$/i, "").replace(/\/+$/, "");
};

/**
 * Resolves uploaded backend media paths (/uploads/...) or absolute URLs.
 */
export const resolveHeroMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads/")) {
    return `${getApiOrigin()}${trimmed}`;
  }

  return trimmed;
};

/**
 * Fetches the active hero banner configuration for a sectionKey.
 * Returns null if unconfigured (404), inactive, or if the request fails,
 * allowing callers to fall back seamlessly to static hero content.
 */
export const fetchHeroBannerBySection = async (sectionKey) => {
  if (!sectionKey) return null;
  const key = String(sectionKey).trim().toLowerCase();

  if (bannerCache.has(key)) {
    return bannerCache.get(key);
  }

  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const requestPromise = api
    .get(`/hero-banners/${encodeURIComponent(key)}`)
    .then((res) => {
      const data = res?.data?.success ? res.data.data : null;
      const activeData = data && data.isActive !== false ? data : null;
      bannerCache.set(key, activeData);
      return activeData;
    })
    .catch(() => {
      // Fall back to static hero content on 404 or network failure without throwing
      return null;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, requestPromise);
  return requestPromise;
};

export const clearHeroBannerCache = (sectionKey) => {
  if (sectionKey) {
    bannerCache.delete(String(sectionKey).trim().toLowerCase());
  } else {
    bannerCache.clear();
  }
};

/**
 * Builds inline directional overlay style for dynamic hero configurations.
 * Returns null for "none" or 0 intensity.
 */
export const buildDynamicOverlayStyle = (overlayTheme, overlayIntensity) => {
  if (!overlayTheme || overlayTheme === "none") return null;
  const clamped = Math.max(0, Math.min(100, Number(overlayIntensity) || 0));
  if (clamped === 0) return null;

  const alpha = clamped / 100;
  const midAlpha = (alpha * 0.78).toFixed(2);
  const tailAlpha = (alpha * 0.22).toFixed(2);

  if (overlayTheme === "dark") {
    return {
      background: `linear-gradient(90deg, rgba(23,14,6,${alpha}) 0%, rgba(23,14,6,${midAlpha}) 52%, rgba(23,14,6,${tailAlpha}) 82%, transparent 100%)`,
    };
  }

  return {
    background: `linear-gradient(90deg, rgba(255,250,240,${alpha}) 0%, rgba(255,250,240,${midAlpha}) 52%, rgba(255,250,240,${tailAlpha}) 82%, transparent 100%)`,
  };
};

export default {
  HERO_BANNER_SECTION_KEYS,
  resolveHeroMediaUrl,
  fetchHeroBannerBySection,
  clearHeroBannerCache,
  buildDynamicOverlayStyle,
};
