/**
 * Astro report configuration, read from the SAME environment variables the rest
 * of the backend already uses (CASHFREE_*, FRONTEND_URL, BACKEND_URL).
 * Read at call time, not import time, so it always reflects the current env.
 *
 * Only one optional variable is new: ASTRO_REPORT_PRICE_INR (default 149).
 */

const DEFAULT_PRICE_INR = 149;

const parsePrice = (raw) => {
  if (raw === undefined || raw === "") return DEFAULT_PRICE_INR;
  const value = Number(raw);
  // A typo'd price must never silently charge the wrong amount: null => payments refused.
  return Number.isFinite(value) && value > 0 && value <= 100000 ? value : null;
};

const firstUrl = (raw, fallback) =>
  String(raw || fallback)
    .split(",")[0]
    .trim()
    .replace(/\/+$/, "");

export const getAstroReportConfig = (env = process.env) => {
  const appId = env.CASHFREE_APP_ID || "";
  const secretKey = env.CASHFREE_SECRET_KEY || "";

  return {
    product: {
      id: "annual-astrology-report-2027",
      name: "Veda Structure Annual Astrology Report 2027",
      priceInr: parsePrice(env.ASTRO_REPORT_PRICE_INR),
    },
    returnBaseUrl: firstUrl(env.FRONTEND_URL, "http://localhost:5173"),
    backendPublicUrl: firstUrl(env.BACKEND_URL, `http://localhost:${env.PORT || 5000}`),
    cashfree: {
      appId,
      secretKey,
      environment:
        String(env.CASHFREE_ENVIRONMENT || "").trim().toUpperCase() === "PRODUCTION"
          ? "PRODUCTION"
          : "SANDBOX",
      configured: Boolean(appId && secretKey),
    },
    // An unpaid booking younger than this is reused for an identical request.
    pendingReuseMinutes: 20,
  };
};