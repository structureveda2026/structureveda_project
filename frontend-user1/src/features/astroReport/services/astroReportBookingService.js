/**
 * Client for the astro-report routes of the project's own backend
 * (`backend/src/modules/astroReport`, mounted at `/api/astro-report`).
 *
 * Flow:
 *   1. POST /bookings            -> backend validates again, stores a PENDING
 *                                   booking and creates the Cashfree order.
 *   2. Cashfree checkout opens   -> customer pays on Cashfree's page.
 *   3. Cashfree redirects back   -> /astro-report/payment-status?order_id=...
 *   4. GET  /bookings/:ref/status-> backend confirms the payment with Cashfree.
 *
 * Nothing here ever decides that a payment succeeded. Only the status endpoint
 * can say PAID, and only after the backend has verified it with Cashfree.
 *
 * Personal data is sent only in the request body and is never written to
 * localStorage / sessionStorage.
 */

const DEFAULT_API_BASE = "http://localhost:5000/api/astro-report";

/**
 * The astro report routes live in the SAME backend as the rest of the site
 * (`/api/astro-report`), so the base URL is derived from the site's existing
 * `VITE_API_URL` (e.g. https://api.example.com/api). Set
 * `VITE_ASTRO_REPORT_API_URL` only if you ever host it somewhere else.
 */
export const getApiBase = (
  env = typeof import.meta !== "undefined" ? import.meta.env : undefined,
) => {
  const explicit = env?.VITE_ASTRO_REPORT_API_URL;
  const siteApi = env?.VITE_API_URL;
  const base = explicit || (siteApi ? `${String(siteApi).replace(/\/+$/, "")}/astro-report` : DEFAULT_API_BASE);
  return String(base).replace(/\/+$/, "");
};

export const ORDER_REFERENCE_PATTERN = /^AR27-[0-9A-HJKMNP-TV-Z]{13}$/;

/** The backend says online payment isn't configured (no Cashfree keys yet). */
export class CheckoutNotConnectedError extends Error {
  constructor() {
    super("Astro report checkout is not connected yet.");
    this.name = "CheckoutNotConnectedError";
    this.code = "CHECKOUT_NOT_CONNECTED";
  }
}

export class BookingRequestError extends Error {
  constructor(message, { code = "REQUEST_FAILED", fields, httpStatus } = {}) {
    super(message);
    this.name = "BookingRequestError";
    this.code = code;
    this.fields = fields;
    this.httpStatus = httpStatus;
  }
}

const readJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const defaultLoadCashfree = async (mode) => {
  const { load } = await import("@cashfreepayments/cashfree-js");
  return load({ mode });
};

/**
 * Creates the booking, then opens Cashfree checkout.
 *
 * Resolves `{ redirecting: true }` once the browser is being sent to Cashfree
 * (the form stays locked), or `{ alreadyPaid: true }` if this exact booking was
 * already paid. Rejects with `CheckoutNotConnectedError` or `BookingRequestError`.
 *
 * `fetchImpl` / `loadCashfree` are injectable for tests.
 */
export const submitAstroReportBooking = async (
  payload,
  { fetchImpl = globalThis.fetch, loadCashfree = defaultLoadCashfree } = {},
) => {
  let response;
  try {
    response = await fetchImpl(`${getApiBase()}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new BookingRequestError(
      "We couldn't reach the server. Check your connection and try again.",
      { code: "NETWORK_ERROR" },
    );
  }

  const data = await readJson(response);

  if (response.status === 503 && data?.code === "PAYMENT_NOT_CONFIGURED") {
    throw new CheckoutNotConnectedError();
  }
  if (!response.ok || !data?.reference) {
    throw new BookingRequestError(data?.message || "We couldn't start your booking.", {
      code: data?.code || "REQUEST_FAILED",
      fields: data?.fields,
      httpStatus: response.status,
    });
  }

  if (data.status === "PAID") {
    // Same details were already paid for: show the confirmation instead of charging again.
    window.location.assign(`/astro-report/payment-status?order_id=${encodeURIComponent(data.reference)}`);
    return { alreadyPaid: true };
  }

  if (!data.paymentSessionId) {
    throw new BookingRequestError("Payment could not be started. Please try again.", {
      code: "NO_PAYMENT_SESSION",
    });
  }

  let cashfree;
  try {
    cashfree = await loadCashfree(data.cashfreeEnvironment === "PRODUCTION" ? "production" : "sandbox");
  } catch {
    throw new BookingRequestError("The payment gateway could not be loaded. Please try again.", {
      code: "GATEWAY_LOAD_FAILED",
    });
  }
  if (!cashfree) {
    throw new BookingRequestError("The payment gateway could not be loaded. Please try again.", {
      code: "GATEWAY_LOAD_FAILED",
    });
  }

  // Full-page redirect: Cashfree sends the customer back to the status page.
  cashfree.checkout({ paymentSessionId: data.paymentSessionId, redirectTarget: "_self" });
  return { redirecting: true };
};

/**
 * Fetches the public payment status for the page Cashfree returns to.
 * Resolves `{ status, amountInr, lastPaymentFailed?, ... }`; throws
 * `BookingRequestError` (code NOT_FOUND for unknown references).
 */
export const fetchBookingStatus = async (reference, { fetchImpl = globalThis.fetch } = {}) => {
  if (!ORDER_REFERENCE_PATTERN.test(String(reference))) {
    throw new BookingRequestError("Booking not found.", { code: "NOT_FOUND", httpStatus: 404 });
  }

  let response;
  try {
    response = await fetchImpl(`${getApiBase()}/bookings/${encodeURIComponent(reference)}/status`, {
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new BookingRequestError("We couldn't reach the server.", { code: "NETWORK_ERROR" });
  }

  const data = await readJson(response);
  if (!response.ok || !data?.status) {
    throw new BookingRequestError(data?.message || "Could not check your payment.", {
      code: data?.code || "REQUEST_FAILED",
      httpStatus: response.status,
    });
  }
  return data;
};