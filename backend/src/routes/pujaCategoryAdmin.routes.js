import express from "express";
import {
  getAdminPujaCategories,
  getAdminPujaCategoryById,
  createAdminPujaCategory,
  updateAdminPujaCategory,
  reorderAdminPujaCategories,
  deleteAdminPujaCategory,
  restoreAdminPujaCategory,
  permanentDeleteAdminPujaCategory,
} from "../controllers/pujaCategoryAdmin.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin endpoints require authentication & admin authorization
router.use(authenticate, authorizeAdmin);

// GET /api/admin/puja-categories
router.get("/", getAdminPujaCategories);

// PUT /api/admin/puja-categories/reorder (registered before /:id routes)
router.put("/reorder", reorderAdminPujaCategories);

// GET /api/admin/puja-categories/:id
router.get("/:id", getAdminPujaCategoryById);

// POST /api/admin/puja-categories
router.post("/", createAdminPujaCategory);

// PUT /api/admin/puja-categories/:id
router.put("/:id", updateAdminPujaCategory);

// DELETE /api/admin/puja-categories/:id
router.delete("/:id", deleteAdminPujaCategory);

// POST /api/admin/puja-categories/:id/restore
router.post("/:id/restore", restoreAdminPujaCategory);

// DELETE /api/admin/puja-categories/:id/permanent
router.delete("/:id/permanent", permanentDeleteAdminPujaCategory);

export default router;
