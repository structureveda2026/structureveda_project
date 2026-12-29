/** Run with: node --test src/features/astroReport/report/services/astroReportReportService.test.js */
import test from "node:test";
import assert from "node:assert/strict";

import { fetchReportByToken, fetchSampleReport, lookupReport } from "./astroReportReportService.js";

const reply = (status, body) => async () => ({ status, ok: status >= 200 && status < 300, json: async () => body });

test("sample: returns the report object", async () => {
  const report = await fetchSampleReport({ fetchImpl: reply(200, { success: true, report: { data: { x: 1 }, content: {}, meta: {} } }) });
  assert.deepEqual(report.data, { x: 1 });
});

test("token is URL-encoded and 404 becomes NOT_FOUND", async () => {
  const calls = [];
  await assert.rejects(
    fetchReportByToken("a/b c", { fetchImpl: async (url) => (calls.push(url), reply(404, { code: "NOT_FOUND", message: "Report not found." })()) }),
    (e) => e.code === "NOT_FOUND" && e.httpStatus === 404,
  );
  assert.match(calls[0], /\/reports\/a%2Fb%20c$/);
});

test("lookup posts reference and email as JSON", async () => {
  let seen;
  const result = await lookupReport(
    { reference: "AR27-X", email: "a@b.co" },
    { fetchImpl: async (url, options) => ((seen = { url, options }), reply(200, { found: true, reportReady: true })()) },
  );
  assert.equal(result.reportReady, true);
  assert.equal(seen.options.method, "POST");
  assert.deepEqual(JSON.parse(seen.options.body), { reference: "AR27-X", email: "a@b.co" });
  assert.equal(seen.options.headers["Content-Type"], "application/json");
});

test("429 and network failures are friendly, typed errors", async () => {
  await assert.rejects(lookupReport({}, { fetchImpl: reply(429, { message: "x" }) }), (e) => e.code === "RATE_LIMITED");
  await assert.rejects(fetchSampleReport({ fetchImpl: async () => { throw new TypeError("offline"); } }), (e) => e.code === "NETWORK_ERROR");
  await assert.rejects(fetchSampleReport({ fetchImpl: async () => ({ status: 500, ok: false, json: async () => { throw new Error("html"); } }) }), (e) => e.code === "REQUEST_FAILED");
});