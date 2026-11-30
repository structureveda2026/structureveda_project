import { HeroBanner } from "../models/index.js";
import { HERO_BANNER_SECTION_KEYS } from "../models/heroBannerModel.js";
import {
  normalizeSectionKey,
  isValidSectionKey,
  validateImagePath,
  validateCTALink,
  validateOverlayTheme,
  validateOverlayIntensity,
  validateImageFocalPosition,
  validateBooleanField,
  validateOptionalText,
  serializeHeroBanner,
} from "../serializers/heroBanner.serializer.js";

/**
 * Validates and extracts HeroBanner payload fields for create/update.
 * Returns { error } on validation failure or { payload } on success.
 */
const parseHeroBannerPayload = (body = {}) => {
  const checks = [
    ["desktopImage", validateImagePath(body.desktopImage, "desktopImage")],
    ["mobileImage", validateImagePath(body.mobileImage, "mobileImage")],
    ["showTextContent", validateBooleanField(body.showTextContent, "showTextContent")],
    ["heading", validateOptionalText(body.heading, "heading", 255)],
    ["subheading", validateOptionalText(body.subheading, "subheading", 255)],
    ["description", validateOptionalText(body.description, "description")],
    ["overlayTheme", validateOverlayTheme(body.overlayTheme)],
    ["overlayIntensity", validateOverlayIntensity(body.overlayIntensity)],
    ["imageFocalPosition", validateImageFocalPosition(body.imageFocalPosition)],
    ["showPrimaryCTA", validateBooleanField(body.showPrimaryCTA, "showPrimaryCTA")],
    ["primaryCTAText", validateOptionalText(body.primaryCTAText, "primaryCTAText", 120)],
    ["primaryCTALink", validateCTALink(body.primaryCTALink, "primaryCTALink")],
    ["showSecondaryCTA", validateBooleanField(body.showSecondaryCTA, "showSecondaryCTA")],
    ["secondaryCTAText", validateOptionalText(body.secondaryCTAText, "secondaryCTAText", 120)],
    ["secondaryCTALink", validateCTALink(body.secondaryCTALink, "secondaryCTALink")],
    ["isActive", validateBooleanField(body.isActive, "isActive")],
  ];

  const payload = {};
  for (const [key, result] of checks) {
    if (result.error) {
      return { error: result.error };
    }
    if (result.provided) {
      payload[key] = result.value;
    }
  }

  return { payload };
};

/**
 * GET /api/admin/hero-banners
 * Admin listing of all hero banner configurations.
 */
export const getAdminHeroBanners = async (req, res) => {
  try {
    const { isActive } = req.query;
    const where = {};

    if (typeof isActive !== "undefined" && isActive !== "") {
      const trimmed = String(isActive).trim().toLowerCase();
      if (trimmed === "true" || trimmed === "false") {
        where.isActive = trimmed === "true";
      }
    }

    const banners = await HeroBanner.findAll({
      where,
      order: [["sectionKey", "ASC"]],
    });

    const serialized = banners.map(serializeHeroBanner);

    return res.status(200).json({
      success: true,
      count: serialized.length,
      data: serialized,
    });
  } catch (error) {
    console.error("Admin get hero banners error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve hero banners",
    });
  }
};

/**
 * GET /api/admin/hero-banners/:sectionKey
 * Admin retrieval of a single hero banner by sectionKey.
 */
export const getAdminHeroBannerBySection = async (req, res) => {
  try {
    const sectionKey = normalizeSectionKey(req.params.sectionKey);

    if (!isValidSectionKey(sectionKey)) {
      return res.status(400).json({
        success: false,
        message: `Invalid sectionKey. Supported sections: ${HERO_BANNER_SECTION_KEYS.join(", ")}`,
      });
    }

    const banner = await HeroBanner.findOne({ where: { sectionKey } });
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: `Hero banner not found for section '${sectionKey}'`,
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeHeroBanner(banner),
    });
  } catch (error) {
    console.error("Admin get hero banner by section error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve hero banner details",
    });
  }
};

/**
 * POST /api/admin/hero-banners
 * Admin creation of a hero banner configuration for a sectionKey.
 */
export const createAdminHeroBanner = async (req, res) => {
  try {
    const sectionKey = normalizeSectionKey(req.body?.sectionKey);

    if (!isValidSectionKey(sectionKey)) {
      return res.status(400).json({
        success: false,
        message: `Invalid sectionKey. Supported sections: ${HERO_BANNER_SECTION_KEYS.join(", ")}`,
      });
    }

    const existing = await HeroBanner.findOne({ where: { sectionKey } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Hero banner configuration already exists for section '${sectionKey}'`,
      });
    }

    const { error, payload } = parseHeroBannerPayload(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    const created = await HeroBanner.create({
      sectionKey,
      ...payload,
    });

    return res.status(201).json({
      success: true,
      message: `Hero banner created for section '${sectionKey}'`,
      data: serializeHeroBanner(created),
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Hero banner configuration already exists for this section",
      });
    }
    console.error("Admin create hero banner error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create hero banner configuration",
    });
  }
};

/**
 * PUT /api/admin/hero-banners/:sectionKey
 * Admin update of a hero banner configuration by sectionKey.
 */
export const updateAdminHeroBanner = async (req, res) => {
  try {
    const sectionKey = normalizeSectionKey(req.params.sectionKey);

    if (!isValidSectionKey(sectionKey)) {
      return res.status(400).json({
        success: false,
        message: `Invalid sectionKey. Supported sections: ${HERO_BANNER_SECTION_KEYS.join(", ")}`,
      });
    }

    const banner = await HeroBanner.findOne({ where: { sectionKey } });
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: `Hero banner not found for section '${sectionKey}'`,
      });
    }

    const { error, payload } = parseHeroBannerPayload(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    await banner.update(payload);

    return res.status(200).json({
      success: true,
      message: `Hero banner updated for section '${sectionKey}'`,
      data: serializeHeroBanner(banner),
    });
  } catch (error) {
    console.error("Admin update hero banner error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update hero banner configuration",
    });
  }
};

/**
 * PATCH /api/admin/hero-banners/:sectionKey/status
 * Admin toggle or explicit update of isActive status for a sectionKey.
 */
export const updateAdminHeroBannerStatus = async (req, res) => {
  try {
    const sectionKey = normalizeSectionKey(req.params.sectionKey);

    if (!isValidSectionKey(sectionKey)) {
      return res.status(400).json({
        success: false,
        message: `Invalid sectionKey. Supported sections: ${HERO_BANNER_SECTION_KEYS.join(", ")}`,
      });
    }

    const banner = await HeroBanner.findOne({ where: { sectionKey } });
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: `Hero banner not found for section '${sectionKey}'`,
      });
    }

    let nextStatus;
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, "isActive")) {
      if (typeof req.body.isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean",
        });
      }
      nextStatus = req.body.isActive;
    } else {
      nextStatus = !banner.isActive;
    }

    await banner.update({ isActive: nextStatus });

    return res.status(200).json({
      success: true,
      message: `Hero banner for '${sectionKey}' is now ${nextStatus ? "active" : "inactive"}`,
      data: serializeHeroBanner(banner),
    });
  } catch (error) {
    console.error("Admin update hero banner status error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update hero banner status",
    });
  }
};
