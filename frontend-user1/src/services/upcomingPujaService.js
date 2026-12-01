import api from "./api.js";
import defaultPujaImg from "../assets/images/puja-kashi.jpg";

/**
 * Timezone-safe ceremony date formatting.
 * Ensures dates like "2026-10-25" never shift to 24th or 26th due to client timezone offsets.
 */
export const formatCeremonyDate = (dateStr, startDateTime) => {
  if (dateStr && typeof dateStr === "string" && /^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return `${d} ${months[m - 1]} ${y}`;
  }
  if (startDateTime) {
    const d = new Date(startDateTime);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
  }
  return dateStr || "Upcoming Ceremony";
};

/**
 * Normalizes an API response item from GET /api/upcoming-pujas into the UI model.
 */
export const mapApiPujaToUiModel = (item) => {
  if (!item) return null;

  const rawPackages = Array.isArray(item.packages) ? item.packages : [];
  const normalizedPackages = rawPackages.map((pkg, idx) => {
    const pkgPrice = pkg.price != null ? Number(pkg.price) : 0;
    const maxDevotees = pkg.maxDevotees != null ? Number(pkg.maxDevotees) : 1;
    const pkgFeatures = Array.isArray(pkg.features)
      ? pkg.features
      : Array.isArray(pkg.includes)
      ? pkg.includes
      : [];
    return {
      ...pkg,
      id: pkg.id || `pkg-${idx + 1}`,
      name: pkg.name || `Participation Tier ${idx + 1}`,
      price: pkgPrice,
      maxDevotees,
      formattedPrice:
        pkg.formattedPrice || `₹${pkgPrice.toLocaleString("en-IN")}`,
      description: pkg.description || "",
      includes: pkgFeatures,
      features: pkgFeatures,
      isDefault: Boolean(pkg.isDefault),
    };
  });

  const minPrice =
    normalizedPackages.length > 0
      ? Math.min(...normalizedPackages.map((p) => Number(p.price) || 0))
      : 0;
  const price = minPrice;
  const formattedPrice =
    normalizedPackages.length > 0
      ? `₹${price.toLocaleString("en-IN")}`
      : "Unavailable";

  const purposeCats = Array.isArray(item.purposeCategories)
    ? item.purposeCategories
    : [];
  const purposeText =
    purposeCats.length > 0
      ? purposeCats.join(" • ")
      : item.category || "Vedic Ceremony";

  const formattedDateStr = formatCeremonyDate(
    item.ceremonyDate,
    item.startDateTime
  );

  const bannerImgUrl = item.bannerImage || null;
  const gallery = Array.isArray(item.galleryImages) ? item.galleryImages : [];
  const carouselImages =
    gallery.length > 0
      ? gallery
      : bannerImgUrl
      ? [bannerImgUrl]
      : [defaultPujaImg];

  const rawBenefits = Array.isArray(item.benefits) ? item.benefits : [];
  const whyPerformMapped = rawBenefits
    .map((b) => {
      if (typeof b === "object" && b !== null) {
        const title = b.title ? String(b.title).trim() : null;
        const description = b.description ? String(b.description).trim() : "";
        if (!title && !description) return null;
        return { title, description, icon: b.icon || null };
      }
      const str = String(b || "").trim();
      if (!str) return null;
      const parts = str.split(/:(.*)/s);
      if (parts.length > 1 && parts[0].trim().length > 0 && parts[0].trim().length < 40) {
        return {
          title: parts[0].trim(),
          description: parts[1].trim(),
          icon: null,
        };
      }
      return {
        title: null,
        description: str,
        icon: null,
      };
    })
    .filter(Boolean);

  const rawProcedure = Array.isArray(item.procedureSteps) ? item.procedureSteps : [];
  const normalizedProcedure = rawProcedure
    .map((s, idx) => {
      const stepNum = String(idx + 1).padStart(2, "0");
      if (typeof s === "object" && s !== null) {
        const title = String(s.title || s.name || "").trim();
        const description = String(s.description || "").trim();
        if (!title && !description) return null;
        return {
          step: String(s.step || stepNum),
          title,
          description,
        };
      }
      const str = String(s || "").trim();
      if (!str) return null;
      const parts = str.split(/:(.*)/s);
      if (parts.length > 1 && parts[0].trim().length > 0 && parts[0].trim().length < 45) {
        return {
          step: stepNum,
          title: parts[0].trim(),
          description: parts[1].trim(),
        };
      }
      return {
        step: stepNum,
        title: str,
        description: "",
      };
    })
    .filter(Boolean);

  const normalizedSignificance = Array.isArray(item.significance)
    ? item.significance.map((s) => String(s || "").trim()).filter(Boolean)
    : [];

  const normalizedWhatsIncluded = Array.isArray(item.whatsIncluded)
    ? item.whatsIncluded.map((s) => String(s || "").trim()).filter(Boolean)
    : [];

  const normalizedFaqs = Array.isArray(item.faqs)
    ? item.faqs.filter((f) => f && f.question && f.answer)
    : [];

  const isBookingOpen = Boolean(
    item.isBookingOpen !== false && item.status !== "Booking Closed"
  );
  const bookingStatus = isBookingOpen ? "Booking Open" : "Booking Closed";

  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    eyebrow: item.eyebrow || item.category || "Vedic Puja",
    tagline: item.tagline || "",
    description: item.shortDescription || item.fullDescription || "",
    shortDescription: item.shortDescription || "",
    fullDescription: item.fullDescription || item.shortDescription || "",

    // Imagery (Cloudinary priority + graceful fallback)
    bannerImage: bannerImgUrl,
    image: bannerImgUrl || defaultPujaImg,
    galleryImages: gallery,
    images: carouselImages,

    // Scheduling
    ceremonyDate: item.ceremonyDate,
    date: item.ceremonyDate,
    startDateTime: item.startDateTime,
    bookingCloseAt: item.bookingCloseAt || null,
    formattedDate: formattedDateStr,

    // Geographic & Deity
    location: item.location || item.temple || "Kashi (Varanasi)",
    city: item.location ? item.location.split(",")[0].trim() : "Varanasi",
    temple: item.temple || item.location || "Varanasi Kshetra",
    deity: item.deity || "Sanatan Devata",

    // Classification
    category: item.category || "Vedic Puja",
    occasion: item.occasion || "",
    purposeCategories: purposeCats,
    purpose: purposeText,
    purposeCategory: purposeCats[0] || "All",

    // Status & Booking
    status: item.status || "Published",
    isBookingOpen,
    bookingStatus,
    bookingOpen: isBookingOpen,

    // Packages & Pricing
    packages: normalizedPackages,
    price,
    startingPrice: price,
    formattedPrice,
    badge: item.occasion ? `Upcoming ${item.occasion}` : "Upcoming Puja",

    // Editorial Content & Vidhi (strictly API-backed, no fabricated defaults)
    whyPerform: whyPerformMapped,
    benefits: whyPerformMapped,
    significance: normalizedSignificance,
    whatsIncluded: normalizedWhatsIncluded,
    procedureSteps: normalizedProcedure,
    faqs: normalizedFaqs,
    eligibility: item.eligibility || null,

    rating: item.rating || null,
    reviewCount: item.reviewCount || null,
    bookingCount: item.bookingCount || null,
    reviews: Array.isArray(item.reviews) ? item.reviews : [],

    isFeatured: Boolean(item.isFeatured),
    featured: Boolean(item.isFeatured),
    remoteAvailable: Boolean(item.remoteAvailable !== false),
  };
};

/**
 * Fetch public upcoming pujas from backend API.
 */
export const getUpcomingPujas = async (params = {}) => {
  const response = await api.get("/upcoming-pujas", { params });
  const rawList = response.data?.data || [];
  return rawList.map(mapApiPujaToUiModel);
};

/**
 * Fetch a single public upcoming puja by its unique slug.
 */
export const getUpcomingPujaBySlug = async (slug) => {
  if (!slug) return null;
  const response = await api.get(`/upcoming-pujas/${encodeURIComponent(slug)}`);
  const rawData = response.data?.data;
  return rawData ? mapApiPujaToUiModel(rawData) : null;
};

/**
 * Book an upcoming puja package with devotee details.
 */
export const bookUpcomingPuja = async (bookingData) => {
  const response = await api.post("/upcoming-pujas/book", bookingData);
  return response.data;
};

export default {
  getUpcomingPujas,
  getUpcomingPujaBySlug,
  bookUpcomingPuja,
  mapApiPujaToUiModel,
  formatCeremonyDate,
};
