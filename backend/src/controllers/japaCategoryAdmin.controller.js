import { Op } from "sequelize";
import { JapaCategory, JapaService } from "../models/index.js";
import { serializeAdminJapaCategory } from "../serializers/japaService.serializer.js";
import {
  checkSlugUniqueness,
  countTrashedRecords,
  softDeleteCategoryRecord,
  restoreCategoryRecord,
  permanentDeleteCategoryRecord,
} from "../services/ritualDelete.service.js";
import {
  getNextCategoryDisplayOrder,
  reorderCategoryRecords,
} from "../services/ritualCategoryReorder.service.js";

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
 * GET /api/admin/japa-categories
 * Admin listing of all categories (both active and inactive)
 */
export const getAdminJapaCategories = async (req, res) => {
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
      JapaCategory.findAll({
        where,
        paranoid: !isTrashView,
        order: isTrashView
          ? [["deleted_at", "DESC"]]
          : [
              ["displayOrder", "ASC"],
              ["name", "ASC"],
            ],
      }),
      countTrashedRecords(JapaCategory),
    ]);

    const serialized = categories.map(serializeAdminJapaCategory);

    return res.status(200).json({
      success: true,
      count: serialized.length,
      trashCount,
      data: serialized,
    });
  } catch (error) {
    console.error("Admin get japa categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Japa categories",
    });
  }
};

/**
 * GET /api/admin/japa-categories/:id
 * Admin detail view of a single category by ID
 */
export const getAdminJapaCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await JapaCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Japa category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeAdminJapaCategory(category),
    });
  } catch (error) {
    console.error("Admin get japa category by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Japa category details",
    });
  }
};

/**
 * POST /api/admin/japa-categories
 * Admin creation of a new Japa category
 */
export const createAdminJapaCategory = async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      image,
      iconName = "Sparkles",
      displayOrder,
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

    const slugConflict = await checkSlugUniqueness(JapaCategory, formattedSlug, null, "Japa category");
    if (slugConflict) {
      return res.status(409).json({
        success: false,
        message: slugConflict,
      });
    }

    // 3. Display order: auto-append (MAX + 1) when omitted so new categories do not displace #1
    let parsedOrder;
    if (typeof displayOrder !== "undefined" && displayOrder !== null && displayOrder !== "") {
      parsedOrder = parseInt(displayOrder, 10);
      if (isNaN(parsedOrder)) {
        return res.status(400).json({
          success: false,
          message: "displayOrder must be an integer.",
        });
      }
    } else {
      parsedOrder = await getNextCategoryDisplayOrder(JapaCategory);
    }

    // 4. Create category
    const category = await JapaCategory.create({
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
      message: "Japa category created successfully",
      data: serializeAdminJapaCategory(category),
    });
  } catch (error) {
    console.error("Admin create japa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create Japa category",
    });
  }
};

/**
 * PUT /api/admin/japa-categories/:id
 * Admin update of an existing category
 */
export const updateAdminJapaCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await JapaCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Japa category not found",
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
        const slugConflict = await checkSlugUniqueness(JapaCategory, formattedSlug, id, "Japa category");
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
      message: "Japa category updated successfully",
      data: serializeAdminJapaCategory(category),
    });
  } catch (error) {
    console.error("Admin update japa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update Japa category",
    });
  }
};

/**
 * PUT /api/admin/japa-categories/reorder
 * Transactional bulk update of Japa category displayOrder (sequential 1..N)
 */
export const reorderAdminJapaCategories = async (req, res) => {
  try {
    const result = await reorderCategoryRecords({
      CategoryModel: JapaCategory,
      orderedIds: req.body?.orderedIds,
      serializer: serializeAdminJapaCategory,
      label: "Japa category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin reorder japa categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to reorder Japa categories",
    });
  }
};

/**
 * DELETE /api/admin/japa-categories/:id
 * Soft delete (moves to Trash) if no Japa services depend on this category
 */
export const deleteAdminJapaCategory = async (req, res) => {
  try {
    const result = await softDeleteCategoryRecord({
      CategoryModel: JapaCategory,
      ServiceModel: JapaService,
      id: req.params.id,
      label: "Japa category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin delete japa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete Japa category",
    });
  }
};

/**
 * POST /api/admin/japa-categories/:id/restore
 * Restore a soft-deleted Japa category from Trash
 */
export const restoreAdminJapaCategory = async (req, res) => {
  try {
    const result = await restoreCategoryRecord({
      CategoryModel: JapaCategory,
      id: req.params.id,
      label: "Japa category",
    });
    if (result.status !== 200) {
      return res.status(result.status).json(result.body);
    }
    return res.status(200).json({
      success: true,
      message: `Japa category '${result.category.name}' restored successfully`,
      data: serializeAdminJapaCategory(result.category),
    });
  } catch (error) {
    console.error("Admin restore japa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to restore Japa category",
    });
  }
};

/**
 * DELETE /api/admin/japa-categories/:id/permanent
 * Restricted permanent deletion from Trash
 */
export const permanentDeleteAdminJapaCategory = async (req, res) => {
  try {
    const result = await permanentDeleteCategoryRecord({
      CategoryModel: JapaCategory,
      ServiceModel: JapaService,
      id: req.params.id,
      label: "Japa category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin permanent delete japa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to permanently delete Japa category",
    });
  }
};
