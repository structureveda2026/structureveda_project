import { Op } from "sequelize";
import {
  PrasadValidationError,
  makeSlug,
  validateProductPayload,
  validatePublishableProduct,
} from "./prasad.validation.js";
import {
  serializeAdminPrasadProduct,
  serializePublicPrasadDetail,
  serializePublicPrasadListing,
} from "./prasad.serializer.js";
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
      message: "A Prasad product with this slug already exists.",
    });
  }
  if (error?.original?.code === "22P02") {
    return res.status(400).json({
      success: false,
      message: "Invalid Prasad product identifier.",
    });
  }
  console.error(`Prasad ${action} error:`, error);
  return res.status(500).json({
    success: false,
    message: `Unable to ${action} Prasad product.`,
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
  res.status(404).json({ success: false, message: "Prasad product not found." });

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

export const createPublicPrasadHandlers = (PrasadProduct) => ({
  list: async (req, res) => {
    try {
      if (!validateTextQuery(req, res, { search: 200, category: 120, destination: 120 })) return;
      const page = positiveIntegerQuery(req.query.page, 1, Number.MAX_SAFE_INTEGER);
      const limit = positiveIntegerQuery(req.query.limit, 20, 100);
      if (!page || !limit) {
        return res.status(400).json({
          success: false,
          message: "Page must be a positive integer and limit must be between 1 and 100.",
        });
      }

      const where = { status: "published", isActive: true, archivedAt: null };
      for (const field of ["category", "destination"]) {
        if (typeof req.query[field] === "string" && req.query[field].trim()) {
          where[field] = req.query[field].trim();
        }
      }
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
          { shortDescription: { [Op.iLike]: pattern } },
          { category: { [Op.iLike]: pattern } },
          { destination: { [Op.iLike]: pattern } },
          { templeName: { [Op.iLike]: pattern } },
          { deity: { [Op.iLike]: pattern } },
        ];
      }

      const { count, rows } = await PrasadProduct.findAndCountAll({
        where,
        order: [["displayOrder", "ASC"], ["created_at", "DESC"]],
        limit,
        offset: (page - 1) * limit,
      });
      const data = rows.map(serializePublicPrasadListing);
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
      const product = await PrasadProduct.findOne({
        where: {
          slug: String(req.params.slug || "").trim().toLowerCase(),
          status: "published",
          isActive: true,
          archivedAt: null,
        },
      });
      if (!product) return notFound(res);
      return res.status(200).json({
        success: true,
        data: serializePublicPrasadDetail(product),
      });
    } catch (error) {
      return sendDatabaseError(res, error, "load");
    }
  },
});

export const createAdminPrasadHandlers = (PrasadProduct, storageService) => ({
  list: async (req, res) => {
    try {
      if (!validateTextQuery(req, res, {
        search: 200,
        category: 120,
        destination: 120,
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
      for (const field of ["category", "destination"]) {
        if (typeof req.query[field] === "string" && req.query[field].trim()) {
          where[field] = req.query[field].trim();
        }
      }
      if (typeof req.query.search === "string" && req.query.search.trim()) {
        const pattern = `%${safeSearchPattern(req.query.search.trim())}%`;
        where[Op.or] = [
          { name: { [Op.iLike]: pattern } },
          { hindiName: { [Op.iLike]: pattern } },
          { slug: { [Op.iLike]: pattern } },
          { templeName: { [Op.iLike]: pattern } },
        ];
      }

      const { count, rows } = await PrasadProduct.findAndCountAll({
        where,
        order: [["displayOrder", "ASC"], ["created_at", "DESC"]],
        limit,
        offset: (page - 1) * limit,
      });
      const data = rows.map(serializeAdminPrasadProduct);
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
      const product = await PrasadProduct.findByPk(req.params.id);
      if (!product) return notFound(res);
      return res.status(200).json({ success: true, data: serializeAdminPrasadProduct(product) });
    } catch (error) {
      return sendDatabaseError(res, error, "load");
    }
  },

  create: async (req, res) => {
    try {
      const payload = validateProductPayload(req.body);
      if (!payload.slug) payload.slug = makeSlug(payload.name);
      if (payload.status === "published") validatePublishableProduct(payload);
      const product = await PrasadProduct.create(payload);
      return res.status(201).json({
        success: true,
        message: "Prasad product created.",
        data: serializeAdminPrasadProduct(product),
      });
    } catch (error) {
      if (error instanceof PrasadValidationError) return sendValidationError(res, error);
      return sendDatabaseError(res, error, "create");
    }
  },

  update: async (req, res) => {
    try {
      const product = await PrasadProduct.findByPk(req.params.id);
      if (!product) return notFound(res);
      const payload = validateProductPayload(req.body, { partial: true });
      if (Object.keys(payload).length === 0) {
        return res.status(400).json({ success: false, message: "At least one editable field is required." });
      }
      const current = typeof product.toJSON === "function" ? product.toJSON() : product;
      const currentPrice = Number(payload.price ?? current.price);
      const nextOriginalPrice = Object.hasOwn(payload, "originalPrice")
        ? payload.originalPrice
        : current.originalPrice;
      if (nextOriginalPrice !== null && typeof nextOriginalPrice !== "undefined" &&
          Number(nextOriginalPrice) <= currentPrice) {
        throw new PrasadValidationError([{
          field: "originalPrice",
          message: "Must be greater than the current price.",
        }]);
      }
      if (payload.status === "published" || current.status === "published") {
        validatePublishableProduct({ ...current, ...payload });
      }
      await product.update(payload);
      return res.status(200).json({
        success: true,
        message: "Prasad product updated.",
        data: serializeAdminPrasadProduct(product),
      });
    } catch (error) {
      if (error instanceof PrasadValidationError) return sendValidationError(res, error);
      return sendDatabaseError(res, error, "update");
    }
  },

  bulkUpsert: async (req, res) => {
    const items = req.body?.items;
    if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
      return res.status(400).json({
        success: false,
        message: "items must contain between 1 and 100 complete Prasad product records.",
      });
    }

    try {
      const prepared = [];
      const slugs = new Set();
      const ids = new Set();
      for (let index = 0; index < items.length; index += 1) {
        const row = items[index];
        if (!row || typeof row !== "object" || Array.isArray(row)) {
          throw new PrasadValidationError([{
            field: `items.${index}`,
            message: "Must be a product object.",
          }]);
        }
        const { id, ...content } = row;
        if (typeof id !== "undefined" && typeof id !== "string") {
          throw new PrasadValidationError([{
            field: `items.${index}.id`,
            message: "Must be a product ID string.",
          }]);
        }
        if (id && ids.has(id)) {
          throw new PrasadValidationError([{
            field: `items.${index}.id`,
            message: "A product ID can appear only once in a bulk request.",
          }]);
        }
        if (id) ids.add(id);
        const payload = validateProductPayload(content);
        if (slugs.has(payload.slug)) {
          throw new PrasadValidationError([{
            field: `items.${index}.slug`,
            message: "A slug can appear only once in a bulk request.",
          }]);
        }
        slugs.add(payload.slug);
        prepared.push({ id, payload });
      }

      const sequelize = PrasadProduct.sequelize;
      if (!sequelize?.transaction) {
        throw new Error("Database transactions are not available.");
      }

      const results = await sequelize.transaction(async (transaction) => {
        const saved = [];
        let created = 0;
        let updated = 0;
        for (const { id, payload } of prepared) {
          const product = id
            ? await PrasadProduct.findByPk(id, { transaction, lock: true })
            : await PrasadProduct.findOne({
                where: { slug: payload.slug },
                transaction,
                lock: true,
              });
          if (id && !product) {
            const error = new Error("Prasad product not found.");
            error.status = 404;
            throw error;
          }
          if (product) {
            const current = typeof product.toJSON === "function" ? product.toJSON() : product;
            if (current.status === "archived") {
              const error = new Error("Archived products must be restored separately before bulk editing.");
              error.status = 409;
              throw error;
            }
            if ((payload.status || current.status) === "published") {
              validatePublishableProduct({ ...current, ...payload });
            }
            await product.update(payload, { transaction });
            saved.push(serializeAdminPrasadProduct(product));
            updated += 1;
          } else {
            const createdProduct = await PrasadProduct.create(payload, { transaction });
            saved.push(serializeAdminPrasadProduct(createdProduct));
            created += 1;
          }
        }
        return { created, updated, data: saved };
      });

      return res.status(200).json({
        success: true,
        message: "Bulk Prasad update completed.",
        ...results,
      });
    } catch (error) {
      if (error instanceof PrasadValidationError) return sendValidationError(res, error);
      if (error.status === 404) return notFound(res);
      if (error.status === 409) {
        return res.status(409).json({ success: false, message: error.message });
      }
      return sendDatabaseError(res, error, "bulk update");
    }
  },

  publish: async (req, res) => {
    try {
      const product = await PrasadProduct.findByPk(req.params.id);
      if (!product) return notFound(res);
      const current = typeof product.toJSON === "function" ? product.toJSON() : product;
      validatePublishableProduct(current);
      await product.update({ status: "published", isActive: true, archivedAt: null });
      return res.status(200).json({
        success: true,
        message: "Prasad product published.",
        data: serializeAdminPrasadProduct(product),
      });
    } catch (error) {
      if (error instanceof PrasadValidationError) return sendValidationError(res, error);
      return sendDatabaseError(res, error, "publish");
    }
  },

  unpublish: async (req, res) => {
    try {
      const product = await PrasadProduct.findByPk(req.params.id);
      if (!product) return notFound(res);
      await product.update({ status: "draft" });
      return res.status(200).json({
        success: true,
        message: "Prasad product unpublished.",
        data: serializeAdminPrasadProduct(product),
      });
    } catch (error) {
      return sendDatabaseError(res, error, "unpublish");
    }
  },

  feature: async (req, res) => {
    if (typeof req.body?.isFeatured !== "boolean") {
      return res.status(400).json({ success: false, message: "isFeatured must be true or false." });
    }
    try {
      const product = await PrasadProduct.findByPk(req.params.id);
      if (!product) return notFound(res);
      await product.update({ isFeatured: req.body.isFeatured });
      return res.status(200).json({
        success: true,
        message: "Prasad feature status updated.",
        data: serializeAdminPrasadProduct(product),
      });
    } catch (error) {
      return sendDatabaseError(res, error, "update feature status for");
    }
  },

  reorder: async (req, res) => {
    const items = req.body?.items;
    if (!Array.isArray(items) || items.length === 0 || items.length > 200) {
      return res.status(400).json({
        success: false,
        message: "items must contain between 1 and 200 { id, displayOrder } entries.",
      });
    }
    const ids = new Set();
    for (const item of items) {
      if (
        !item ||
        typeof item.id !== "string" ||
        !Number.isInteger(item.displayOrder) ||
        item.displayOrder < 0 ||
        ids.has(item.id)
      ) {
        return res.status(400).json({
          success: false,
          message: "Each reorder entry needs a unique id and a non-negative integer displayOrder.",
        });
      }
      ids.add(item.id);
    }

    try {
      const sequelize = PrasadProduct.sequelize;
      if (!sequelize?.transaction) {
        throw new Error("Database transactions are not available.");
      }
      await sequelize.transaction(async (transaction) => {
        for (const item of items) {
          const [updated] = await PrasadProduct.update(
            { displayOrder: item.displayOrder },
            { where: { id: item.id, archivedAt: null }, transaction },
          );
          if (updated !== 1) {
            const error = new Error("Prasad product not found.");
            error.status = 404;
            throw error;
          }
        }
      });
      return res.status(200).json({ success: true, message: "Prasad product order updated." });
    } catch (error) {
      if (error.status === 404) return notFound(res);
      return sendDatabaseError(res, error, "reorder");
    }
  },

  archive: async (req, res) => {
    try {
      const product = await PrasadProduct.findByPk(req.params.id);
      if (!product) return notFound(res);
      await product.update({ status: "archived", isActive: false, archivedAt: new Date() });
      return res.status(200).json({
        success: true,
        message: "Prasad product archived. Existing order history is preserved.",
        data: serializeAdminPrasadProduct(product),
      });
    } catch (error) {
      return sendDatabaseError(res, error, "archive");
    }
  },

  uploadImage: async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please select an image." });
    }
    const productionStorageReady =
      process.env.NODE_ENV !== "production" ||
      (process.env.STORAGE_PROVIDER !== "local" && isCloudinaryConfigured());
    if (!productionStorageReady) {
      return res.status(503).json({
        success: false,
        message: "Production image storage is not configured. Configure Cloudinary before uploading.",
      });
    }

    try {
      const data = await storageService.uploadImage(req.file, {
        folder: "veda-structure/veda-tirth/prasad",
      });
      return res.status(201).json({ success: true, data });
    } catch (error) {
      console.error("Prasad image upload error:", error);
      return res.status(500).json({
        success: false,
        message: "Prasad image upload failed.",
      });
    }
  },
});
