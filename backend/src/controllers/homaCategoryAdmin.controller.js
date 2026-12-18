import { Op } from "sequelize";
import { HomaCategory, HomaService } from "../models/index.js";
import { serializeAdminHomaCategory } from "../serializers/homaService.serializer.js";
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
 * GET /api/admin/homa-categories
 * Admin listing of all categories (both active and inactive)
 */
export const getAdminHomaCategories = async (req, res) => {
  try {
    const { isActive, status, search, trash } = req.query;
    const isTrashView = String(trash || "").trim().toLowerCase() === "true";

    const where = {};

    if (isTrashView) {
      where.deletedAt = { [Op.ne]: null };
    } else {
      const activeParam = typeof isActive !== "undefined" && isActive !== "" ? isActive : status;
      if (typeof activeParam !== "undefined" && activeParam !== "") {
        const trimmedActive = String(activeParam).trim().toLowerCase();
        if (trimmedActive === "true" || trimmedActive === "active") {
          where.isActive = true;
        } else if (trimmedActive === "false" || trimmedActive === "inactive") {
          where.isActive = false;
        }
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
      HomaCategory.findAll({
        where,
        paranoid: !isTrashView,
        order: isTrashView
          ? [["deleted_at", "DESC"]]
          : [
              ["displayOrder", "ASC"],
              ["name", "ASC"],
            ],
      }),
      countTrashedRecords(HomaCategory),
    ]);

    const serialized = categories.map(serializeAdminHomaCategory);

    return res.status(200).json({
      success: true,
      count: serialized.length,
      trashCount,
      data: serialized,
    });
  } catch (error) {
    console.error("Admin get homa categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Homa categories",
    });
  }
};

/**
 * GET /api/admin/homa-categories/:id
 * Admin detail view of a single category by ID
 */
export const getAdminHomaCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await HomaCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Homa category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeAdminHomaCategory(category),
    });
  } catch (error) {
    console.error("Admin get homa category by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Homa category details",
    });
  }
};

/**
 * POST /api/admin/homa-categories
 * Admin creation of a new Homa category
 */
export const createAdminHomaCategory = async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      image,
      iconName = "Flame",
      displayOrder,
      isActive = true,
    } = req.body;

    // 1. Name validation & uniqueness
    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const trimmedName = String(name).trim();
    const existingName = await HomaCategory.findOne({
      where: { name: { [Op.iLike]: trimmedName } },
      paranoid: false,
    });
    if (existingName) {
      return res.status(409).json({
        success: false,
        message: existingName.deletedAt
          ? "A category with this name exists in Trash. Restore it or choose a different name."
          : "A category with this name already exists.",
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

    const slugConflict = await checkSlugUniqueness(HomaCategory, formattedSlug, null, "Homa category");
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
      parsedOrder = await getNextCategoryDisplayOrder(HomaCategory);
    }

    // 4. Create category
    const category = await HomaCategory.create({
      name: trimmedName,
      slug: formattedSlug,
      description: description ? String(description).trim() : null,
      image: image ? String(image).trim() : null,
      iconName: iconName ? String(iconName).trim() : "Flame",
      displayOrder: parsedOrder,
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: "Homa category created successfully",
      data: serializeAdminHomaCategory(category),
    });
  } catch (error) {
    console.error("Admin create homa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create Homa category",
    });
  }
};

/**
 * PUT /api/admin/homa-categories/:id
 * Admin update of an existing category
 */
export const updateAdminHomaCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await HomaCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Homa category not found",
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
      const trimmedName = String(name).trim();
      if (trimmedName.toLowerCase() !== category.name.toLowerCase()) {
        const existingName = await HomaCategory.findOne({
          where: {
            name: { [Op.iLike]: trimmedName },
            id: { [Op.ne]: id },
          },
          paranoid: false,
        });
        if (existingName) {
          return res.status(409).json({
            success: false,
            message: existingName.deletedAt
              ? "A category with this name exists in Trash. Restore it or choose a different name."
              : "A category with this name already exists.",
          });
        }
      }
      updateFields.name = trimmedName;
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
        const slugConflict = await checkSlugUniqueness(HomaCategory, formattedSlug, id, "Homa category");
        if (slugConflict) {
          return res.status(409).json({
            success: false,
            message: slugConflict,
          });
        }
      }
      updateFields.slug = formattedSlug;
    }

    if (typeof description !== "undefined") {
      updateFields.description = description ? String(description).trim() : null;
    }

    if (typeof image !== "undefined") {
      updateFields.image = image ? String(image).trim() : null;
    }

    if (typeof iconName !== "undefined") {
      updateFields.iconName = iconName ? String(iconName).trim() : "Flame";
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
      message: "Homa category updated successfully",
      data: serializeAdminHomaCategory(category),
    });
  } catch (error) {
    console.error("Admin update homa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update Homa category",
    });
  }
};

/**
 * PUT /api/admin/homa-categories/reorder
 * Transactional bulk update of Homa category displayOrder (sequential 1..N)
 */
export const reorderAdminHomaCategories = async (req, res) => {
  try {
    const result = await reorderCategoryRecords({
      CategoryModel: HomaCategory,
      orderedIds: req.body?.orderedIds,
      serializer: serializeAdminHomaCategory,
      label: "Homa category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin reorder homa categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to reorder Homa categories",
    });
  }
};

/**
 * DELETE /api/admin/homa-categories/:id
 * Soft delete a Homa category (moves to Trash) if no Homa services reference it
 */
export const deleteAdminHomaCategory = async (req, res) => {
  try {
    const result = await softDeleteCategoryRecord({
      CategoryModel: HomaCategory,
      ServiceModel: HomaService,
      id: req.params.id,
      label: "Homa category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin delete homa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete Homa category",
    });
  }
};

/**
 * POST /api/admin/homa-categories/:id/restore
 * Restore a soft-deleted Homa category from Trash
 */
export const restoreAdminHomaCategory = async (req, res) => {
  try {
    const result = await restoreCategoryRecord({
      CategoryModel: HomaCategory,
      id: req.params.id,
      label: "Homa category",
    });
    if (result.status !== 200) {
      return res.status(result.status).json(result.body);
    }
    return res.status(200).json({
      success: true,
      message: `Homa category '${result.category.name}' restored successfully`,
      data: serializeAdminHomaCategory(result.category),
    });
  } catch (error) {
    console.error("Admin restore homa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to restore Homa category",
    });
  }
};

/**
 * DELETE /api/admin/homa-categories/:id/permanent
 * Restricted permanent deletion from Trash
 */
export const permanentDeleteAdminHomaCategory = async (req, res) => {
  try {
    const result = await permanentDeleteCategoryRecord({
      CategoryModel: HomaCategory,
      ServiceModel: HomaService,
      id: req.params.id,
      label: "Homa category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin permanent delete homa category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to permanently delete Homa category",
    });
  }
};

export default {
  getAdminHomaCategories,
  getAdminHomaCategoryById,
  createAdminHomaCategory,
  updateAdminHomaCategory,
  reorderAdminHomaCategories,
  deleteAdminHomaCategory,
  restoreAdminHomaCategory,
  permanentDeleteAdminHomaCategory,
};
