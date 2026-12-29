import { BookingRequestError, getApiBase } from "../../services/astroReportBookingService.js";

/**
 * Client for the report endpoints of the astro-report backend module.
 * Every call returns plain data or throws `BookingRequestError` with a `code`:
 * NOT_FOUND, RATE_LIMITED, NETWORK_ERROR or REQUEST_FAILED.
 */

const request = async (path, { fetchImpl = globalThis.fetch, ...options } = {}) => {
  let response;
  try {
    response = await fetchImpl(`${getApiBase()}${path}`, {
      ...options,
      headers: { Accept: "application/json", ...(options.body ? { "Content-Type": "application/json" } : {}) },
    });
  } catch {
    throw new BookingRequestError("We couldn't reach the server. Check your connection and try again.", {
      code: "NETWORK_ERROR",
    });
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    /* not JSON */
  }

  if (response.status === 429) {
    throw new BookingRequestError("Too many attempts. Please wait a minute and try again.", {
      code: "RATE_LIMITED",
      httpStatus: 429,
    });
  }
  if (!response.ok || !data) {
    throw new BookingRequestError(data?.message || "Something went wrong.", {
      code: data?.code || "REQUEST_FAILED",
      httpStatus: response.status,
    });
  }
  return data;
};

/** The public sample report: { content, data, meta }. */
export const fetchSampleReport = async (options) => (await request("/sample", options)).report;

/** A customer's private report, by the token in their link. */
export const fetchReportByToken = async (token, options) =>
  (await request(`/reports/${encodeURIComponent(token)}`, options)).report;

/** reference + email -> { status, reportReady, reportPath, ... } */
export const lookupReport = async ({ reference, email }, options) =>
  request("/reports/lookup", { method: "POST", body: JSON.stringify({ reference, email }), ...options });