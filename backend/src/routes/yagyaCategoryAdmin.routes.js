import express from "express";
import {
  getAdminYagyaCategories,
  getAdminYagyaCategoryById,
  createAdminYagyaCategory,
  updateAdminYagyaCategory,
  reorderAdminYagyaCategories,
  deleteAdminYagyaCategory,
  restoreAdminYagyaCategory,
  permanentDeleteAdminYagyaCategory,
} from "../controllers/yagyaCategoryAdmin.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin endpoints require authentication & admin authorization
router.use(authenticate, authorizeAdmin);

// GET /api/admin/yagya-categories
router.get("/", getAdminYagyaCategories);

// PUT /api/admin/yagya-categories/reorder (registered before /:id routes)
router.put("/reorder", reorderAdminYagyaCategories);

// GET /api/admin/yagya-categories/:id
router.get("/:id", getAdminYagyaCategoryById);

// POST /api/admin/yagya-categories
router.post("/", createAdminYagyaCategory);

// PUT /api/admin/yagya-categories/:id
router.put("/:id", updateAdminYagyaCategory);

// DELETE /api/admin/yagya-categories/:id
router.delete("/:id", deleteAdminYagyaCategory);

// POST /api/admin/yagya-categories/:id/restore
router.post("/:id/restore", restoreAdminYagyaCategory);

// DELETE /api/admin/yagya-categories/:id/permanent
router.delete("/:id/permanent", permanentDeleteAdminYagyaCategory);

export default router;
