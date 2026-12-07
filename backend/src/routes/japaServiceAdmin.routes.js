import express from "express";
import {
  getAdminJapaServices,
  getAdminJapaServiceById,
  createAdminJapaService,
  updateAdminJapaService,
  deleteAdminJapaService,
  restoreAdminJapaService,
  permanentDeleteAdminJapaService,
} from "../controllers/japaServiceAdmin.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// All Japa Service administration endpoints require authentication & admin authorization
router.use(authenticate, authorizeAdmin);

// GET /api/admin/japa-services
router.get("/", getAdminJapaServices);

// GET /api/admin/japa-services/:id
router.get("/:id", getAdminJapaServiceById);

// POST /api/admin/japa-services
router.post("/", createAdminJapaService);

// PUT /api/admin/japa-services/:id
router.put("/:id", updateAdminJapaService);

// DELETE /api/admin/japa-services/:id
router.delete("/:id", deleteAdminJapaService);

// POST /api/admin/japa-services/:id/restore
router.post("/:id/restore", restoreAdminJapaService);

// DELETE /api/admin/japa-services/:id/permanent
router.delete("/:id/permanent", permanentDeleteAdminJapaService);

export default router;
