/**
 * Run with:  node --test src/features/astroReport/services/astroReportBookingService.test.js
 * Uses injected fetch / Cashfree loader, so nothing touches the network.
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  BookingRequestError,
  CheckoutNotConnectedError,
  fetchBookingStatus,
  getApiBase,
  submitAstroReportBooking,
} from "./astroReportBookingService.js";

const REF = "AR27-7K2M9Q4XT8B3D";
const payload = { productId: "annual-astrology-report-2027", customer: { fullName: "Anita" } };

const jsonResponse = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });
const fakeFetch = (response, calls = []) => async (url, options) => {
  calls.push({ url, options });
  if (response instanceof Error) throw response;
  return response;
};

test("API base: derived from the site's VITE_API_URL, with an optional override", () => {
  assert.equal(getApiBase({}), "http://localhost:5000/api/astro-report");
  assert.equal(getApiBase({ VITE_API_URL: "https://api.example.com/api" }), "https://api.example.com/api/astro-report");
  assert.equal(getApiBase({ VITE_API_URL: "https://api.example.com/api/" }), "https://api.example.com/api/astro-report");
  assert.equal(
    getApiBase({ VITE_API_URL: "https://api.example.com/api", VITE_ASTRO_REPORT_API_URL: "https://other.example.com/x/" }),
    "https://other.example.com/x",
  );
});

test("creates the booking, then opens Cashfree checkout with the session", async () => {
  const calls = [];
  const checkoutCalls = [];
  const loadModes = [];
  const result = await submitAstroReportBooking(payload, {
    fetchImpl: fakeFetch(
      jsonResponse(201, { reference: REF, status: "PENDING_PAYMENT", paymentSessionId: "sess_123", cashfreeEnvironment: "SANDBOX" }),
      calls,
    ),
    loadCashfree: async (mode) => {
      loadModes.push(mode);
      return { checkout: (args) => checkoutCalls.push(args) };
    },
  });

  assert.deepEqual(result, { redirecting: true });
  assert.equal(calls[0].url, "http://localhost:5000/api/astro-report/bookings");
  assert.equal(calls[0].options.method, "POST");
  assert.deepEqual(JSON.parse(calls[0].options.body), payload);
  assert.deepEqual(loadModes, ["sandbox"]);
  assert.deepEqual(checkoutCalls, [{ paymentSessionId: "sess_123", redirectTarget: "_self" }]);
});

test("uses production mode only when the backend says PRODUCTION", async () => {
  const modes = [];
  await submitAstroReportBooking(payload, {
    fetchImpl: fakeFetch(jsonResponse(201, { reference: REF, paymentSessionId: "s", cashfreeEnvironment: "PRODUCTION" })),
    loadCashfree: async (mode) => {
      modes.push(mode);
      return { checkout: () => {} };
    },
  });
  assert.deepEqual(modes, ["production"]);
});

test("503 PAYMENT_NOT_CONFIGURED becomes CheckoutNotConnectedError (honest notice)", async () => {
  await assert.rejects(
    submitAstroReportBooking(payload, {
      fetchImpl: fakeFetch(jsonResponse(503, { code: "PAYMENT_NOT_CONFIGURED", message: "x" })),
      loadCashfree: async () => assert.fail("must not open checkout"),
    }),
    (error) => error instanceof CheckoutNotConnectedError && error.code === "CHECKOUT_NOT_CONNECTED",
  );
});

test("server validation errors surface as BookingRequestError with fields", async () => {
  await assert.rejects(
    submitAstroReportBooking(payload, {
      fetchImpl: fakeFetch(jsonResponse(400, { code: "VALIDATION_ERROR", message: "Some details are invalid.", fields: { email: "bad" } })),
    }),
    (error) =>
      error instanceof BookingRequestError &&
      error.code === "VALIDATION_ERROR" &&
      error.fields.email === "bad" &&
      error.httpStatus === 400,
  );
});

test("network failure is a friendly retryable error", async () => {
  await assert.rejects(
    submitAstroReportBooking(payload, { fetchImpl: fakeFetch(new TypeError("Failed to fetch")) }),
    (error) => error.code === "NETWORK_ERROR" && /connection/i.test(error.message),
  );
});

test("non-JSON / 500 responses are handled without crashing", async () => {
  const broken = { status: 500, ok: false, json: async () => { throw new SyntaxError("not json"); } };
  await assert.rejects(
    submitAstroReportBooking(payload, { fetchImpl: fakeFetch(broken) }),
    (error) => error instanceof BookingRequestError && error.httpStatus === 500,
  );
});

test("a response with no payment session never opens checkout", async () => {
  await assert.rejects(
    submitAstroReportBooking(payload, {
      fetchImpl: fakeFetch(jsonResponse(201, { reference: REF, status: "PENDING_PAYMENT" })),
      loadCashfree: async () => assert.fail("must not open checkout"),
    }),
    (error) => error.code === "NO_PAYMENT_SESSION",
  );
});

test("Cashfree SDK failing to load is reported, not swallowed", async () => {
  await assert.rejects(
    submitAstroReportBooking(payload, {
      fetchImpl: fakeFetch(jsonResponse(201, { reference: REF, paymentSessionId: "s", cashfreeEnvironment: "SANDBOX" })),
      loadCashfree: async () => { throw new Error("offline"); },
    }),
    (error) => error.code === "GATEWAY_LOAD_FAILED",
  );
});

test("fetchBookingStatus validates the reference before calling the network", async () => {
  const calls = [];
  await assert.rejects(
    fetchBookingStatus("not-a-ref", { fetchImpl: fakeFetch(jsonResponse(200, {}), calls) }),
    (error) => error.code === "NOT_FOUND",
  );
  await assert.rejects(fetchBookingStatus("../../etc/passwd", { fetchImpl: fakeFetch(jsonResponse(200, {}), calls) }));
  assert.equal(calls.length, 0);
});

test("fetchBookingStatus returns the backend status", async () => {
  const calls = [];
  const result = await fetchBookingStatus(REF, {
    fetchImpl: fakeFetch(jsonResponse(200, { reference: REF, status: "PAID", amountInr: 149 }), calls),
  });
  assert.equal(result.status, "PAID");
  assert.equal(calls[0].url, `http://localhost:5000/api/astro-report/bookings/${REF}/status`);
});

test("fetchBookingStatus maps 404 and network errors", async () => {
  await assert.rejects(
    fetchBookingStatus(REF, { fetchImpl: fakeFetch(jsonResponse(404, { code: "NOT_FOUND", message: "Booking not found." })) }),
    (error) => error.code === "NOT_FOUND",
  );
  await assert.rejects(
    fetchBookingStatus(REF, { fetchImpl: fakeFetch(new TypeError("offline")) }),
    (error) => error.code === "NETWORK_ERROR",
  );
});