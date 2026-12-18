import { Op } from "sequelize";
import { YagyaCategory, YagyaService } from "../models/index.js";
import { serializeAdminYagyaCategory } from "../serializers/yagyaService.serializer.js";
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
 * GET /api/admin/yagya-categories
 * Admin listing of all categories (both active and inactive)
 */
export const getAdminYagyaCategories = async (req, res) => {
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
      YagyaCategory.findAll({
        where,
        paranoid: !isTrashView,
        order: isTrashView
          ? [["deleted_at", "DESC"]]
          : [
              ["displayOrder", "ASC"],
              ["name", "ASC"],
            ],
      }),
      countTrashedRecords(YagyaCategory),
    ]);

    const serialized = categories.map(serializeAdminYagyaCategory);

    return res.status(200).json({
      success: true,
      count: serialized.length,
      trashCount,
      data: serialized,
    });
  } catch (error) {
    console.error("Admin get yagya categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Yagya categories",
    });
  }
};

/**
 * GET /api/admin/yagya-categories/:id
 * Admin detail view of a single category by ID
 */
export const getAdminYagyaCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await YagyaCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Yagya category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeAdminYagyaCategory(category),
    });
  } catch (error) {
    console.error("Admin get yagya category by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Yagya category details",
    });
  }
};

/**
 * POST /api/admin/yagya-categories
 * Admin creation of a new Yagya category
 */
export const createAdminYagyaCategory = async (req, res) => {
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

    const slugConflict = await checkSlugUniqueness(YagyaCategory, formattedSlug, null, "Yagya category");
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
      parsedOrder = await getNextCategoryDisplayOrder(YagyaCategory);
    }

    // 4. Create category
    const category = await YagyaCategory.create({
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
      message: "Yagya category created successfully",
      data: serializeAdminYagyaCategory(category),
    });
  } catch (error) {
    console.error("Admin create yagya category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create Yagya category",
    });
  }
};

/**
 * PUT /api/admin/yagya-categories/:id
 * Admin update of an existing category
 */
export const updateAdminYagyaCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await YagyaCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Yagya category not found",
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
        const slugConflict = await checkSlugUniqueness(YagyaCategory, formattedSlug, id, "Yagya category");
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
      message: "Yagya category updated successfully",
      data: serializeAdminYagyaCategory(category),
    });
  } catch (error) {
    console.error("Admin update yagya category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update Yagya category",
    });
  }
};

/**
 * PUT /api/admin/yagya-categories/reorder
 * Transactional bulk update of Yagya category displayOrder (sequential 1..N)
 */
export const reorderAdminYagyaCategories = async (req, res) => {
  try {
    const result = await reorderCategoryRecords({
      CategoryModel: YagyaCategory,
      orderedIds: req.body?.orderedIds,
      serializer: serializeAdminYagyaCategory,
      label: "Yagya category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin reorder yagya categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to reorder Yagya categories",
    });
  }
};

/**
 * DELETE /api/admin/yagya-categories/:id
 * Soft delete (moves to Trash) if no Yagya services depend on this category
 */
export const deleteAdminYagyaCategory = async (req, res) => {
  try {
    const result = await softDeleteCategoryRecord({
      CategoryModel: YagyaCategory,
      ServiceModel: YagyaService,
      id: req.params.id,
      label: "Yagya category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin delete yagya category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete Yagya category",
    });
  }
};

/**
 * POST /api/admin/yagya-categories/:id/restore
 * Restore a soft-deleted Yagya category from Trash
 */
export const restoreAdminYagyaCategory = async (req, res) => {
  try {
    const result = await restoreCategoryRecord({
      CategoryModel: YagyaCategory,
      id: req.params.id,
      label: "Yagya category",
    });
    if (result.status !== 200) {
      return res.status(result.status).json(result.body);
    }
    return res.status(200).json({
      success: true,
      message: `Yagya category '${result.category.name}' restored successfully`,
      data: serializeAdminYagyaCategory(result.category),
    });
  } catch (error) {
    console.error("Admin restore yagya category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to restore Yagya category",
    });
  }
};

/**
 * DELETE /api/admin/yagya-categories/:id/permanent
 * Restricted permanent deletion from Trash
 */
export const permanentDeleteAdminYagyaCategory = async (req, res) => {
  try {
    const result = await permanentDeleteCategoryRecord({
      CategoryModel: YagyaCategory,
      ServiceModel: YagyaService,
      id: req.params.id,
      label: "Yagya category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin permanent delete yagya category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to permanently delete Yagya category",
    });
  }
};
