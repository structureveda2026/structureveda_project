import { Router } from "express";

import { AppError } from "../utils/errors.js";

const MAX_REPORT_CHARS = 400_000; // a full report is roughly 60-80 KB
const MAX_CONTENT_CHARS = 100_000;

const guardSize = (req, max) => {
  if ((req.rawBody?.length ?? 0) > max) throw new AppError(413, "PAYLOAD_TOO_LARGE", "Request is too large.");
};

/**
 * Admin routes for report content. Mounted INSIDE the admin router, so they sit
 * behind the project's own admin login (authenticate + authorizeAdmin).
 *
 *   GET    /report-schema                      field catalogue for building edit forms
 *   GET    /content   PUT /content   DELETE /content       shared wording (all reports)
 *   GET    /sample    PUT /sample    DELETE /sample        the public sample report
 *   GET    /reports/:reference                 booking + its report (+ a ready-made draft)
 *   PUT    /reports/:reference                 save the report
 *   POST   /reports/:reference/publish         make it visible on its private link
 *   POST   /reports/:reference/unpublish       hide it again
 *   DELETE /reports/:reference                 delete the report
 *
 * Writes accept an optional `ifVersion`: if someone else saved in the meantime the
 * answer is 409 VERSION_CONFLICT instead of silently overwriting their work.
 */
export const createReportAdminRouter = ({ reportService }) => {
  const router = Router();

  router.get("/report-schema", (req, res) => {
    res.json({ success: true, ...reportService.schemaDescription() });
  });

  router.get("/content", async (req, res) => {
    res.json({ success: true, ...(await reportService.adminGetContent()) });
  });
  router.put("/content", async (req, res) => {
    guardSize(req, MAX_CONTENT_CHARS);
    const { content, ifVersion } = req.body ?? {};
    res.json({ success: true, ...(await reportService.adminPutContent(content, ifVersion)) });
  });
  router.delete("/content", async (req, res) => {
    res.json({ success: true, ...(await reportService.adminResetContent()) });
  });

  router.get("/sample", async (req, res) => {
    res.json({ success: true, ...(await reportService.adminGetSample()) });
  });
  router.put("/sample", async (req, res) => {
    guardSize(req, MAX_REPORT_CHARS);
    const { data, ifVersion } = req.body ?? {};
    res.json({ success: true, ...(await reportService.adminPutSample(data, ifVersion)) });
  });
  router.delete("/sample", async (req, res) => {
    res.json({ success: true, ...(await reportService.adminResetSample()) });
  });

  router.get("/reports/:reference", async (req, res) => {
    res.json({ success: true, ...(await reportService.adminGetReport(req.params.reference)) });
  });
  router.put("/reports/:reference", async (req, res) => {
    guardSize(req, MAX_REPORT_CHARS);
    const { data, ifVersion } = req.body ?? {};
    res.json({ success: true, ...(await reportService.adminPutReport(req.params.reference, data, ifVersion)) });
  });
  router.post("/reports/:reference/publish", async (req, res) => {
    res.json({ success: true, ...(await reportService.adminPublish(req.params.reference)) });
  });
  router.post("/reports/:reference/unpublish", async (req, res) => {
    res.json({ success: true, ...(await reportService.adminUnpublish(req.params.reference)) });
  });
  router.delete("/reports/:reference", async (req, res) => {
    res.json({ success: true, ...(await reportService.adminDeleteReport(req.params.reference)) });
  });

  return router;
};