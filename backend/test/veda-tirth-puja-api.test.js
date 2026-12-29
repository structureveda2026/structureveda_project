import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import express from "express";
import { Op } from "sequelize";
import { createPujaRouters } from "../src/modules/veda-tirth/puja/puja.routes.js";
import catalogue from "../src/modules/veda-tirth/puja/puja.catalogue.json" with { type: "json" };
import { quoteBooking, validateBooking, validateOffering } from "../src/modules/veda-tirth/puja/puja.validation.js";

const offering = catalogue.offerings.find((row) => row.destination === "kashi" && row.pujaType === "standard");
const addon = catalogue.addons.find((row) => row.destination === offering.destination);
const booking = {
  pujaSlug: offering.slug, packageId: offering.packages[0].id, mode: "in-person",
  pujaDate: "2099-05-01", slot: "morning", devoteeName: "Test Devotee",
  devoteePhone: "9000000000", wish: "Sarva Kalyan / General",
  attendeeCount: 2, addonIds: [addon.id],
};

test("catalogue and booking validation match the source offering and calculate the quote", () => {
  for (const row of catalogue.offerings) {
    assert.equal(validateOffering(row).slug, row.slug);
  }
  const pkg = offering.packages[0];
  const expected = (pkg.inPersonPrice ?? Math.round((pkg.price * 1.35) / 100) * 100 + 100) + addon.price;
  const quote = quoteBooking(validateBooking({ ...booking, amount: 1, paymentStatus: "paid" }), offering, catalogue.addons);
  assert.equal(quote.total, expected);
  assert.throws(() => validateBooking({ ...booking, pujaDate: "2099-02-30" }), /calendar date/);
  assert.throws(() => validateBooking({ ...booking, addonIds: [addon.id, addon.id] }), /duplicate/);
  assert.throws(() => validateBooking({ ...booking, attendeeCount: 21 }), /whole number/);
  assert.throws(() => quoteBooking(
    validateBooking({ ...booking, mode: "online" }), { ...offering, includesPrasad: true }, catalogue.addons,
  ), /delivery details/);
  assert.throws(() => quoteBooking(
    validateBooking({ ...booking, addonIds: ["absent"] }), offering, catalogue.addons,
  ), /unavailable/);
  assert.throws(() => quoteBooking(
    validateBooking(booking), offering, catalogue.addons, new Date("2099-05-01T02:30:00Z"),
  ), /available date/);
  assert.throws(() => quoteBooking(
    validateBooking(booking), { ...offering, pujaType: "pitru" }, catalogue.addons,
  ), /Ancestor details/);
  assert.throws(() => quoteBooking(
    validateBooking(booking), { ...offering, pujaType: "dosh" }, catalogue.addons,
  ), /birth date and place/);
});

function fixtures() {
  function row(data) {
    return { ...data, async update(changes) { return Object.assign(this, changes); } };
  }
  const draft = catalogue.offerings.find((item) => item.slug !== offering.slug);
  const offerings = [
    row({ id: randomUUID(), slug: offering.slug, status: "published", destination: offering.destination, content: offering }),
    row({ id: randomUUID(), slug: draft.slug, status: "draft", destination: draft.destination, content: draft }),
  ];
  const bookings = [];
  const matches = (item, where) => Reflect.ownKeys(where).every((key) => {
    const val = where[key];
    if (key === Op.or) return val.some((condition) => matches(item, condition));
    if (key === Op.not) return !matches(item, val);
    if (key === "request") return Object.entries(val[Op.contains]).every(([field, value]) => item.request[field] === value);
    const fieldValue = key.split(".").reduce((obj, field) => obj[field], item);
    if (val?.[Op.iLike]) {
      const term = val[Op.iLike].slice(1, -1).replace(/\\([\\%_])/g, "$1");
      return fieldValue.toLowerCase().includes(term.toLowerCase());
    }
    return fieldValue === val;
  });
  const model = (rows) => ({
    findByPk: async (id) => rows.find((item) => item.id === id),
    findOne: async ({ where }) => rows.find((item) => matches(item, where)),
    findAndCountAll: async ({ where, offset, limit }) => {
      const filtered = rows.filter((item) => matches(item, where));
      return { count: filtered.length, rows: filtered.slice(offset, offset + limit) };
    },
    create: async (values) => {
      const created = row({ id: randomUUID(), status: "draft", ...values });
      rows.push(created);
      return created;
    },
    findOrCreate: async ({ where, defaults }) => {
      const found = rows.find((item) => matches(item, where));
      if (found) return [found, false];
      const created = row({ id: randomUUID(), status: "requested", createdAt: new Date(), ...where, ...defaults });
      rows.push(created);
      return [created, true];
    },
  });
  return {
    draft,
    models: {
      Offering: model(offerings),
      Booking: model(bookings),
      database: { transaction: async (callback) => callback({}) },
    },
  };
}

test("public and admin routes enforce visibility, idempotency and booking transitions", async (t) => {
  const { draft, models } = fixtures();
  const { publicRouter, adminRouter } = createPujaRouters({
    ...models,
    adminGuard: [(req, res, next) => req.get("Authorization") === "test-admin"
      ? next() : res.sendStatus(401)],
  });
  const app = express();
  app.use(express.json());
  app.use("/public", publicRouter);
  app.use("/admin", adminRouter);
  app.use("/real-admin", createPujaRouters(models).adminRouter);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const host = `http://127.0.0.1:${server.address().port}`;
  const get = (path) => fetch(host + path, { headers: { Authorization: "test-admin" } });
  const send = (path, method, body, extra = {}) => fetch(host + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "test-admin", ...extra },
    body: JSON.stringify(body),
  });
  assert.equal((await fetch(host + "/admin/bookings")).status, 401);
  const unauthorized = await fetch(host + "/real-admin/bookings");
  assert.ok([401, 503].includes(unauthorized.status));
  assert.equal((await get("/public/" + draft.slug)).status, 404);
  const listed = await (await get("/public")).json();
  assert.equal(listed.data.total, 1);
  assert.equal((await get("/public?limit=999")).status, 400);
  assert.equal((await send("/public/bookings", "POST", booking)).status, 400);
  const key = { "Idempotency-Key": randomUUID() };
  const response = await send("/public/bookings", "POST", { ...booking, amount: 1, paymentStatus: "paid" }, key);
  assert.equal(response.status, 201);
  const { data: receipt } = await response.json();
  assert.ok(receipt.amount > 1);
  assert.equal(receipt.paymentStatus, "pending");
  assert.equal(receipt.devoteePhone, undefined);
  const retry = await send("/public/bookings", "POST", booking, key);
  assert.equal(retry.status, 200);
  assert.equal((await retry.json()).data.bookingId, receipt.bookingId);
  const conflict = await send("/public/bookings", "POST", { ...booking, devoteeName: "Different Name" }, key);
  assert.equal(conflict.status, 409);
  const statusPath = `/admin/bookings/${receipt.bookingId}/status`;
  assert.equal((await send(statusPath, "PATCH", { status: "completed" })).status, 409);
  assert.equal((await send(statusPath, "PATCH", { status: "confirmed" })).status, 200);
  assert.equal((await send(statusPath, "PATCH", { status: "completed" })).status, 200);
  assert.equal((await send(statusPath, "PATCH", { status: "confirmed" })).status, 409);
  const detail = await get(`/admin/bookings/${receipt.bookingId}`);
  assert.equal(detail.headers.get("cache-control"), "no-store");
  assert.equal((await detail.json()).data.request.devoteePhone, booking.devoteePhone);
  const created = await send("/admin", "POST", { ...offering, slug: "new-test-puja", status: "published" });
  assert.equal(created.status, 201);
  const { data: row } = await created.json();
  assert.equal(row.status, "draft");
  assert.equal((await get("/public/" + row.slug)).status, 404);
  assert.equal((await send(`/admin/${row.recordId}/status`, "PATCH", { status: "published" })).status, 200);
  assert.equal((await get("/public/" + row.slug)).status, 200);

  const enquiry = {
    pujaSlug: offering.slug, devoteeName: "Enquiry Test", devoteePhone: "9000000000",
    pujaDate: "2099-03-01", message: "Please share availability.",
  };
  const enquiryKey = { "Idempotency-Key": randomUUID() };
  assert.equal((await send("/public/enquiries", "POST", { ...enquiry, devoteePhone: "123" }, enquiryKey)).status, 400);
  const enquiryResponse = await send("/public/enquiries", "POST", enquiry, enquiryKey);
  assert.equal(enquiryResponse.status, 201);
  const { data: enquiryReceipt } = await enquiryResponse.json();
  assert.equal(enquiryReceipt.status, "requested");
  assert.equal(enquiryReceipt.amount, undefined);
  assert.equal(enquiryReceipt.paymentStatus, undefined);
  const enquiryRetry = await send("/public/enquiries", "POST", enquiry, enquiryKey);
  assert.equal(enquiryRetry.status, 200);
  assert.equal((await enquiryRetry.json()).data.enquiryId, enquiryReceipt.enquiryId);
  const enquiryDetail = await get(`/admin/bookings/${enquiryReceipt.enquiryId}`);
  const { data: shownInAdmin } = await enquiryDetail.json();
  assert.equal(shownInAdmin.kind, "enquiry");
  assert.equal(shownInAdmin.amount, null);
  assert.equal(shownInAdmin.paymentStatus, undefined);
  assert.equal(shownInAdmin.request.message, enquiry.message);
  assert.equal(shownInAdmin.request.devoteePhone, enquiry.devoteePhone);
  const enquiries = await (await get("/admin/bookings?kind=enquiry")).json();
  assert.deepEqual(enquiries.data.items.map(({ bookingId }) => bookingId), [enquiryReceipt.enquiryId]);

  const phone = encodeURIComponent("+91 (90000) 00000");
  const bookingMatches = await (await get("/admin/bookings?kind=booking&status=completed&search=" + phone)).json();
  assert.deepEqual(bookingMatches.data.items.map(({ bookingId }) => bookingId), [receipt.bookingId]);
  const enquiryMatches = await (await get("/admin/bookings?kind=enquiry&search=" + phone)).json();
  assert.equal(enquiryMatches.data.total, 1);
  const byId = await (await get("/admin/bookings?search=" + receipt.bookingId.toUpperCase())).json();
  assert.equal(byId.data.items[0].bookingId, receipt.bookingId);
  const wrongKind = await (await get("/admin/bookings?kind=enquiry&search=" + receipt.bookingId)).json();
  assert.equal(wrongKind.data.total, 0);
  assert.equal((await get("/admin/bookings?search=90000")).status, 400);

  for (const term of [offering.title, offering.temple]) {
    const query = new URLSearchParams({ search: term.toUpperCase(), status: "published", destination: offering.destination, limit: "1" });
    const matches = await (await get("/admin?" + query)).json();
    assert.equal(matches.data.items[0].slug, offering.slug);
    assert.equal(matches.data.total, 2);
  }
  const literalWildcard = await (await get("/admin?search=%25")).json();
  assert.equal(literalWildcard.data.total, 0);
});
