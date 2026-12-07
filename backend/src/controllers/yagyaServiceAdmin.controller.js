import { Op } from "sequelize";
import sequelize from "../config/database.js";
import { YagyaService, YagyaPurpose, YagyaCategory } from "../models/index.js";
import {
  serializeAdminYagyaServiceListing,
  serializeAdminYagyaServiceDetail,
  normalizeFaqs,
} from "../serializers/yagyaService.serializer.js";
import {
  validateSeoInput,
  normalizeSeo,
  mergeSeo,
} from "../services/seo.service.js";
import {
  checkSlugUniqueness,
  countTrashedRecords,
  softDeleteServiceRecord,
  restoreServiceRecord,
  permanentDeleteServiceRecord,
} from "../services/ritualDelete.service.js";

const VALID_MODES = ["in_person", "remote", "hybrid"];
const VALID_ADMIN_SORTS = [
  "name-asc",
  "name-desc",
  "price-asc",
  "price-desc",
  "created-newest",
  "created-oldest",
];

export const isValidUUID = (str) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(str || ""));
};

export const sanitizeSlug = (str) => {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

/**
 * GET /api/admin/yagya-services
 * Admin listing of all Yagya services (both active and inactive)
 */
export const getAdminYagyaServices = async (req, res) => {
  try {
    const {
      search,
      purpose,
      category,
      isActive,
      isFeatured,
      mode,
      trash,
      sortBy = "created-newest",
      page = "1",
      limit = "20",
    } = req.query;
    const isTrashView = String(trash || "").trim().toLowerCase() === "true";

    const pageNum = parseInt(page, 10);
    if (isNaN(pageNum) || pageNum <= 0 || String(pageNum) !== String(page).trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid page parameter. Must be a positive integer.",
      });
    }

    const limitNum = parseInt(limit, 10);
    if (isNaN(limitNum) || limitNum <= 0 || limitNum > 100 || String(limitNum) !== String(limit).trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid limit parameter. Must be an integer between 1 and 100.",
      });
    }

    const where = {};

    if (isTrashView) {
      where.deletedAt = { [Op.ne]: null };
    } else if (typeof isActive !== "undefined" && isActive !== "") {
      const trimmedActive = String(isActive).trim().toLowerCase();
      if (trimmedActive !== "true" && trimmedActive !== "false") {
        return res.status(400).json({
          success: false,
          message: "Invalid isActive parameter. Must be true or false.",
        });
      }
      where.isActive = trimmedActive === "true";
    }

    if (typeof isFeatured !== "undefined" && isFeatured !== "") {
      const trimmedFeatured = String(isFeatured).trim().toLowerCase();
      if (trimmedFeatured !== "true" && trimmedFeatured !== "false") {
        return res.status(400).json({
          success: false,
          message: "Invalid isFeatured parameter. Must be true or false.",
        });
      }
      where.isFeatured = trimmedFeatured === "true";
    }

    if (typeof mode !== "undefined" && mode !== "") {
      const trimmedMode = String(mode).trim().toLowerCase();
      if (!VALID_MODES.includes(trimmedMode)) {
        return res.status(400).json({
          success: false,
          message: "Invalid mode parameter. Must be one of: in_person, remote, hybrid.",
        });
      }
      where.availableMode = trimmedMode;
    }

    if (search && String(search).trim()) {
      const searchTerm = `%${String(search).trim()}%`;
      where[Op.or] = [
        { name: { [Op.iLike]: searchTerm } },
        { slug: { [Op.iLike]: searchTerm } },
        { deity: { [Op.iLike]: searchTerm } },
        { purposeSummary: { [Op.iLike]: searchTerm } },
      ];
    }

    const purposeInclude = {
      model: YagyaPurpose,
      as: "purposeDetails",
      required: false,
    };

    if (purpose && String(purpose).trim()) {
      const pVal = String(purpose).trim();
      if (isValidUUID(pVal)) {
        purposeInclude.where = { id: pVal };
      } else {
        purposeInclude.where = { slug: pVal.toLowerCase() };
      }
      purposeInclude.required = true;
    }

    const categoryInclude = {
      model: YagyaCategory,
      as: "categoryDetails",
      required: false,
    };

    if (category && String(category).trim()) {
      const cVal = String(category).trim();
      if (isValidUUID(cVal)) {
        categoryInclude.where = { id: cVal };
      } else {
        categoryInclude.where = { slug: cVal.toLowerCase() };
      }
      categoryInclude.required = true;
    }

    let order = [["created_at", "DESC"]];
    switch (sortBy) {
      case "created-oldest":
        order = [["created_at", "ASC"]];
        break;
      case "name-asc":
        order = [["name", "ASC"]];
        break;
      case "name-desc":
        order = [["name", "DESC"]];
        break;
      case "price-asc":
        order = [["startingPrice", "ASC"], ["name", "ASC"]];
        break;
      case "price-desc":
        order = [["startingPrice", "DESC"], ["name", "ASC"]];
        break;
      case "created-newest":
      default:
        order = [["created_at", "DESC"]];
        break;
    }

    const finalOrder = isTrashView && !req.query.sortBy ? [["deleted_at", "DESC"]] : order;
    const offset = (pageNum - 1) * limitNum;
    const [{ count, rows }, trashCount] = await Promise.all([
      YagyaService.findAndCountAll({
        where,
        paranoid: !isTrashView,
        include: [purposeInclude, categoryInclude],
        order: finalOrder,
        limit: limitNum,
        offset,
        distinct: true,
      }),
      countTrashedRecords(YagyaService),
    ]);

    const serializedData = rows.map(serializeAdminYagyaServiceListing);
    const totalPages = Math.ceil(count / limitNum) || 1;

    return res.status(200).json({
      success: true,
      count: serializedData.length,
      total: count,
      trashCount,
      page: pageNum,
      limit: limitNum,
      totalPages,
      data: serializedData,
    });
  } catch (error) {
    console.error("Admin get yagya services error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load yagya services",
    });
  }
};

/**
 * GET /api/admin/yagya-services/:id
 */
export const getAdminYagyaServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Yagya service ID format.",
      });
    }

    const service = await YagyaService.findByPk(id, {
      include: [
        {
          model: YagyaPurpose,
          as: "purposeDetails",
        },
        {
          model: YagyaCategory,
          as: "categoryDetails",
        },
      ],
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Yagya service not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeAdminYagyaServiceDetail(service),
    });
  } catch (error) {
    console.error("Admin get yagya service by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load yagya service details",
    });
  }
};

/**
 * POST /api/admin/yagya-services
 */
export const createAdminYagyaService = async (req, res) => {
  try {
    const {
      name,
      slug,
      eyebrow,
      tagline,
      shortDescription,
      fullDescription,
      deity,
      purposeId,
      categoryId,
      purposeSummary,
      availableDurations,
      durationDisplay,
      dailyRitualHours = 5,
      dailyHoursDisplay = "5 Hours / Day",
      panditRequirement,
      locationType,
      location,
      availableMode = "hybrid",
      isKashiAvailable = true,
      isRemoteAvailable = true,
      startingPrice,
      pricingTiers,
      isFeatured = false,
      isActive = true,
      bannerImage,
      galleryImages,
      samagri,
      prasad,
      dailySchedule,
      whatsIncluded,
      whyPerform,
      significance,
      procedureSteps,
      faqs,
      seo,
    } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Service name is required.",
      });
    }

    if (!deity || !String(deity).trim()) {
      return res.status(400).json({
        success: false,
        message: "Deity name is required.",
      });
    }

    const finalSlug = slug ? sanitizeSlug(slug) : sanitizeSlug(name);
    if (!finalSlug) {
      return res.status(400).json({
        success: false,
        message: "A valid slug could not be generated from the service name.",
      });
    }

    const slugConflict = await checkSlugUniqueness(YagyaService, finalSlug, null, "Yagya service");
    if (slugConflict) {
      return res.status(409).json({
        success: false,
        message: slugConflict,
      });
    }

    // Category Validation
    if (categoryId) {
      if (!isValidUUID(categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid categoryId format. Must be a valid UUID.",
        });
      }
      const category = await YagyaCategory.findByPk(categoryId);
      if (!category) {
        return res.status(400).json({
          success: false,
          message: "Specified categoryId does not exist.",
        });
      }
    }

    // Purpose Validation
    if (purposeId) {
      if (!isValidUUID(purposeId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid purposeId format. Must be a valid UUID.",
        });
      }
      const purpose = await YagyaPurpose.findByPk(purposeId);
      if (!purpose) {
        return res.status(400).json({
          success: false,
          message: "Specified purposeId does not exist.",
        });
      }
    }

    // SEO Validation
    if (typeof seo !== "undefined" && seo !== null) {
      const seoValidation = validateSeoInput(seo);
      if (!seoValidation.valid) {
        return res.status(400).json({
          success: false,
          message: seoValidation.message,
        });
      }
    }

    const newService = await YagyaService.create({
      name: String(name).trim(),
      slug: finalSlug,
      eyebrow: eyebrow ? String(eyebrow).trim() : null,
      tagline: tagline ? String(tagline).trim() : null,
      shortDescription: shortDescription ? String(shortDescription).trim() : null,
      fullDescription: fullDescription ? String(fullDescription).trim() : null,
      deity: String(deity).trim(),
      purposeId: purposeId || null,
      categoryId: categoryId || null,
      purposeSummary: purposeSummary ? String(purposeSummary).trim() : null,
      availableDurations: Array.isArray(availableDurations) ? availableDurations : [3, 5, 7],
      durationDisplay: durationDisplay ? String(durationDisplay).trim() : "3 / 5 / 7 Days",
      dailyRitualHours: parseInt(dailyRitualHours, 10) || 5,
      dailyHoursDisplay: dailyHoursDisplay ? String(dailyHoursDisplay).trim() : "5 Hours / Day",
      panditRequirement: panditRequirement || {},
      locationType: locationType ? String(locationType).trim() : "Kashi Kshetras & Sacred Mandaps",
      location: location ? String(location).trim() : "Kashi (Varanasi)",
      availableMode: VALID_MODES.includes(availableMode) ? availableMode : "hybrid",
      isKashiAvailable: Boolean(isKashiAvailable),
      isRemoteAvailable: Boolean(isRemoteAvailable),
      startingPrice: Number(startingPrice) || 0,
      pricingTiers: Array.isArray(pricingTiers) ? pricingTiers : [],
      isFeatured: Boolean(isFeatured),
      isActive: Boolean(isActive),
      bannerImage: bannerImage || null,
      galleryImages: Array.isArray(galleryImages) ? galleryImages : [],
      samagri: Array.isArray(samagri) ? samagri : [],
      prasad: prasad ? String(prasad).trim() : null,
      dailySchedule: Array.isArray(dailySchedule) ? dailySchedule : [],
      whatsIncluded: Array.isArray(whatsIncluded) ? whatsIncluded : [],
      whyPerform: Array.isArray(whyPerform) ? whyPerform : [],
      significance: Array.isArray(significance) ? significance : [],
      procedureSteps: Array.isArray(procedureSteps) ? procedureSteps : [],
      faqs: normalizeFaqs(faqs),
      seo: normalizeSeo(seo),
    });

    await newService.reload({
      include: [
        { model: YagyaPurpose, as: "purposeDetails" },
        { model: YagyaCategory, as: "categoryDetails" },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Yagya service created successfully.",
      data: serializeAdminYagyaServiceDetail(newService),
    });
  } catch (error) {
    console.error("Admin create yagya service error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create Yagya service",
    });
  }
};

/**
 * PUT /api/admin/yagya-services/:id
 */
export const updateAdminYagyaService = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Yagya service ID format.",
      });
    }

    const service = await YagyaService.findByPk(id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Yagya service not found.",
      });
    }

    const {
      name,
      slug,
      eyebrow,
      tagline,
      shortDescription,
      fullDescription,
      deity,
      purposeId,
      categoryId,
      purposeSummary,
      availableDurations,
      durationDisplay,
      dailyRitualHours,
      dailyHoursDisplay,
      panditRequirement,
      locationType,
      location,
      availableMode,
      isKashiAvailable,
      isRemoteAvailable,
      startingPrice,
      pricingTiers,
      isFeatured,
      isActive,
      bannerImage,
      galleryImages,
      samagri,
      prasad,
      dailySchedule,
      whatsIncluded,
      whyPerform,
      significance,
      procedureSteps,
      faqs,
    } = req.body;

    if (name) service.name = String(name).trim();
    if (slug) {
      const sanitized = sanitizeSlug(slug);
      if (sanitized !== service.slug) {
        const slugConflict = await checkSlugUniqueness(YagyaService, sanitized, id, "Yagya service");
        if (slugConflict) {
          return res.status(409).json({
            success: false,
            message: slugConflict,
          });
        }
        service.slug = sanitized;
      }
    }
    if (typeof eyebrow !== "undefined") service.eyebrow = eyebrow ? String(eyebrow).trim() : null;
    if (typeof tagline !== "undefined") service.tagline = tagline ? String(tagline).trim() : null;
    if (typeof shortDescription !== "undefined") service.shortDescription = shortDescription ? String(shortDescription).trim() : null;
    if (typeof fullDescription !== "undefined") service.fullDescription = fullDescription ? String(fullDescription).trim() : null;
    if (deity) service.deity = String(deity).trim();

    if (typeof purposeId !== "undefined") {
      if (purposeId) {
        if (!isValidUUID(purposeId)) {
          return res.status(400).json({
            success: false,
            message: "Invalid purposeId format. Must be a valid UUID.",
          });
        }
        const purpose = await YagyaPurpose.findByPk(purposeId);
        if (!purpose) {
          return res.status(400).json({
            success: false,
            message: "Specified purposeId does not exist.",
          });
        }
        service.purposeId = purposeId;
      } else {
        service.purposeId = null;
      }
    }

    if (typeof categoryId !== "undefined") {
      if (categoryId) {
        if (!isValidUUID(categoryId)) {
          return res.status(400).json({
            success: false,
            message: "Invalid categoryId format. Must be a valid UUID.",
          });
        }
        const category = await YagyaCategory.findByPk(categoryId);
        if (!category) {
          return res.status(400).json({
            success: false,
            message: "Specified categoryId does not exist.",
          });
        }
        service.categoryId = categoryId;
      } else {
        service.categoryId = null;
      }
    }

    if (typeof purposeSummary !== "undefined") service.purposeSummary = purposeSummary ? String(purposeSummary).trim() : null;
    if (Array.isArray(availableDurations)) service.availableDurations = availableDurations;
    if (typeof durationDisplay !== "undefined") service.durationDisplay = durationDisplay ? String(durationDisplay).trim() : null;
    if (typeof dailyRitualHours !== "undefined") service.dailyRitualHours = parseInt(dailyRitualHours, 10) || 5;
    if (typeof dailyHoursDisplay !== "undefined") service.dailyHoursDisplay = dailyHoursDisplay ? String(dailyHoursDisplay).trim() : null;
    if (typeof panditRequirement !== "undefined") service.panditRequirement = panditRequirement;
    if (typeof locationType !== "undefined") service.locationType = locationType ? String(locationType).trim() : null;
    if (typeof location !== "undefined") service.location = location ? String(location).trim() : null;
    if (availableMode && VALID_MODES.includes(availableMode)) service.availableMode = availableMode;
    if (typeof isKashiAvailable !== "undefined") service.isKashiAvailable = Boolean(isKashiAvailable);
    if (typeof isRemoteAvailable !== "undefined") service.isRemoteAvailable = Boolean(isRemoteAvailable);
    if (typeof startingPrice !== "undefined") service.startingPrice = Number(startingPrice) || 0;
    if (Array.isArray(pricingTiers)) service.pricingTiers = pricingTiers;
    if (typeof isFeatured !== "undefined") service.isFeatured = Boolean(isFeatured);
    if (typeof isActive !== "undefined") service.isActive = Boolean(isActive);
    if (typeof bannerImage !== "undefined") service.bannerImage = bannerImage || null;
    if (Array.isArray(galleryImages)) service.galleryImages = galleryImages;
    if (Array.isArray(samagri)) service.samagri = samagri;
    if (typeof prasad !== "undefined") service.prasad = prasad ? String(prasad).trim() : null;
    if (Array.isArray(dailySchedule)) service.dailySchedule = dailySchedule;
    if (Array.isArray(whatsIncluded)) service.whatsIncluded = whatsIncluded;
    if (Array.isArray(whyPerform)) service.whyPerform = whyPerform;
    if (Array.isArray(significance)) service.significance = significance;
    if (Array.isArray(procedureSteps)) service.procedureSteps = procedureSteps;
    if (Array.isArray(faqs)) service.faqs = normalizeFaqs(faqs);

    // SEO handling with partial update support
    if (typeof req.body.seo !== "undefined") {
      if (req.body.seo !== null) {
        const seoValidation = validateSeoInput(req.body.seo);
        if (!seoValidation.valid) {
          return res.status(400).json({
            success: false,
            message: seoValidation.message,
          });
        }
        service.seo = mergeSeo(service.seo, req.body.seo);
      } else {
        service.seo = {};
      }
    }

    await service.save();

    await service.reload({
      include: [
        { model: YagyaPurpose, as: "purposeDetails" },
        { model: YagyaCategory, as: "categoryDetails" },
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Yagya service updated successfully.",
      data: serializeAdminYagyaServiceDetail(service),
    });
  } catch (error) {
    console.error("Admin update yagya service error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update Yagya service",
    });
  }
};

/**
 * DELETE /api/admin/yagya-services/:id
 * Soft delete by setting deleted_at (preserves isActive state and historical bookings)
 */
export const deleteAdminYagyaService = async (req, res) => {
  try {
    const result = await softDeleteServiceRecord({
      Model: YagyaService,
      id: req.params.id,
      label: "Yagya service",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin delete yagya service error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete Yagya service",
    });
  }
};

/**
 * POST /api/admin/yagya-services/:id/restore
 * Restore a soft-deleted Yagya service from Trash
 */
export const restoreAdminYagyaService = async (req, res) => {
  try {
    const result = await restoreServiceRecord({
      Model: YagyaService,
      CategoryModel: YagyaCategory,
      id: req.params.id,
      label: "Yagya service",
    });
    if (result.status !== 200) {
      return res.status(result.status).json(result.body);
    }

    const reloaded = await YagyaService.findByPk(result.service.id, {
      include: [
        { model: YagyaPurpose, as: "purposeDetails" },
        { model: YagyaCategory, as: "categoryDetails" },
      ],
    });

    return res.status(200).json({
      success: true,
      message: `Yagya service '${result.service.name}' restored successfully`,
      data: serializeAdminYagyaServiceListing(reloaded || result.service),
    });
  } catch (error) {
    console.error("Admin restore yagya service error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to restore Yagya service",
    });
  }
};

/**
 * DELETE /api/admin/yagya-services/:id/permanent
 * Restricted permanent deletion from Trash
 */
export const permanentDeleteAdminYagyaService = async (req, res) => {
  try {
    const result = await permanentDeleteServiceRecord({
      Model: YagyaService,
      bookingServiceType: "YAGYA",
      wishlistItemType: "yagya",
      id: req.params.id,
      label: "Yagya service",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin permanent delete yagya service error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to permanently delete Yagya service",
    });
  }
};
