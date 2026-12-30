import express from "express";

import { authenticate, authorizeAdmin } from "../../middleware/auth.middleware.js";
import { PERIODS, getDashboard } from "./dashboard.service.js";

const router = express.Router();

router.use(authenticate, authorizeAdmin);

// GET /api/admin/dashboard?period=7d|30d|year
router.get("/", async (req, res) => {
  const period = PERIODS.includes(req.query.period) ? req.query.period : "30d";
  try {
    const data = await getDashboard(period);
    res.set("Cache-Control", "no-store").json({ success: true, data });
  } catch (error) {
    console.error("[dashboard] could not load:", error.message);
    res.status(503).json({ success: false, message: "The dashboard could not be loaded. Please try again." });
  }
});

export default router;