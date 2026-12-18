import express from "express";
import {
  getAdminJapaCategories,
  getAdminJapaCategoryById,
  createAdminJapaCategory,
  updateAdminJapaCategory,
  reorderAdminJapaCategories,
  deleteAdminJapaCategory,
  restoreAdminJapaCategory,
  permanentDeleteAdminJapaCategory,
} from "../controllers/japaCategoryAdmin.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin endpoints require authentication & admin authorization
router.use(authenticate, authorizeAdmin);

// GET /api/admin/japa-categories
router.get("/", getAdminJapaCategories);

// PUT /api/admin/japa-categories/reorder (registered before /:id routes)
router.put("/reorder", reorderAdminJapaCategories);

// GET /api/admin/japa-categories/:id
router.get("/:id", getAdminJapaCategoryById);

// POST /api/admin/japa-categories
router.post("/", createAdminJapaCategory);

// PUT /api/admin/japa-categories/:id
router.put("/:id", updateAdminJapaCategory);

// DELETE /api/admin/japa-categories/:id
router.delete("/:id", deleteAdminJapaCategory);

// POST /api/admin/japa-categories/:id/restore
router.post("/:id/restore", restoreAdminJapaCategory);

// DELETE /api/admin/japa-categories/:id/permanent
router.delete("/:id/permanent", permanentDeleteAdminJapaCategory);

export default router;
