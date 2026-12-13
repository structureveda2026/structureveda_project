import { AppError } from "../utils/errors.js";

/**
 * Error handling scoped to the astro-report routers only (the project's app
 * has no global handler, and this module deliberately doesn't add one).
 * Never leaks stack traces or request bodies — they contain personal data.
 */
// eslint-disable-next-line no-unused-vars
export const astroReportErrorHandler = (error, req, res, next) => {
  if (error instanceof AppError) {
    return res.status(error.status).json({
      success: false,
      code: error.code,
      message: error.message,
      ...(error.details ?? {}),
    });
  }
  if (error?.type === "entity.too.large") {
    return res.status(413).json({ success: false, code: "PAYLOAD_TOO_LARGE", message: "Request is too large." });
  }
  if (error?.type === "entity.parse.failed" || error instanceof SyntaxError) {
    return res.status(400).json({ success: false, code: "INVALID_JSON", message: "Request body is not valid JSON." });
  }

  console.error(`[astro-report] Unhandled error on ${req.method} ${req.path}: ${error?.message}`);
  return res.status(500).json({ success: false, code: "INTERNAL_ERROR", message: "Something went wrong." });
};

export const astroReportNotFound = (req, res) =>
  res.status(404).json({ success: false, code: "NOT_FOUND", message: "Route not found." });