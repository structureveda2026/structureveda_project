import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  ADMIN_KEY,
  sequelize,
  startTestServer,
  validPayload,
} from "./helpers.js";
import { DEFAULT_SITE_CONTENT } from "../report/defaultContent.js";
import { reportDocumentSchema, siteContentSchema } from "../report/reportSchema.js";
import { SAMPLE_REPORT_DATA } from "../report/sampleReport.js";
import { arr, bool, deepMerge, describe as describeSchema, int, obj, oneOf, str, validate } from "../report/schemaKit.js";

const admin = { "x-admin-key": ADMIN_KEY };
let t;

before(async () => {
  t = await startTestServer();
});
after(async () => {
  await t.close();
});
beforeEach(async () => {
  await sequelize.query(
    "TRUNCATE astro_report_payment_events, astro_report_documents, astro_report_content, astro_report_bookings RESTART IDENTITY",
  );
});

/** Creates a booking through the real endpoint, optionally marks it paid. */
const makeBooking = async ({ paid = false, email = "anita@example.com" } = {}) => {
  const res = await t.request("/bookings", {
    method: "POST",
    body: validPayload({ customer: { fullName: "Anita Sharma", email, whatsapp: "+919876543210" } }),
  });
  assert.equal(res.status, 201);
  if (paid) await t.repo.markPaid(res.json.reference, { cfPaymentId: "1" });
  return res.json.reference;
};

const clone = (value) => JSON.parse(JSON.stringify(value));

/* ------------------------------------------------------------------ */
describe("schema toolkit", () => {
  const schema = obj({
    name: str({ min: 1, max: 5 }),
    age: int({ min: 1, max: 120, optional: true }),
    kind: oneOf(["a", "b"]),
    tags: arr(str({ min: 1, max: 3 }), { max: 2, optional: true }),
    nick: str({ nullable: true, optional: true }),
    on: bool({ optional: true }),
  });

  test("accepts valid input and returns a sanitised copy", () => {
    const { value, errors } = validate(schema, { name: "  Ann\u0000\tB ", kind: "a" });
    assert.deepEqual(errors, []);
    assert.deepEqual(value, { name: "Ann B", kind: "a" });
  });

  test("reports every problem with a readable path", () => {
    const { errors, value } = validate(schema, { name: "", age: 1.5, kind: "z", tags: ["toolong", "ok", "x"], extra: 1 });
    assert.equal(value, undefined);
    const byPath = Object.fromEntries(errors.map((e) => [e.path, e.message]));
    assert.ok(byPath.name && byPath.age && byPath.kind && byPath.tags && byPath.extra);
    assert.match(byPath.extra, /Unknown field/);
  });

  test("required, optional and nullable", () => {
    assert.ok(validate(schema, {}).errors.some((e) => e.path === "name"));
    assert.deepEqual(validate(schema, { name: "A", kind: "b", nick: null }).value, { name: "A", kind: "b", nick: null });
    assert.deepEqual(validate(schema, { name: "A", kind: "b", age: null }).value, { name: "A", kind: "b" });
  });

  test("wrong types are rejected, not coerced", () => {
    assert.ok(validate(schema, { name: 5, kind: "a" }).errors.length);
    assert.ok(validate(schema, { name: "A", kind: "a", age: "30" }).errors.length);
    assert.ok(validate(schema, { name: "A", kind: "a", on: "true" }).errors.length);
    assert.ok(validate(schema, "text").errors.length);
    assert.ok(validate(schema, [1]).errors.length);
  });

  test("describe() produces plain JSON a form builder can use", () => {
    const d = describeSchema(schema);
    assert.equal(d.type, "object");
    assert.equal(d.fields.name.maxLength, 5);
    assert.equal(d.fields.age.required, false);
    assert.deepEqual(d.fields.kind.values, ["a", "b"]);
    assert.equal(d.fields.tags.items.type, "string");
    assert.doesNotThrow(() => JSON.stringify(d));
  });

  test("deepMerge replaces arrays and merges objects", () => {
    assert.deepEqual(deepMerge({ a: { b: 1, c: 2 }, l: [1, 2] }, { a: { b: 9 }, l: [3] }), { a: { b: 9, c: 2 }, l: [3] });
  });
});

describe("built-in content is valid", () => {
  test("the sample report and default wording satisfy their own schemas", () => {
    assert.deepEqual(validate(reportDocumentSchema, SAMPLE_REPORT_DATA).errors, []);
    assert.deepEqual(validate(siteContentSchema, DEFAULT_SITE_CONTENT).errors, []);
  });

  test("sample matches the reference PDF's structure", () => {
    assert.equal(SAMPLE_REPORT_DATA.monthly.length, 12);
    assert.equal(SAMPLE_REPORT_DATA.yearly.sections.length, 8);
    assert.equal(SAMPLE_REPORT_DATA.dasha.mahadashas.length, 10);
    assert.equal(SAMPLE_REPORT_DATA.gems.rows.length, 9);
    assert.equal(SAMPLE_REPORT_DATA.gems.dashaWise.rows.length, 9);
    assert.ok(SAMPLE_REPORT_DATA.gems.dashaWise.rows.every((r) => r.values.length === 9));
    assert.equal(SAMPLE_REPORT_DATA.charts.placements.length, 9);
    // every full mahadasha spans its stated years (the first is only the balance at birth)
    for (const md of SAMPLE_REPORT_DATA.dasha.mahadashas.slice(1, -1)) {
      const span = Number(md.ends.slice(6)) - Number(md.starts.slice(6));
      assert.ok(Math.abs(span - md.years) <= 1, `${md.planet} ${span} vs ${md.years}`);
    }
  });

  test("dates must be real calendar dates", () => {
    const bad = clone(SAMPLE_REPORT_DATA);
    bad.dasha.mahadashas[1].ends = "31/02/2030";
    assert.ok(validate(reportDocumentSchema, bad).errors.some((e) => /calendar date/.test(e.message)));
    bad.dasha.mahadashas[1].ends = "3/11/2030";
    assert.ok(validate(reportDocumentSchema, bad).errors.length);
  });
});

/* ------------------------------------------------------------------ */
describe("public sample report", () => {
  test("is available without logging in and carries content + data", async () => {
    const res = await t.request("/sample");
    assert.equal(res.status, 200);
    assert.equal(res.json.report.data.cover.name, "Opal Robinson");
    assert.equal(res.json.report.content.brand.astrologerName, "Veda Structure Private Limited");
    assert.equal(res.json.report.meta.kind, "sample");
    assert.match(res.headers.get("cache-control"), /public/);
  });

  test("never exposes access tokens or booking data", async () => {
    const text = JSON.stringify((await t.request("/sample")).json).toLowerCase();
    for (const secret of ["accesstoken", "access_token", "booking", "paymentsession"]) assert.ok(!text.includes(secret), secret);
  });
});

describe("admin: sample report", () => {
  test("requires admin login", async () => {
    assert.equal((await t.request("/admin/sample")).status, 401);
    assert.equal((await t.request("/admin/sample", { method: "PUT", body: { data: SAMPLE_REPORT_DATA } })).status, 401);
    assert.equal((await t.request("/admin/sample", { method: "DELETE" })).status, 401);
  });

  test("starts from the built-in default, can be replaced, and can be reset", async () => {
    const first = await t.request("/admin/sample", { headers: admin });
    assert.equal(first.json.source, "default");
    assert.equal(first.json.version, 0);

    const edited = clone(SAMPLE_REPORT_DATA);
    edited.cover.name = "Priya Verma";
    const put = await t.request("/admin/sample", { method: "PUT", headers: admin, body: { data: edited } });
    assert.equal(put.status, 200);
    assert.equal(put.json.version, 1);
    assert.equal(put.json.source, "database");

    assert.equal((await t.request("/sample")).json.report.data.cover.name, "Priya Verma");

    const reset = await t.request("/admin/sample", { method: "DELETE", headers: admin });
    assert.equal(reset.json.source, "default");
    assert.equal((await t.request("/sample")).json.report.data.cover.name, "Opal Robinson");
  });

  test("rejects invalid data with a field-by-field list and stores nothing", async () => {
    const broken = clone(SAMPLE_REPORT_DATA);
    broken.cover.name = "";
    broken.charts.lagnaSign = 13;
    broken.monthly[0].paragraphs = "not a list";
    broken.surprise = true;
    const res = await t.request("/admin/sample", { method: "PUT", headers: admin, body: { data: broken } });
    assert.equal(res.status, 400);
    assert.equal(res.json.code, "VALIDATION_ERROR");
    const paths = res.json.errors.map((e) => e.path);
    for (const p of ["cover.name", "charts.lagnaSign", "monthly[0].paragraphs", "surprise"]) assert.ok(paths.includes(p), p);
    assert.equal((await t.request("/admin/sample", { headers: admin })).json.source, "default");
  });

  test("optimistic locking: a stale edit gets 409 and changes nothing", async () => {
    const a = await t.request("/admin/sample", { method: "PUT", headers: admin, body: { data: SAMPLE_REPORT_DATA, ifVersion: 0 } });
    assert.equal(a.json.version, 1);
    const stale = clone(SAMPLE_REPORT_DATA);
    stale.cover.name = "Stale Editor";
    const b = await t.request("/admin/sample", { method: "PUT", headers: admin, body: { data: stale, ifVersion: 0 } });
    assert.equal(b.status, 409);
    assert.equal(b.json.code, "VERSION_CONFLICT");
    assert.equal(b.json.currentVersion, 1);
    assert.equal((await t.request("/sample")).json.report.data.cover.name, "Opal Robinson");
    const ok = await t.request("/admin/sample", { method: "PUT", headers: admin, body: { data: stale, ifVersion: 1 } });
    assert.equal(ok.json.version, 2);
  });

  test("text is stored as plain text: control characters are stripped", async () => {
    const edited = clone(SAMPLE_REPORT_DATA);
    edited.cover.name = "Anita\u0000 \u0007Sharma";
    edited.yearly.overview = ["<img src=x onerror=alert(1)>"];
    const res = await t.request("/admin/sample", { method: "PUT", headers: admin, body: { data: edited } });
    assert.equal(res.status, 200);
    const stored = (await t.request("/sample")).json.report.data;
    assert.equal(stored.cover.name, "Anita Sharma");
    assert.equal(stored.yearly.overview[0], "<img src=x onerror=alert(1)>", "kept as inert text; the site renders text, never HTML");
  });
});

describe("admin: shared wording", () => {
  test("GET shows effective content and the defaults; PUT merges a partial change", async () => {
    const before1 = await t.request("/admin/content", { headers: admin });
    assert.equal(before1.json.source, "default");
    assert.equal(before1.json.content.brand.phone, "+919621340116");

    const put = await t.request("/admin/content", {
      method: "PUT",
      headers: admin,
      body: { content: { brand: { phone: "+91 98765 43210" }, chapters: { gems: { title: "Gemstone Guide" } } } },
    });
    assert.equal(put.status, 200);
    assert.equal(put.json.version, 1);
    assert.equal(put.json.content.brand.phone, "+91 98765 43210");
    assert.equal(put.json.content.brand.email, "support@vedastructure.com", "untouched fields keep their value");
    assert.equal(put.json.content.chapters.gems.title, "Gemstone Guide");
    assert.equal(put.json.content.chapters.gems.intro.length, 2, "intro paragraphs untouched");

    const pub = (await t.request("/sample")).json.report.content;
    assert.equal(pub.brand.phone, "+91 98765 43210");
    assert.equal(pub.chapters.gems.title, "Gemstone Guide");
  });

  test("validates (phone, email, website) and rejects unknown keys", async () => {
    const bad = (content) => t.request("/admin/content", { method: "PUT", headers: admin, body: { content } });
    assert.equal((await bad({ brand: { phone: "call me" } })).status, 400);
    assert.equal((await bad({ brand: { email: "nope" } })).status, 400);
    assert.equal((await bad({ brand: { website: "javascript:alert(1)" } })).status, 400);
    assert.equal((await bad({ brand: { surprise: 1 } })).status, 400);
    assert.equal((await bad("text")).status, 400);
    assert.equal((await t.request("/admin/content", { headers: admin })).json.source, "default");
  });

  test("lists can be replaced wholesale; reset restores the defaults", async () => {
    await t.request("/admin/content", { method: "PUT", headers: admin, body: { content: { brand: { services: ["Astrology", "Vastu"] } } } });
    assert.deepEqual((await t.request("/admin/content", { headers: admin })).json.content.brand.services, ["Astrology", "Vastu"]);
    const reset = await t.request("/admin/content", { method: "DELETE", headers: admin });
    assert.equal(reset.json.content.brand.services.length, 6);
    assert.equal(reset.json.source, "default");
  });

  test("version conflicts are detected", async () => {
    await t.request("/admin/content", { method: "PUT", headers: admin, body: { content: { brand: { name: "One" } } } });
    const stale = await t.request("/admin/content", { method: "PUT", headers: admin, body: { content: { brand: { name: "Two" } }, ifVersion: 0 } });
    assert.equal(stale.status, 409);
    assert.equal((await t.request("/admin/content", { headers: admin })).json.content.brand.name, "One");
  });

  test("requires admin login", async () => {
    assert.equal((await t.request("/admin/content")).status, 401);
    assert.equal((await t.request("/admin/report-schema")).status, 401);
  });
});

describe("admin: report schema (for building the admin panel)", () => {
  test("describes the report document, shared wording and the allowed values", async () => {
    const res = await t.request("/admin/report-schema", { headers: admin });
    assert.equal(res.status, 200);
    assert.equal(res.json.document.type, "object");
    assert.ok(res.json.document.fields.cover.fields.name.maxLength > 0);
    assert.equal(res.json.document.fields.monthly.maxItems, 12);
    assert.ok(res.json.siteContent.fields.brand.fields.phone.pattern);
    assert.deepEqual(res.json.enums.planetCodes, ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke"]);
    assert.ok(res.json.enums.sectionIcons.includes("travel"));
  });
});

/* ------------------------------------------------------------------ */
describe("a customer's report: admin lifecycle", () => {
  test("a new booking comes with a valid pre-filled draft suggestion", async () => {
    const ref = await makeBooking({ paid: true });
    const res = await t.request(`/admin/reports/${ref}`, { headers: admin });
    assert.equal(res.status, 200);
    assert.equal(res.json.report, null);
    assert.equal(res.json.booking.customer.fullName, "Anita Sharma");
    assert.equal(res.json.suggestion.cover.name, "Anita Sharma");
    assert.equal(res.json.suggestion.cover.birthDateLine, "12 Mar 1994");
    assert.equal(res.json.suggestion.cover.birthTimeLine, "06:45 AM");
    assert.equal(res.json.suggestion.cover.place, "Varanasi");
    assert.deepEqual(validate(reportDocumentSchema, res.json.suggestion).errors, [], "the suggestion can be saved as-is");
  });

  test("save -> edit -> version conflict", async () => {
    const ref = await makeBooking({ paid: true });
    const draft = (await t.request(`/admin/reports/${ref}`, { headers: admin })).json.suggestion;

    const v1 = await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data: draft } });
    assert.equal(v1.status, 200);
    assert.equal(v1.json.report.version, 1);
    assert.equal(v1.json.report.status, "DRAFT");

    const edited = { ...draft, favourable: { rows: [{ label: "Lucky No.", value: "9", kind: "numbers" }] } };
    const v2 = await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data: edited, ifVersion: 1 } });
    assert.equal(v2.json.report.version, 2);

    const stale = await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data: draft, ifVersion: 1 } });
    assert.equal(stale.status, 409);
    assert.equal(stale.json.currentVersion, 2);
  });

  test("invalid report data is rejected with paths", async () => {
    const ref = await makeBooking({ paid: true });
    const res = await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data: { cover: { name: "" } } } });
    assert.equal(res.status, 400);
    assert.ok(res.json.errors.some((e) => e.path === "cover.name"));
    assert.ok(res.json.errors.some((e) => e.path === "cover.birthDateLine"));
  });

  test("unknown / malformed references are 404", async () => {
    assert.equal((await t.request("/admin/reports/AR27-AAAAAAAAAAAAA", { headers: admin })).status, 404);
    assert.equal((await t.request("/admin/reports/not-a-reference", { headers: admin })).status, 404);
    assert.equal((await t.request("/admin/reports/AR27-AAAAAAAAAAAAA", { method: "PUT", headers: admin, body: { data: SAMPLE_REPORT_DATA } })).status, 404);
  });

  test("cannot publish without a saved report, or before payment", async () => {
    const paid = await makeBooking({ paid: true });
    const none = await t.request(`/admin/reports/${paid}/publish`, { method: "POST", headers: admin });
    assert.equal(none.status, 409);
    assert.equal(none.json.code, "NO_REPORT");

    const unpaid = await makeBooking({ email: "other@example.com" });
    await t.request(`/admin/reports/${unpaid}`, { method: "PUT", headers: admin, body: { data: SAMPLE_REPORT_DATA } });
    const early = await t.request(`/admin/reports/${unpaid}/publish`, { method: "POST", headers: admin });
    assert.equal(early.status, 409);
    assert.equal(early.json.code, "NOT_PAID");
  });

  test("publish gives an unguessable private link; unpublish/republish keep the same link", async () => {
    const ref = await makeBooking({ paid: true });
    await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data: SAMPLE_REPORT_DATA } });

    const pub = await t.request(`/admin/reports/${ref}/publish`, { method: "POST", headers: admin });
    assert.equal(pub.status, 200);
    assert.equal(pub.json.report.status, "PUBLISHED");
    assert.match(pub.json.report.accessToken, /^[A-Za-z0-9_-]{43}$/);
    assert.equal(pub.json.report.reportUrl, `http://localhost:5173/astro-report/report/${pub.json.report.accessToken}`);
    const token = pub.json.report.accessToken;

    assert.equal((await t.request(`/admin/reports/${ref}/unpublish`, { method: "POST", headers: admin })).json.report.status, "DRAFT");
    assert.equal((await t.request(`/admin/reports/${ref}/publish`, { method: "POST", headers: admin })).json.report.accessToken, token);
  });

  test("delete removes the report; a second delete is 404", async () => {
    const ref = await makeBooking({ paid: true });
    await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data: SAMPLE_REPORT_DATA } });
    assert.equal((await t.request(`/admin/reports/${ref}`, { method: "DELETE", headers: admin })).status, 200);
    assert.equal((await t.request(`/admin/reports/${ref}`, { method: "DELETE", headers: admin })).status, 404);
    assert.equal((await t.request(`/admin/reports/${ref}`, { headers: admin })).json.report, null);
  });

  test("oversized bodies are refused", async () => {
    const ref = await makeBooking({ paid: true });
    const res = await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data: SAMPLE_REPORT_DATA, pad: "x".repeat(450_000) } });
    assert.equal(res.status, 413);
  });

  test("the booking list shows each booking's report status", async () => {
    const a = await makeBooking({ paid: true });
    await makeBooking({ email: "b@example.com" });
    await t.request(`/admin/reports/${a}`, { method: "PUT", headers: admin, body: { data: SAMPLE_REPORT_DATA } });
    const list = (await t.request("/admin/bookings", { headers: admin })).json.bookings;
    const withReport = list.find((b) => b.reference === a);
    const without = list.find((b) => b.reference !== a);
    assert.deepEqual(withReport.report, { status: "DRAFT", version: 1 });
    assert.equal(without.report, null);
  });

  test("requires admin login", async () => {
    const ref = await makeBooking({ paid: true });
    for (const [method, path] of [["GET", `/admin/reports/${ref}`], ["PUT", `/admin/reports/${ref}`], ["POST", `/admin/reports/${ref}/publish`], ["POST", `/admin/reports/${ref}/unpublish`], ["DELETE", `/admin/reports/${ref}`]]) {
      assert.equal((await t.request(path, { method })).status, 401, `${method} ${path}`);
    }
  });
});

describe("a customer opens their report", () => {
  const publishNew = async (opts) => {
    const ref = await makeBooking({ paid: true, ...opts });
    const data = clone(SAMPLE_REPORT_DATA);
    data.cover.name = "Anita Sharma";
    await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data } });
    const pub = await t.request(`/admin/reports/${ref}/publish`, { method: "POST", headers: admin });
    return { ref, token: pub.json.report.accessToken };
  };

  test("the private link returns the report, uncached and unindexed", async () => {
    const { token, ref } = await publishNew();
    const res = await t.request(`/reports/${token}`);
    assert.equal(res.status, 200);
    assert.equal(res.json.report.data.cover.name, "Anita Sharma");
    assert.equal(res.json.report.content.brand.name, "Veda Structure");
    assert.equal(res.json.report.meta.reference, ref);
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.match(res.headers.get("x-robots-tag"), /noindex/);
  });

  test("an unpublished, unknown or malformed link is just a 404", async () => {
    const { token, ref } = await publishNew();
    await t.request(`/admin/reports/${ref}/unpublish`, { method: "POST", headers: admin });
    assert.equal((await t.request(`/reports/${token}`)).status, 404);
    assert.equal((await t.request(`/reports/${"A".repeat(43)}`)).status, 404);
    for (const bad of ["short", "../../etc/passwd", "1' OR '1'='1", "A".repeat(44)]) {
      assert.equal((await t.request(`/reports/${encodeURIComponent(bad)}`)).status, 404, bad);
    }
  });

  test("a report is not shown if its booking is not paid", async () => {
    const { token, ref } = await publishNew();
    await sequelize.query("UPDATE astro_report_bookings SET status = 'PENDING_PAYMENT' WHERE reference = $1", { bind: [ref] });
    assert.equal((await t.request(`/reports/${token}`)).status, 404);
  });

  test("edits by the admin show up immediately on the live link", async () => {
    const { token, ref } = await publishNew();
    const data = clone(SAMPLE_REPORT_DATA);
    data.cover.name = "Anita Sharma";
    data.yearly.overview = ["Updated by the admin."];
    await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data } });
    assert.deepEqual((await t.request(`/reports/${token}`)).json.report.data.yearly.overview, ["Updated by the admin."]);
  });

  test("look-up by reference + email says where the report is, and gives the link only when ready", async () => {
    const ref = await makeBooking({ paid: true });
    const body = { reference: ref.toLowerCase(), email: "  ANITA@Example.com " };

    const early = await t.request("/reports/lookup", { method: "POST", body });
    assert.equal(early.status, 200);
    assert.equal(early.json.status, "PAID");
    assert.equal(early.json.reportReady, false);
    assert.equal(early.json.reportPath, null);

    await t.request(`/admin/reports/${ref}`, { method: "PUT", headers: admin, body: { data: SAMPLE_REPORT_DATA } });
    assert.equal((await t.request("/reports/lookup", { method: "POST", body })).json.reportReady, false, "a draft is not ready");

    const pub = await t.request(`/admin/reports/${ref}/publish`, { method: "POST", headers: admin });
    const ready = await t.request("/reports/lookup", { method: "POST", body });
    assert.equal(ready.json.reportReady, true);
    assert.equal(ready.json.reportPath, `/astro-report/report/${pub.json.report.accessToken}`);
    // the page path is /astro-report/report/<token>; the API path is /reports/<token>
    const token = ready.json.reportPath.split("/").pop();
    assert.equal((await t.request(`/reports/${token}`)).status, 200);
  });

  test("look-up never confirms whether a reference exists: every mismatch is the same 404", async () => {
    const ref = await makeBooking({ paid: true });
    const cases = [
      { reference: ref, email: "someone.else@example.com" },
      { reference: "AR27-AAAAAAAAAAAAA", email: "anita@example.com" },
      { reference: "garbage", email: "anita@example.com" },
      { reference: ref },
      { reference: 5, email: 5 },
      {},
    ];
    const answers = [];
    for (const body of cases) {
      const res = await t.request("/reports/lookup", { method: "POST", body });
      assert.equal(res.status, 404);
      answers.push(JSON.stringify(res.json));
    }
    assert.equal(new Set(answers).size, 1, "identical response for every kind of mismatch");
  });

  test("look-up for an unpaid booking reports its status but offers no report", async () => {
    const ref = await makeBooking({});
    const res = await t.request("/reports/lookup", { method: "POST", body: { reference: ref, email: "anita@example.com" } });
    assert.equal(res.json.status, "PENDING_PAYMENT");
    assert.equal(res.json.reportReady, false);
  });
});