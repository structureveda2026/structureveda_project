import { Router } from "express";

import { astroReportErrorHandler } from "../middleware/errorHandler.js";

/**
 * Public report routes, mounted at /api/astro-report:
 *   GET  /sample            the sample report (also what the landing page links to)
 *   GET  /reports/:token    a customer's private report (unguessable link)
 *   POST /reports/lookup    reference + email -> where is my report?
 */
export const createReportPublicRouter = ({ reportService, limiters, ready }) => {
  const router = Router();

  // The sample needs no customer data, so it still works when the database is unreachable
  // (it then shows the built-in sample and any admin edits are not applied until the DB is back).
  router.get(
    "/sample",
    limiters.report,
    (req, res, next) => ready(req, res, (dbError) => (dbError ? next("route") : next())),
    async (req, res) => {
      res.set("Cache-Control", "public, max-age=60");
      res.json({ success: true, report: await reportService.getPublicSample() });
    },
  );
  router.get("/sample", limiters.report, (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ success: true, report: reportService.getBuiltInSample() });
  });

  router.get("/reports/:token", limiters.report, ready, async (req, res) => {
    // A private document: never cached, never indexed.
    res.set("Cache-Control", "no-store");
    res.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.json({ success: true, report: await reportService.getPublicReport(req.params.token) });
  });

  router.post("/reports/lookup", limiters.lookup, ready, async (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ success: true, ...(await reportService.lookup(req.body ?? {})) });
  });

  router.use(astroReportErrorHandler);
  return router;
};