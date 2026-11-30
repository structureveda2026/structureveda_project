import express from "express";
import {
  getAdminHeroBanners,
  getAdminHeroBannerBySection,
  createAdminHeroBanner,
  updateAdminHeroBanner,
  updateAdminHeroBannerStatus,
} from "../controllers/heroBannerAdmin.controller.js";
import { authenticate, authorizeAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin endpoints require authentication & admin authorization
router.use(authenticate, authorizeAdmin);

// GET /api/admin/hero-banners
router.get("/", getAdminHeroBanners);

// GET /api/admin/hero-banners/:sectionKey
router.get("/:sectionKey", getAdminHeroBannerBySection);

// POST /api/admin/hero-banners
router.post("/", createAdminHeroBanner);

// PUT /api/admin/hero-banners/:sectionKey
router.put("/:sectionKey", updateAdminHeroBanner);

// PATCH /api/admin/hero-banners/:sectionKey/status
router.patch("/:sectionKey/status", updateAdminHeroBannerStatus);

export default router;
