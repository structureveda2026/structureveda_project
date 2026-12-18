import api from "../../../services/api.js";
import {
  PATH_PURPOSE_CATEGORIES,
  PATH_CATEGORIES_DATA,
} from "../data/pathCatalogueData.js";

// Static WebP image imports (one unique image per Path service)
import sundarkandImg from "../../../assets/images/path/service-sundarkand.webp";
import rudriImg from "../../../assets/images/path/service-rudri.webp";
import gitaImg from "../../../assets/images/path/service-gita.webp";
import durgaImg from "../../../assets/images/path/service-durga.webp";
import ramcharitmanasImg from "../../../assets/images/path/service-ramcharitmanas.webp";
import adityaHridayaImg from "../../../assets/images/path/service-aditya-hridaya.webp";
import vishnuImg from "../../../assets/images/path/service-vishnu.webp";
import lakshmiImg from "../../../assets/images/path/service-lakshmi.webp";
import stepRecitationImg from "../../../assets/images/path/step-recitation.webp";
import whyKashiGhatImg from "../../../assets/images/path/why-kashi-ghat.webp";

/**
 * Slug to fallback image lookup for Path services
 */
const SLUG_IMAGE_MAP = {
  "sundarkand-path": sundarkandImg,
  "durga-saptashati-path": durgaImg,
  "shrimad-bhagavad-gita-recitation": gitaImg,
  "shrimad-bhagavad-gita-path": gitaImg,
  "shiva-mahimna-rudri-path": rudriImg,
  "shri-rudram-rudri-path": rudriImg,
  "shiva-mahimna-stotra-path": rudriImg,
  "vishnu-sahasranama-purusha-suktam-path": vishnuImg,
  "vishnu-sahasranama-path": vishnuImg,
  "ramcharitmanas-navah-parayan": ramcharitmanasImg,
  "ramcharitmanas-akhand-path": ramcharitmanasImg,
  "shri-suktam-kanakadhara-stotra-path": lakshmiImg,
  "aditya-hridaya-stotra-surya-path": adityaHridayaImg,
};

export const PATH_SERVICE_CATEGORY_MAPPINGS = {
  "sundarkand-path": "ramayana-manas-path",
  "ramcharitmanas-navah-parayan": "ramayana-manas-path",
  "ramcharitmanas-akhand-path": "ramayana-manas-path",
  "shiva-mahimna-rudri-path": "shiva-rudri-path",
  "shri-rudram-rudri-path": "shiva-rudri-path",
  "shiva-mahimna-stotra-path": "shiva-rudri-path",
  "durga-saptashati-path": "durga-shakta-path",
  "shrimad-bhagavad-gita-recitation": "bhagavad-gita-scripture",
  "shrimad-bhagavad-gita-path": "bhagavad-gita-scripture",
  "vishnu-sahasranama-purusha-suktam-path": "vishnu-suktam-path",
  "vishnu-sahasranama-path": "vishnu-suktam-path",
  "shri-suktam-kanakadhara-stotra-path": "lakshmi-stotra-path",
  "aditya-hridaya-stotra-surya-path": "surya-solar-path",
};

/**
 * Resolves a reliable fallback image for a Path service
 */
export const getPathFallbackImage = (slug) => {
  return SLUG_IMAGE_MAP[slug] || gitaImg;
};

/**
 * Safely normalizes requiredSkills into an array of trimmed strings
 */
export const normalizeRequiredSkills = (skills) => {
  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof skills === "string" && skills.trim()) {
    return skills.includes(",")
      ? skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [skills.trim()];
  }
  return [];
};

/**
 * Normalizes Path purpose items so both 'name' and 'title' are universally available
 */
export const normalizePathPurpose = (item) => {
  if (!item) return null;
  const name = item.name || item.title || "";
  const title = item.title || item.name || "";
  const id = item.id || item.slug || "";
  const slug = item.slug || item.id || "";
  return {
    ...item,
    id,
    slug,
    name,
    title,
    description: item.description || "",
    iconName: item.iconName || "BookOpen",
  };
};

/**
 * Normalizes a single listing or detail item from GET /api/path-services or GET /api/path-services/:slug
 */
export const mapApiPathServiceToUi = (item) => {
  if (!item) return null;

  const fallbackImg = getPathFallbackImage(item.slug);
  const primaryImage = item.bannerImage || item.image || fallbackImg;

  const startingPrice = Number(item.startingPrice) || 5100;
  const basePrice = Number(item.basePrice) || startingPrice;

  const formattedPrice =
    item.formattedPrice && !item.formattedPrice.includes("?")
      ? item.formattedPrice
      : `₹${startingPrice.toLocaleString("en-IN")}`;

  const availableFormats =
    Array.isArray(item.availableFormats) && item.availableFormats.length > 0
      ? item.availableFormats
      : ["single_session", "same_day"];

  const availableDurations =
    Array.isArray(item.availableDurations) && item.availableDurations.length > 0
      ? item.availableDurations
      : ["3 to 4 Hours"];

  const availableLocations =
    Array.isArray(item.availableLocations) && item.availableLocations.length > 0
      ? item.availableLocations
      : ["kashi", "remote"];

  const isKashiAvailable =
    typeof item.isKashiAvailable === "boolean"
      ? item.isKashiAvailable
      : typeof item.kashiAvailable === "boolean"
        ? item.kashiAvailable
        : true;

  const isRemoteAvailable =
    typeof item.isRemoteAvailable === "boolean"
      ? item.isRemoteAvailable
      : typeof item.remoteAvailable === "boolean"
        ? item.remoteAvailable
        : true;

  const isFeatured =
    typeof item.isFeatured === "boolean"
      ? item.isFeatured
      : Boolean(item.featured);

  const isActive =
    typeof item.isActive === "boolean"
      ? item.isActive
      : typeof item.active === "boolean"
        ? item.active
        : true;

  const gallery =
    Array.isArray(item.gallery) && item.gallery.length > 0
      ? item.gallery
      : Array.isArray(item.galleryImages) && item.galleryImages.length > 0
        ? item.galleryImages
        : [primaryImage, stepRecitationImg, whyKashiGhatImg];

  const samagri = Array.isArray(item.samagri)
    ? item.samagri.map((s) =>
        typeof s === "string" ? { name: s, status: "Included" } : s,
      )
    : [
        { name: "Sacred Pothi / Scripture Granth", status: "Included" },
        { name: "Asana & Peetha Vastra", status: "Included" },
        { name: "Panchamrit & Puja Dravya", status: "Included" },
        { name: "Deepa, Dhoopa & Pushpa Offerings", status: "Included" },
      ];

  const faqs = Array.isArray(item.faqs)
    ? item.faqs
    : Array.isArray(item.faq)
      ? item.faq
      : [];

  return {
    ...item,
    id: item.id || item.slug,
    slug: item.slug,
    name: item.name,
    pathType: item.pathType || "Vedic Path",
    scripture: item.scripture || "Vedic Scripture",
    shortDescription: item.shortDescription || item.description || "",
    description: item.description || item.shortDescription || "",
    purpose:
      item.purposeSummary ||
      item.purpose ||
      "Traditional Vedic scripture recitation with auspicious Sankalpa",
    purposeSummary:
      item.purposeSummary ||
      item.purpose ||
      "Traditional Vedic scripture recitation with auspicious Sankalpa",
    purposeCategory:
      item.purposeCategory ||
      (item.purposeDetails ? item.purposeDetails.slug : "devotional-practice"),
    purposeCategories:
      Array.isArray(item.purposeCategories) && item.purposeCategories.length > 0
        ? item.purposeCategories
        : [item.purposeCategory || "devotional-practice"],
    availableFormats,
    availableDurations,
    availableLocations,
    minimumDays: Number(item.minimumDays) || 1,
    recommendedDays:
      Number(item.recommendedDays) || Number(item.minimumDays) || 1,
    maximumDays: Number(item.maximumDays) || 9,
    minimumPandits: Number(item.minimumPandits) || 1,
    recommendedPandits:
      Number(item.recommendedPandits) || Number(item.minimumPandits) || 2,
    maximumPandits: Number(item.maximumPandits) || 5,
    requiredSkills: normalizeRequiredSkills(item.requiredSkills),
    chapterStructure: item.chapterStructure || "Complete Sacred Text",
    dailyTarget: item.dailyTarget || "Continuous Chanting Session",
    estimatedRecitationHours: item.estimatedRecitationHours || "3 - 4 Hours",
    samagri,
    prasad:
      item.prasad ||
      "Consecrated Kumkum, Raksha Sutra, and sacred recitation token",
    sankalpaFields: item.sankalpaFields || {
      name: true,
      gotra: true,
      familyMembers: true,
      specialSankalpa: true,
    },
    isKashiAvailable,
    kashiAvailable: isKashiAvailable,
    isRemoteAvailable,
    remoteAvailable: isRemoteAvailable,
    startingPrice,
    basePrice,
    formattedPrice,
    isFeatured,
    featured: isFeatured,
    isActive,
    active: isActive,
    categoryId: item.categoryId || (item.category ? item.category.id : null),
    categorySlug:
      item.categorySlug ||
      item.category?.slug ||
      item.categoryDetails?.slug ||
      PATH_SERVICE_CATEGORY_MAPPINGS[item.slug] ||
      null,
    category:
      item.category ||
      (item.categoryDetails
        ? {
            id: item.categoryDetails.id,
            name: item.categoryDetails.name,
            slug: item.categoryDetails.slug,
            iconName: item.categoryDetails.iconName || "BookOpen",
            image: item.categoryDetails.image || null,
          }
        : null),
    categoryDetails: item.categoryDetails || null,
    image: primaryImage,
    bannerImage: primaryImage,
    gallery,
    galleryImages: gallery,
    seo: item.seo || {},
    faq: faqs,
    faqs,
  };
};

/**
 * Detail serializer alias
 */
export const mapApiPathServiceDetailToUi = (item) => {
  return mapApiPathServiceToUi(item);
};

/**
 * Fetches public Path services from GET /api/path-services with query filters
 */
export const getPathServices = async (filterParams = {}) => {
  try {
    const query = {};

    if (filterParams.search && String(filterParams.search).trim()) {
      query.search = String(filterParams.search).trim();
    }

    if (
      filterParams.purpose &&
      filterParams.purpose !== "all" &&
      filterParams.purpose !== "All" &&
      filterParams.purpose !== "All Purposes" &&
      filterParams.purpose !== "All Purpose Categories"
    ) {
      query.purpose = String(filterParams.purpose).trim().toLowerCase();
    }

    if (
      filterParams.category &&
      filterParams.category !== "all" &&
      filterParams.category !== "All" &&
      filterParams.category !== "All Categories"
    ) {
      query.category = String(filterParams.category).trim().toLowerCase();
    }

    if (
      filterParams.format &&
      filterParams.format !== "all" &&
      filterParams.format !== "All"
    ) {
      query.format = String(filterParams.format).trim();
    }

    if (
      filterParams.days &&
      filterParams.days !== "all" &&
      filterParams.days !== "All"
    ) {
      const daysNum = parseInt(String(filterParams.days).trim(), 10);
      if (!isNaN(daysNum) && daysNum > 0) {
        query.days = daysNum;
      }
    }

    const rawMode =
      filterParams.mode !== undefined
        ? filterParams.mode
        : filterParams.location;
    if (rawMode && rawMode !== "all" && rawMode !== "All") {
      const normalizedMode = String(rawMode).trim().toLowerCase();
      if (["kashi", "remote"].includes(normalizedMode)) {
        query.mode = normalizedMode;
      }
    }

    if (
      filterParams.isFeatured === true ||
      filterParams.isFeatured === "true"
    ) {
      query.isFeatured = "true";
    }

    if (filterParams.sortBy) {
      const sortVal = String(filterParams.sortBy).trim().toLowerCase();
      if (sortVal === "price-low" || sortVal === "price-asc") {
        query.sortBy = "price-asc";
      } else if (sortVal === "price-high" || sortVal === "price-desc") {
        query.sortBy = "price-desc";
      } else if (sortVal === "name" || sortVal === "name-asc") {
        query.sortBy = "name-asc";
      } else if (sortVal === "name-desc") {
        query.sortBy = "name-desc";
      } else if (sortVal === "featured") {
        query.sortBy = "featured";
      }
    }

    if (filterParams.page) {
      query.page = parseInt(filterParams.page, 10) || 1;
    }
    if (filterParams.limit) {
      query.limit = parseInt(filterParams.limit, 10) || 50;
    }

    const response = await api.get("/path-services", { params: query });
    const payload = response.data;

    const rawList = Array.isArray(payload.data) ? payload.data : [];
    const normalizedServices = rawList.map(mapApiPathServiceToUi);

    return {
      success: true,
      services: normalizedServices,
      count: payload.count || normalizedServices.length,
      total: payload.total || normalizedServices.length,
      page: payload.currentPage || payload.page || 1,
      limit: payload.limit || 50,
      totalPages: payload.totalPages || 1,
    };
  } catch (error) {
    console.error("Failed to fetch Path services from API:", error);
    throw error;
  }
};

/**
 * Fetches a single public Path service by slug from GET /api/path-services/:slug
 */
export const getPathServiceBySlug = async (slug) => {
  if (!slug) return null;

  try {
    const cleanSlug = String(slug).trim().toLowerCase();
    const response = await api.get(`/path-services/${cleanSlug}`);
    const payload = response.data;

    if (payload && payload.success && payload.data) {
      return mapApiPathServiceDetailToUi(payload.data);
    }
    return null;
  } catch (error) {
    console.error(`Failed to fetch Path service for slug "${slug}":`, error);
    throw error;
  }
};

/**
 * Fetches public Path purpose categories from GET /api/path-services/purposes
 */
export const getPathPurposes = async () => {
  try {
    const response = await api.get("/path-services/purposes");
    const payload = response.data;
    if (
      payload &&
      payload.success &&
      Array.isArray(payload.data) &&
      payload.data.length > 0
    ) {
      return payload.data.map(normalizePathPurpose);
    }
  } catch (error) {
    console.warn(
      "Failed to fetch Path purposes from API, using fallback categories:",
      error?.message || error,
    );
  }

  return PATH_PURPOSE_CATEGORIES.map(normalizePathPurpose);
};

let cachedPathCategories = null;
let pathCategoriesCachedAt = 0;
let pathCategoriesPromise = null;
const PATH_CATEGORIES_CACHE_TTL_MS = 30 * 1000;

/**
 * Fetches public Path categories from GET /api/path-categories with 30s caching & deduplication
 */
export const getPathCategories = async (forceRefresh = false) => {
  const isCacheValid =
    cachedPathCategories &&
    Date.now() - pathCategoriesCachedAt < PATH_CATEGORIES_CACHE_TTL_MS;

  if (!forceRefresh && isCacheValid) {
    return cachedPathCategories;
  }

  if (forceRefresh || !isCacheValid) {
    cachedPathCategories = null;
    pathCategoriesCachedAt = 0;
  }

  if (forceRefresh || !pathCategoriesPromise) {
    pathCategoriesPromise = api
      .get("/path-categories")
      .then((response) => {
        const payload = response.data;
        if (
          payload &&
          payload.success &&
          Array.isArray(payload.data) &&
          payload.data.length > 0
        ) {
          const sorted = [...payload.data].sort(
            (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
          );
          cachedPathCategories = sorted;
          pathCategoriesCachedAt = Date.now();
          pathCategoriesPromise = null;
          return sorted;
        }
        pathCategoriesPromise = null;
        return [];
      })
      .catch((error) => {
        pathCategoriesPromise = null;
        console.warn(
          "Failed to fetch Path categories, using canonical fallback:",
          error?.message || error,
        );
        return PATH_CATEGORIES_DATA;
      });
  }

  return pathCategoriesPromise;
};

/**
 * Fetches single public Path category by slug from GET /api/path-categories/:slug
 */
export const getPathCategoryBySlug = async (slug) => {
  if (!slug) return null;
  const cleanSlug = String(slug).trim().toLowerCase();
  const staticMatch =
    PATH_CATEGORIES_DATA.find((c) => c.slug === cleanSlug) || null;
  try {
    const response = await api.get(`/path-categories/${cleanSlug}`);
    const payload = response.data;
    if (payload && payload.success && payload.data) {
      return payload.data;
    }
    return staticMatch;
  } catch (error) {
    if (staticMatch) {
      return staticMatch;
    }
    if (error.response?.status === 404) {
      return null;
    }
    console.error(`Failed to fetch Path category for slug "${slug}":`, error);
    throw error;
  }
};

const pathCatalogueService = {
  getPathServices,
  getPathServiceBySlug,
  getPathPurposes,
  getPathCategories,
  getPathCategoryBySlug,
  mapApiPathServiceToUi,
  mapApiPathServiceDetailToUi,
  normalizeRequiredSkills,
  normalizePathPurpose,
  getPathFallbackImage,
};

export default pathCatalogueService;
