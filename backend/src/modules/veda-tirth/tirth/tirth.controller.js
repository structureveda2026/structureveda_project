import { Op } from "sequelize";
import {
  TirthValidationError,
  makeSlug,
  validateTirthPayload,
  validatePublishableTirth,
} from "./tirth.validation.js";
import {
  serializeAdminTirth,
  serializePublicTirthDetail,
  serializePublicTirthListing,
} from "./tirth.serializer.js";
import { isCloudinaryConfigured } from "../../../config/cloudinary.config.js";

const sendValidationError = (res, error) =>
  res.status(400).json({
    success: false,
    message: error.message,
    errors: error.errors,
  });

const sendDatabaseError = (res, error, action) => {
  if (error?.name === "SequelizeUniqueConstraintError" || error?.original?.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "A Tirth destination with this slug already exists.",
    });
  }
  if (error?.original?.code === "22P02") {
    return res.status(400).json({
      success: false,
      message: "Invalid Tirth destination identifier.",
    });
  }
  console.error(`Tirth ${action} error:`, error);
  return res.status(500).json({
    success: false,
    message: `Unable to ${action} Tirth destination.`,
  });
};

const positiveIntegerQuery = (value, fallback, maximum = 100) => {
  if (typeof value === "undefined") return fallback;
  const text = String(value).trim();
  if (!/^[1-9]\d*$/.test(text)) return null;
  const number = Number(text);
  return Number.isSafeInteger(number) && number <= maximum ? number : null;
};

const safeSearchPattern = (value) => String(value).replace(/[\\%_]/g, "\\$&");

const notFound = (res) =>
  res.status(404).json({ success: false, message: "Tirth destination not found." });

const validateTextQuery = (req, res, fields) => {
  for (const [field, maximum] of Object.entries(fields)) {
    const value = req.query[field];
    if (typeof value !== "undefined" && (typeof value !== "string" || value.trim().length > maximum)) {
      res.status(400).json({
        success: false,
        message: `${field} must be text no longer than ${maximum} characters.`,
      });
      return false;
    }
  }
  return true;
};

export const createPublicTirthHandlers = (TirthDestination) => ({
  list: async (req, res) => {
    try {
      if (!validateTextQuery(req, res, { search: 200 })) return;
      const page = positiveIntegerQuery(req.query.page, 1, Number.MAX_SAFE_INTEGER);
      const limit = positiveIntegerQuery(req.query.limit, 20, 100);
      if (!page || !limit) {
        return res.status(400).json({
          success: false,
          message: "Page must be a positive integer and limit must be between 1 and 100.",
        });
      }

      const where = { status: "published", isActive: true, archivedAt: null };
      if (typeof req.query.isFeatured !== "undefined") {
        if (!["true", "false"].includes(String(req.query.isFeatured).toLowerCase())) {
          return res.status(400).json({
            success: false,
            message: "isFeatured must be true or false.",
          });
        }
        where.isFeatured = String(req.query.isFeatured).toLowerCase() === "true";
      }
      if (typeof req.query.search === "string" && req.query.search.trim()) {
        const pattern = `%${safeSearchPattern(req.query.search.trim())}%`;
        where[Op.or] = [
          { name: { [Op.iLike]: pattern } },
          { hindiName: { [Op.iLike]: pattern } },
          { tagline: { [Op.iLike]: pattern } },
          { templeName: { [Op.iLike]: pattern } },
          { location: { [Op.iLike]: pattern } },
          { mainDeity: { [Op.iLike]: pattern } },
        ];
      }

      const { count, rows } = await TirthDestination.findAndCountAll({
        where,
        order: [["displayOrder", "ASC"], ["created_at", "DESC"]],
        limit,
        offset: (page - 1) * limit,
      });
      const data = rows.map(serializePublicTirthListing);
      return res.status(200).json({
        success: true,
        count: data.length,
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        data,
      });
    } catch (error) {
      return sendDatabaseError(res, error, "load");
    }
  },

  detail: async (req, res) => {
    try {
      const tirth = await TirthDestination.findOne({
        where: {
          slug: String(req.params.slug || "").trim().toLowerCase(),
          status: "published",
          isActive: true,
          archivedAt: null,
        },
      });
      if (!tirth) return notFound(res);
      return res.status(200).json({
        success: true,
        data: serializePublicTirthDetail(tirth),
      });
    } catch (error) {
      return sendDatabaseError(res, error, "load");
    }
  },
});

export const createAdminTirthHandlers = (TirthDestination, storageService) => ({
  list: async (req, res) => {
    try {
      if (!validateTextQuery(req, res, {
        search: 200,
        status: 20,
        isActive: 5,
        includeArchived: 5,
      })) return;
      const page = positiveIntegerQuery(req.query.page, 1, Number.MAX_SAFE_INTEGER);
      const limit = positiveIntegerQuery(req.query.limit, 20, 100);
      if (!page || !limit) {
        return res.status(400).json({
          success: false,
          message: "Page must be a positive integer and limit must be between 1 and 100.",
        });
      }

      const where = {};
      if (
        typeof req.query.includeArchived !== "undefined" &&
        !["true", "false"].includes(req.query.includeArchived)
      ) {
        return res.status(400).json({ success: false, message: "includeArchived must be true or false." });
      }
      if (req.query.includeArchived !== "true" && req.query.status !== "archived") {
        where.archivedAt = null;
      }
      if (typeof req.query.status !== "undefined") {
        if (!["draft", "published", "archived"].includes(req.query.status)) {
          return res.status(400).json({
            success: false,
            message: "status must be draft, published, or archived.",
          });
        }
        where.status = req.query.status;
      }
      if (typeof req.query.isActive !== "undefined") {
        if (!["true", "false"].includes(String(req.query.isActive).toLowerCase())) {
          return res.status(400).json({ success: false, message: "isActive must be true or false." });
        }
        where.isActive = String(req.query.isActive).toLowerCase() === "true";
      }
      if (typeof req.query.search === "string" && req.query.search.trim()) {
        const pattern = `%${safeSearchPattern(req.query.search.trim())}%`;
        where[Op.or] = [
          { name: { [Op.iLike]: pattern } },
          { hindiName: { [Op.iLike]: pattern } },
          { slug: { [Op.iLike]: pattern } },
          { templeName: { [Op.iLike]: pattern } },
          { location: { [Op.iLike]: pattern } },
        ];
      }

      const { count, rows } = await TirthDestination.findAndCountAll({
        where,
        order: [["displayOrder", "ASC"], ["created_at", "DESC"]],
        limit,
        offset: (page - 1) * limit,
      });
      const data = rows.map(serializeAdminTirth);
      return res.status(200).json({
        success: true,
        count: data.length,
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        data,
      });
    } catch (error) {
      return sendDatabaseError(res, error, "load");
    }
  },

  detail: async (req, res) => {
    try {
      const tirth = await TirthDestination.findByPk(req.params.id);
      if (!tirth) return notFound(res);
      return res.status(200).json({ success: true, data: serializeAdminTirth(tirth) });
    } catch (error) {
      return sendDatabaseError(res, error, "load");
    }
  },

  create: async (req, res) => {
    try {
      const payload = validateTirthPayload(req.body, { isUpdate: false });
      if (payload.status === "published") {
        validatePublishableTirth(payload);
      }
      const created = await TirthDestination.create(payload);
      return res.status(201).json({
        success: true,
        message: "Tirth destination created successfully.",
        data: serializeAdminTirth(created),
      });
    } catch (error) {
      if (error instanceof TirthValidationError) return sendValidationError(res, error);
      return sendDatabaseError(res, error, "create");
    }
  },

  update: async (req, res) => {
    try {
      const existing = await TirthDestination.findByPk(req.params.id);
      if (!existing) return notFound(res);

      const updates = validateTirthPayload(req.body, { isUpdate: true });
      const merged = {
        ...(typeof existing.toJSON === "function" ? existing.toJSON() : existing),
        ...updates,
      };
      if (merged.status === "published") {
        validatePublishableTirth(merged);
      }

      const updated = await existing.update(updates);
      return res.status(200).json({
        success: true,
        message: "Tirth destination updated successfully.",
        data: serializeAdminTirth(updated),
      });
    } catch (error) {
      if (error instanceof TirthValidationError) return sendValidationError(res, error);
      return sendDatabaseError(res, error, "update");
    }
  },

  publish: async (req, res) => {
    try {
      const existing = await TirthDestination.findByPk(req.params.id);
      if (!existing) return notFound(res);

      const current = typeof existing.toJSON === "function" ? existing.toJSON() : existing;
      validatePublishableTirth(current);
      const updated = await existing.update({
        status: "published",
        isActive: true,
        archivedAt: null,
      });
      return res.status(200).json({
        success: true,
        message: "Tirth destination published successfully.",
        data: serializeAdminTirth(updated),
      });
    } catch (error) {
      if (error instanceof TirthValidationError) return sendValidationError(res, error);
      return sendDatabaseError(res, error, "publish");
    }
  },

  unpublish: async (req, res) => {
    try {
      const existing = await TirthDestination.findByPk(req.params.id);
      if (!existing) return notFound(res);

      const updated = await existing.update({ status: "draft" });
      return res.status(200).json({
        success: true,
        message: "Tirth destination moved to draft.",
        data: serializeAdminTirth(updated),
      });
    } catch (error) {
      return sendDatabaseError(res, error, "unpublish");
    }
  },

  feature: async (req, res) => {
    try {
      const existing = await TirthDestination.findByPk(req.params.id);
      if (!existing) return notFound(res);

      const nextValue =
        typeof req.body?.isFeatured === "boolean" ? req.body.isFeatured : !existing.isFeatured;
      const updated = await existing.update({ isFeatured: nextValue });
      return res.status(200).json({
        success: true,
        message: "Tirth destination feature status updated.",
        data: serializeAdminTirth(updated),
      });
    } catch (error) {
      return sendDatabaseError(res, error, "update");
    }
  },

  archive: async (req, res) => {
    try {
      const existing = await TirthDestination.findByPk(req.params.id);
      if (!existing) return notFound(res);

      const updated = await existing.update({
        status: "archived",
        isActive: false,
        archivedAt: new Date(),
      });
      return res.status(200).json({
        success: true,
        message: "Tirth destination archived successfully.",
        data: serializeAdminTirth(updated),
      });
    } catch (error) {
      return sendDatabaseError(res, error, "archive");
    }
  },

  reorder: async (req, res) => {
    try {
      const items = req.body?.items;
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "items must be a non-empty array of { id, displayOrder }.",
        });
      }
      if (items.length > 200) {
        return res.status(400).json({
          success: false,
          message: "At most 200 items can be reordered in one request.",
        });
      }

      const normalized = [];
      for (let i = 0; i < items.length; i += 1) {
        const id = String(items[i]?.id || "").trim();
        const displayOrder = Number(items[i]?.displayOrder);
        if (!id || !Number.isInteger(displayOrder) || displayOrder < 0) {
          return res.status(400).json({
            success: false,
            message: `items[${i}] must have a valid id and non-negative integer displayOrder.`,
          });
        }
        normalized.push({ id, displayOrder });
      }

      const sequelize = TirthDestination.sequelize;
      const runUpdates = async (transaction) => {
        const updated = [];
        for (const item of normalized) {
          const existing = await TirthDestination.findByPk(item.id, transaction ? { transaction } : {});
          if (existing) {
            await existing.update(
              { displayOrder: item.displayOrder },
              transaction ? { transaction } : {},
            );
            updated.push(serializeAdminTirth(existing));
          }
        }
        return updated;
      };

      const data = typeof sequelize?.transaction === "function"
        ? await sequelize.transaction(runUpdates)
        : await runUpdates();

      return res.status(200).json({
        success: true,
        message: "Tirth destination order updated.",
        data,
      });
    } catch (error) {
      return sendDatabaseError(res, error, "reorder");
    }
  },

  bulkUpsert: async (req, res) => {
    try {
      const records = req.body?.items || req.body?.tirthas || req.body?.destinations;
      if (!Array.isArray(records) || records.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Provide a non-empty items array for bulk import.",
        });
      }
      if (records.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Bulk import supports up to 100 Tirth destinations per request.",
        });
      }

      const results = [];
      const errors = [];
      for (let i = 0; i < records.length; i += 1) {
        const item = records[i];
        try {
          const id = item?.id ? String(item.id).trim() : null;
          const slugCandidate = makeSlug(item?.slug || item?.name);
          const existing = id
            ? await TirthDestination.findByPk(id)
            : slugCandidate
              ? await TirthDestination.findOne({ where: { slug: slugCandidate } })
              : null;

          if (existing) {
            const updates = validateTirthPayload(item, { isUpdate: true });
            const merged = {
              ...(typeof existing.toJSON === "function" ? existing.toJSON() : existing),
              ...updates,
            };
            if (merged.status === "published") validatePublishableTirth(merged);
            const updated = await existing.update(updates);
            results.push({ index: i, action: "updated", data: serializeAdminTirth(updated) });
          } else {
            const data = validateTirthPayload(item, { isUpdate: false });
            if (data.status === "published") validatePublishableTirth(data);
            const created = await TirthDestination.create(data);
            results.push({ index: i, action: "created", data: serializeAdminTirth(created) });
          }
        } catch (error) {
          errors.push({
            index: i,
            slug: item?.slug || item?.name || null,
            message: error.message,
            errors: error.errors || [],
          });
        }
      }

      return res.status(errors.length === records.length ? 400 : 200).json({
        success: errors.length === 0,
        createdCount: results.filter((entry) => entry.action === "created").length,
        updatedCount: results.filter((entry) => entry.action === "updated").length,
        errorCount: errors.length,
        results,
        errors,
      });
    } catch (error) {
      return sendDatabaseError(res, error, "bulk import");
    }
  },

  uploadImage: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: "No image file provided." });
      }
      if (
        process.env.NODE_ENV === "production" &&
        process.env.STORAGE_PROVIDER !== "cloudinary" &&
        !isCloudinaryConfigured
      ) {
        return res.status(503).json({
          success: false,
          message: "Cloud image storage is not configured for production uploads.",
        });
      }

      const uploaded = await storageService.uploadImage(req.file, {
        folder: "veda-structure/veda-tirth/tirthas",
      });
      return res.status(201).json({
        success: true,
        data: {
          url: uploaded.url,
          publicId: uploaded.publicId,
          width: uploaded.width,
          height: uploaded.height,
          format: uploaded.format,
          bytes: uploaded.bytes,
        },
      });
    } catch (error) {
      console.error("Tirth image upload error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to upload Tirth image.",
      });
    }
  },
});
