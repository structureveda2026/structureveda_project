import { Op } from "sequelize";
import { PathCategory, PathService } from "../models/index.js";
import { serializeAdminPathCategory } from "../serializers/pathService.serializer.js";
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
 * GET /api/admin/path-categories
 * Admin listing of all categories (both active and inactive)
 */
export const getAdminPathCategories = async (req, res) => {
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
      PathCategory.findAll({
        where,
        paranoid: !isTrashView,
        order: isTrashView
          ? [["deleted_at", "DESC"]]
          : [
              ["displayOrder", "ASC"],
              ["name", "ASC"],
            ],
      }),
      countTrashedRecords(PathCategory),
    ]);

    const serialized = categories.map(serializeAdminPathCategory);

    return res.status(200).json({
      success: true,
      count: serialized.length,
      trashCount,
      data: serialized,
    });
  } catch (error) {
    console.error("Admin get path categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Path categories",
    });
  }
};

/**
 * GET /api/admin/path-categories/:id
 * Admin detail view of a single category by ID
 */
export const getAdminPathCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await PathCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Path category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeAdminPathCategory(category),
    });
  } catch (error) {
    console.error("Admin get path category by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Path category details",
    });
  }
};

/**
 * POST /api/admin/path-categories
 * Admin creation of a new Path category
 */
export const createAdminPathCategory = async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      image,
      iconName = "BookOpen",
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
    const existingName = await PathCategory.findOne({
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

    const slugConflict = await checkSlugUniqueness(PathCategory, formattedSlug, null, "Path category");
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
      parsedOrder = await getNextCategoryDisplayOrder(PathCategory);
    }

    // 4. Create category
    const category = await PathCategory.create({
      name: trimmedName,
      slug: formattedSlug,
      description: description ? String(description).trim() : null,
      image: image ? String(image).trim() : null,
      iconName: iconName ? String(iconName).trim() : "BookOpen",
      displayOrder: parsedOrder,
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: "Path category created successfully",
      data: serializeAdminPathCategory(category),
    });
  } catch (error) {
    console.error("Admin create path category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create Path category",
    });
  }
};

/**
 * PUT /api/admin/path-categories/:id
 * Admin update of an existing category
 */
export const updateAdminPathCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID format. Must be a valid UUID.",
      });
    }

    const category = await PathCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Path category not found",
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
        const existingName = await PathCategory.findOne({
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
        const slugConflict = await checkSlugUniqueness(PathCategory, formattedSlug, id, "Path category");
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
      updateFields.iconName = iconName ? String(iconName).trim() : "BookOpen";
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
      message: "Path category updated successfully",
      data: serializeAdminPathCategory(category),
    });
  } catch (error) {
    console.error("Admin update path category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update Path category",
    });
  }
};

/**
 * PUT /api/admin/path-categories/reorder
 * Transactional bulk update of Path category displayOrder (sequential 1..N)
 */
export const reorderAdminPathCategories = async (req, res) => {
  try {
    const result = await reorderCategoryRecords({
      CategoryModel: PathCategory,
      orderedIds: req.body?.orderedIds,
      serializer: serializeAdminPathCategory,
      label: "Path category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin reorder path categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to reorder Path categories",
    });
  }
};

/**
 * DELETE /api/admin/path-categories/:id
 * Soft delete a Path category (moves to Trash) if no Path services reference it
 */
export const deleteAdminPathCategory = async (req, res) => {
  try {
    const result = await softDeleteCategoryRecord({
      CategoryModel: PathCategory,
      ServiceModel: PathService,
      id: req.params.id,
      label: "Path category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin delete path category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete Path category",
    });
  }
};

/**
 * POST /api/admin/path-categories/:id/restore
 * Restore a soft-deleted Path category from Trash
 */
export const restoreAdminPathCategory = async (req, res) => {
  try {
    const result = await restoreCategoryRecord({
      CategoryModel: PathCategory,
      id: req.params.id,
      label: "Path category",
    });
    if (result.status !== 200) {
      return res.status(result.status).json(result.body);
    }
    return res.status(200).json({
      success: true,
      message: `Path category '${result.category.name}' restored successfully`,
      data: serializeAdminPathCategory(result.category),
    });
  } catch (error) {
    console.error("Admin restore path category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to restore Path category",
    });
  }
};

/**
 * DELETE /api/admin/path-categories/:id/permanent
 * Restricted permanent deletion from Trash
 */
export const permanentDeleteAdminPathCategory = async (req, res) => {
  try {
    const result = await permanentDeleteCategoryRecord({
      CategoryModel: PathCategory,
      ServiceModel: PathService,
      id: req.params.id,
      label: "Path category",
    });
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Admin permanent delete path category error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to permanently delete Path category",
    });
  }
};

export default {
  getAdminPathCategories,
  getAdminPathCategoryById,
  createAdminPathCategory,
  updateAdminPathCategory,
  reorderAdminPathCategories,
  deleteAdminPathCategory,
  restoreAdminPathCategory,
  permanentDeleteAdminPathCategory,
};
