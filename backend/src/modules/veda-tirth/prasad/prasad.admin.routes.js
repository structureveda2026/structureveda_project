import express from "express";
import PrasadProduct from "./prasadProduct.model.js";
import { authenticate, authorizeAdmin } from "../../../middleware/auth.middleware.js";
import { upload, handleUploadErrors } from "../../../middleware/upload.middleware.js";
import storageService from "../../../services/storage/index.js";
import { createAdminPrasadHandlers } from "./prasad.controller.js";

const isAllowedImageSignature = (file) => {
  const buffer = file?.buffer;
  if (!buffer || buffer.length < 12) return false;
  const mime = String(file.mimetype || "").toLowerCase();
  const name = String(file.originalname || "").toLowerCase();
  const extension = name.slice(name.lastIndexOf("."));
  const expected = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
  }[extension];
  if (!expected || (mime !== expected && !([".jpg", ".jpeg"].includes(extension) && mime === "image/jpg"))) {
    return false;
  }

  if (expected === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (expected === "image/png") {
    return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  return buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";
};

const validateImageContent = (req, res, next) => {
  if (!req.file) return next();
  if (!isAllowedImageSignature(req.file)) {
    return res.status(400).json({
      success: false,
      message: "Image contents do not match a supported JPG, PNG, or WEBP file.",
    });
  }
  next();
};

const requireJwtConfiguration = (req, res, next) => {
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  ) {
    return res.status(503).json({
      success: false,
      message: "Admin authentication is not configured securely.",
    });
  }
  next();
};

export const createPrasadAdminRouter = (
  ProductModel = PrasadProduct,
  options = {},
) => {
  const router = express.Router();
  const activeStorage = options.storageService || storageService;
  const handlers = createAdminPrasadHandlers(ProductModel, activeStorage);

  router.use(requireJwtConfiguration, authenticate, authorizeAdmin);
  router.get("/", handlers.list);
  router.post(
    "/images",
    upload.single("file"),
    handleUploadErrors,
    validateImageContent,
    handlers.uploadImage,
  );
  router.put("/reorder", handlers.reorder);
  router.put("/bulk", handlers.bulkUpsert);
  router.get("/:id", handlers.detail);
  router.post("/", handlers.create);
  router.put("/:id", handlers.update);
  router.patch("/:id/publish", handlers.publish);
  router.patch("/:id/unpublish", handlers.unpublish);
  router.patch("/:id/feature", handlers.feature);
  router.delete("/:id", handlers.archive);
  return router;
};

export default createPrasadAdminRouter();
