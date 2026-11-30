import { HeroBanner } from "../models/index.js";
import { HERO_BANNER_SECTION_KEYS } from "../models/heroBannerModel.js";
import {
  normalizeSectionKey,
  isValidSectionKey,
  serializeHeroBanner,
} from "../serializers/heroBanner.serializer.js";

/**
 * GET /api/hero-banners/:sectionKey
 * Public retrieval of the active hero banner configuration for a section.
 */
export const getPublicHeroBannerBySection = async (req, res) => {
  try {
    const sectionKey = normalizeSectionKey(req.params.sectionKey);

    if (!isValidSectionKey(sectionKey)) {
      return res.status(400).json({
        success: false,
        message: `Invalid sectionKey. Supported sections: ${HERO_BANNER_SECTION_KEYS.join(", ")}`,
      });
    }

    const banner = await HeroBanner.findOne({
      where: {
        sectionKey,
        isActive: true,
      },
    });

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: `Active hero banner not found for section '${sectionKey}'`,
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeHeroBanner(banner),
    });
  } catch (error) {
    console.error("Public get hero banner error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load hero banner configuration",
    });
  }
};
