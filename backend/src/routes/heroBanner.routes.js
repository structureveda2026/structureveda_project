import express from "express";
import { getPublicHeroBannerBySection } from "../controllers/heroBanner.controller.js";

const router = express.Router();

// GET /api/hero-banners/:sectionKey
router.get("/:sectionKey", getPublicHeroBannerBySection);

export default router;
