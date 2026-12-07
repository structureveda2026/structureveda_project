import { Op } from "sequelize";
import { PujaCategory, PujaService } from "../models/index.js";
import { serializeAdminPujaCategory } from "../serializers/pujaService.serializer.js";
import {
  checkSlugUniqueness,
  countTrashedRecords,
  softDeleteCategoryRecord,
  restoreCategoryRecord,
  permanentDeleteCategoryRecord,
} from "../services/ritualDelete.service.js";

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
 * GET /api/admin/puja-categories
 * Admin listing of all categories (both active and inactive)
 */
export const getAdminPujaCategories = async (req, res) => {
  try {
    const { isActive, search, trash } = req.query;
    const isTrashView = String(trash || "").trim().toLowerCase() === "true";

    const where = {};

    if (isTrashView) {
      where.deletedAt = { [Op.ne]: null };
    } else if (typeof isActive !== "undefined" && isActive !== "") {
      const trimmedActive = String(isActive).trim().toLowerCase();
      if (trimmedActive === "true" || trimmedActive === "false") {
        where.isActive = trimmedActive === "true";
      }
    }

    if (search && String(search).trim()) {
      const searchTerm = `%${String(search).trim()}%`;
      where[Op.or] = [
        { name: { [Op.iLike]: searchTerm } },
        { slug: { [Op.iLike]: searchTerm } },
        { description: { [Op.iLike]: searchTerm } },
      ];
    }

    const [categories, trashCount] = await Promise.all([
      PujaCategory.findAll({
        where,
        paranoid: !isTrashView,
        order: isTrashView
          ? [["deleted_at", "DESC"]]
          : [
              ["displayOrder", "ASC"],
              ["name", "ASC"],
            ],
      }),
      countTrashedRecords(PujaCategory),
    ]);

    const serialized = categories.map(serializeAdminPujaCategory);

    return res.status(200).json({
      success: true,
      count: serialized.length,
      trashCount,
      data: serialized,
    });
  } catch (error) {
    console.error("Admin get puja categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Puja categories",
    });
  }
};

/**
 * GET /api/admin/puja-categories/:id
 * Admin detail view of a single category by ID
 */
export const getAdminPujaCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await PujaCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Puja category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeAdminPujaCategory(category),
    });
  } catch (error) {
    console.error("Admin get puja category by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Puja category details",
    });
  }
};

/**
 * POST /api/admin/puja-categories
 * Admin creation of a new Puja category
 */
export const createAdminPujaCategory = async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      image,
      iconName = "Sparkles",
      displayOrder = 0,
      isActive = true,
    } = req.body;

    // 1. Name validation
    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    // 2. Slug sanitization & uniqueness
    const rawSlug = slug || name;
    const formattedSlug = sanitizeSlug(rawSlug);
    if (!formattedSlug) {
      return res.status(400).json({
        success: false,
        message: "A valid non-empty slug is required.",
      });
    }

    const slugConflict = await checkSlugUniqueness(PujaCategory, formattedSlug, null, "Puja category");
    if (slugConflict) {
      return res.status(409).json({
        success: false,
        message: slugConflict,
      });
    }

    // 3. Display order validation
    let parsedOrder = 0;
    if (typeof displayOrder !== "undefined" && displayOrder !== null && displayOrder !== "") {
      parsedOrder = parseInt(displayOrder, 10);
      if (isNaN(parsedOrder)) {
        return res.status(400).json({
          success: false,
          message: "displayOrder must be an integer.",
        });
      }
    }

    // 4. Create category
    const category = await PujaCategory.create({
      name: String(name).trim(),
      slug: formattedSlug,
      description: description ? String(description).trim() : null,
      image: image ? String(image).trim() : null,
      iconName: iconName ? String(iconName).trim() : "Sparkles",
      displayOrder: parsedOrder,
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: "Puja category created successfully",
      data: serializeAdminPujaCategory(category),
    });
  } catch (error) {
    console.error("Admin create puja category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create Puja category",
    });
  }
};

/**
 * PUT /api/admin/puja-categories/:id
 * Admin update of an existing category
 */
export const updateAdminPujaCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await PujaCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Puja category not found",
      });
    }

    const {
      name,
      slug,
      description,
      image,
      iconName,
      displayOrder,
      isActive,
    } = req.body;

    const updateFields = {};

    if (typeof name !== "undefined") {
      if (!name || !String(name).trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty.",
        });
      }
      updateFields.name = String(name).trim();
    }

    if (typeof slug !== "undefined") {
      const formattedSlug = sanitizeSlug(slug);
      if (!formattedSlug) {
        return res.status(400).json({
          success: false,
          message: "A valid non-empty slug is required.",
        });
      }

      if (formattedSlug !== category.slug) {
        const slugConflict = await checkSlugUniqueness(PujaCategory, formattedSlug, id, "Puja category");
        if (slugConflict) {
          return res.status(409).json({
            success: false,
            message: slugConflict,
          });
        }
        updateFields.slug = formattedSlug;
      }
    }

    if (typeof description !== "undefined") {
      updateFields.description = description ? String(description).trim() : null;
    }

    if (typeof image !== "undefined") {
      updateFields.image = image ? String(image).trim() : null;
    }

    if (typeof iconName !== "undefined") {
      updateFields.iconName = iconName ? String(iconName).trim() : "Sparkles";
    }

    if (typeof displayOrder !== "undefined") {
      const parsedOrder = parseInt(displayOrder, 10);
      if (isNaN(parsedOrder)) {
        return res.status(400).json({
          success: false,
          message: "displayOrder must be an integer.",
        });
      }
      updateFields.displayOrder = parsedOrder;
    }

    if (typeof isActive !== "undefined") {
      updateFields.isActive = Boolean(isActive);
    }

    await category.update(updateFields);

    return res.status(200).json({
      success: true,
      message: "Puja category updated successfully",
      data: serializeAdminPujaCategory(category),
    });
  } catch (error) {
    console.error("Admin update puja category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update Puja category",
    });
  }
};

/**
 * DELETE /api/admin/puja-categories/:id
 * Soft delete (moves to Trash) if no Puja services depend on this category
 */
export const deleteAdminPujaCategory = async (req, res) => {
  try {
    const result = await softDeleteCategoryRecord({
      CategoryModel: PujaCategory,
      ServiceModel: PujaService,
      id: req.params.id,
      label: "Puja category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin delete puja category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete Puja category",
    });
  }
};

/**
 * POST /api/admin/puja-categories/:id/restore
 * Restore a soft-deleted Puja category from Trash
 */
export const restoreAdminPujaCategory = async (req, res) => {
  try {
    const result = await restoreCategoryRecord({
      CategoryModel: PujaCategory,
      id: req.params.id,
      label: "Puja category",
    });
    if (result.status !== 200) {
      return res.status(result.status).json(result.body);
    }
    return res.status(200).json({
      success: true,
      message: `Puja category '${result.category.name}' restored successfully`,
      data: serializeAdminPujaCategory(result.category),
    });
  } catch (error) {
    console.error("Admin restore puja category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to restore Puja category",
    });
  }
};

/**
 * DELETE /api/admin/puja-categories/:id/permanent
 * Restricted permanent deletion from Trash
 */
export const permanentDeleteAdminPujaCategory = async (req, res) => {
  try {
    const result = await permanentDeleteCategoryRecord({
      CategoryModel: PujaCategory,
      ServiceModel: PujaService,
      id: req.params.id,
      label: "Puja category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin permanent delete puja category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to permanently delete Puja category",
    });
  }
};
