import { Router } from "express";

import { astroReportErrorHandler } from "../middleware/errorHandler.js";

/** GET /api/astro-report/pricing: the live price shown on the website. */
export const createPricingRouter = ({ pricing, limiter, ready }) => {
  const router = Router();
  router.get("/pricing", limiter, ready, async (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ success: true, ...(await pricing.quote()) });
  });
  router.use(astroReportErrorHandler);
  return router;
};

/** Admin: price, discount and sending. Mounted inside the admin router (project admin login). */
export const createManageAdminRouter = ({ pricing, delivery }) => {
  const router = Router();

  router.get("/settings", async (req, res) => {
    res.json({ success: true, settings: await pricing.getSettings(), quote: await pricing.quote() });
  });
  router.put("/settings", async (req, res) => {
    res.json({ success: true, ...(await pricing.save(req.body ?? {})) });
  });

  router.get("/channels", (req, res) => {
    res.json({ success: true, ...delivery.status() });
  });
  router.post("/test-email", async (req, res) => {
    await delivery.testEmail(req.body?.to);
    res.json({ success: true });
  });

  router.get("/reports/:reference/sends", async (req, res) => {
    res.json({ success: true, sends: await delivery.history(req.params.reference) });
  });
  router.post("/reports/:reference/send", async (req, res) => {
    res.json({ success: true, ...(await delivery.sendReport(req.params.reference, req.body?.channels)) });
  });

  return router;
};