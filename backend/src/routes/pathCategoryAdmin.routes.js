import express from "express";
import {
  getAdminPathCategories,
  getAdminPathCategoryById,
  createAdminPathCategory,
  updateAdminPathCategory,
  reorderAdminPathCategories,
  deleteAdminPathCategory,
  restoreAdminPathCategory,
  permanentDeleteAdminPathCategory,
} from "../controllers/pathCategoryAdmin.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin endpoints require authentication & admin authorization
router.use(authenticate, authorizeAdmin);

// GET /api/admin/path-categories
router.get("/", getAdminPathCategories);

// PUT /api/admin/path-categories/reorder (registered before /:id routes)
router.put("/reorder", reorderAdminPathCategories);

// GET /api/admin/path-categories/:id
router.get("/:id", getAdminPathCategoryById);

// POST /api/admin/path-categories
router.post("/", createAdminPathCategory);

// PUT /api/admin/path-categories/:id
router.put("/:id", updateAdminPathCategory);

// DELETE /api/admin/path-categories/:id
router.delete("/:id", deleteAdminPathCategory);

// POST /api/admin/path-categories/:id/restore
router.post("/:id/restore", restoreAdminPathCategory);

// DELETE /api/admin/path-categories/:id/permanent
router.delete("/:id/permanent", permanentDeleteAdminPathCategory);

export default router;
