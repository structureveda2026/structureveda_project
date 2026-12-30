/**
 * Runs against a THROWAWAY PostgreSQL database: it drops and recreates tables.
 *   node --test src/modules/dashboard/tests/dashboard.test.js
 * TEST_DB_NAME (default veda_dashboard_test), TEST_DB_HOST / _PORT / _USER / _PASSWORD
 */
import assert from "node:assert/strict";
import { after, before, test } from "node:test";

process.env.DB_NAME = process.env.TEST_DB_NAME || "veda_dashboard_test";
process.env.DB_HOST = process.env.TEST_DB_HOST || "127.0.0.1";
process.env.DB_PORT = process.env.TEST_DB_PORT || "5544";
process.env.DB_USER = process.env.TEST_DB_USER || "postgres";
process.env.DB_PASSWORD = process.env.TEST_DB_PASSWORD ?? "";
process.env.JWT_SECRET = "dashboard-test-jwt-secret-0123456789abcd";
if (!/test/i.test(process.env.DB_NAME)) throw new Error("Refusing to run on a database without 'test' in its name.");

const { default: express } = await import("express");
const { default: jwt } = await import("jsonwebtoken");
const { default: sequelize } = await import("../../../config/database.js");
const { default: User } = await import("../../../models/userModel.js");
const { default: Ritual } = await import("../../../models/ritualBookingModel.js");
const { default: Consultation } = await import("../../../models/bookingModel.js");
const { default: CommunityBooking } = await import("../../../models/pujaBookingModel.js");
const { default: UpcomingPuja } = await import("../../../models/upcomingPujaModel.js");
const { PujaBooking: TirthBooking } = await import("../../veda-tirth/puja/puja.models.js");
const { ensureAstroReportSchema, resetSchemaCacheForTests } = await import("../../astroReport/db.js");
const { default: routes } = await import("../dashboard.routes.js");
const { getDashboard, minutesOf } = await import("../dashboard.service.js");

const inDays = (n) => new Date(Date.now() + 330 * 60_000 + n * 86_400_000).toISOString().slice(0, 10);
const insert = async (Model, values) => {
  const columns = Model.getAttributes();
  const names = Object.keys(values).map((key) => `"${columns[key]?.field ?? key}"`);
  await sequelize.query(`INSERT INTO "${Model.getTableName()}" (${names.join(",")}) VALUES (${names.map((_, i) => `$${i + 1}`).join(",")})`, {
    bind: Object.values(values).map((value) => (value && typeof value === "object" && !(value instanceof Date) ? JSON.stringify(value) : value)),
  });
};
let seq = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++seq).padStart(12, "0")}`;
const ago = (days) => new Date(Date.now() - days * 86_400_000);

const loosen = async (Model) => {
  await Model.drop({ cascade: true });
  await sequelize.query(`CREATE TABLE "${Model.getTableName()}" (${Object.values(Model.getAttributes())
    .map((a) => `"${a.field}" ${a.type.constructor.name === "ENUM" ? "TEXT" : a.type.toSql()}`)
    .join(", ")})`);
};

const ritual = ({ createdAt = ago(0), ...values }) =>
  insert(Ritual, {
    id: uuid(), bookingReference: `R${seq}`, serviceType: "PUJA", serviceName: "Satyanarayan Puja",
    bookingDate: inDays(3), bookingTime: "10:00 AM", yajmanDetails: { name: "Rohit", phone: "+91 98765 00001" },
    totalAmount: 1000, bookingStatus: "Confirmed", paymentStatus: "Paid", created_at: createdAt, ...values,
  });
const call = (values) =>
  insert(Consultation, {
    id: uuid(), bookingReference: `C${seq}`, astrologerName: "Vishal", packageName: "30 min", amount: 500,
    fullName: "Anil", phone: "9876500002", email: "a@x.in", consultationDate: inDays(1), consultationTime: "06:00 PM",
    bookingStatus: "Confirmed", paymentStatus: "Paid", createdAt: ago(0), ...values,
  });

let server, base;
const get = (path, role) =>
  fetch(base + path, {
    headers: role ? { Authorization: `Bearer ${jwt.sign({ id: uuid(), role }, process.env.JWT_SECRET)}` } : {},
  });

before(async () => {
  await sequelize.query("DROP TABLE IF EXISTS astro_report_documents, astro_report_bookings, veda_tirth_prasad_products CASCADE");
  for (const Model of [User, Ritual, Consultation, CommunityBooking, UpcomingPuja, TirthBooking]) await loosen(Model);
  await TirthBooking.drop();
  const app = express().use("/api/admin/dashboard", routes);
  await new Promise((done) => (server = app.listen(0, done)));
  base = `http://127.0.0.1:${server.address().port}/api/admin/dashboard`;
});
after(async () => {
  server?.close();
  await sequelize.close();
});

test("only admins can read it", async () => {
  assert.equal((await get("")).status, 401);
  assert.ok([401, 403].includes((await get("", "user")).status));
});

test("an empty shop, before the newer modules have tables, gives zeros", async () => {
  const response = await get("?period=nonsense", "admin");
  assert.equal(response.status, 200);
  const { data } = await response.json();
  assert.equal(data.period, "30d");
  assert.equal(data.services.length, 6);
  assert.equal(data.payments.length, 14);
  assert.equal(data.payments.at(-1).date, data.today);
  assert.equal(data.totals.revenue, 0);
  assert.deepEqual(data.upcoming, []);
});

test("counts bookings, money, tasks and customers", async () => {
  await loosen(TirthBooking);
  resetSchemaCacheForTests();
  await ensureAstroReportSchema();
  await sequelize.query("CREATE TABLE veda_tirth_prasad_products (status TEXT, is_active BOOLEAN)");
  await sequelize.query("INSERT INTO veda_tirth_prasad_products VALUES ('published', true), ('draft', true), ('published', false), ('archived', true)");

  await ritual({});
  await ritual({ createdAt: ago(20), bookingDate: inDays(-2), bookingStatus: "Completed" }); // same customer
  await ritual({ serviceType: "HOMA", bookingStatus: "Pending" }); // paid, not confirmed
  await ritual({ bookingStatus: "Pending", paymentStatus: "Pending", totalAmount: 9999, yajmanDetails: { name: "Kavita", mobile: "9876500003" } }); // unpaid
  await ritual({ bookingStatus: "Cancelled", paymentStatus: "Refunded", totalAmount: 7777, yajmanDetails: { name: "Gone", phone: "9999999999" } });
  await call({});
  await call({ consultationTime: "09:30 AM", bookingStatus: "Payment Review Required" });
  await call({ createdAt: ago(400), consultationDate: inDays(-390), bookingStatus: "Completed", phone: "09876500002" });
  const puja = uuid();
  await insert(UpcomingPuja, { id: puja, name: "Maha Rudrabhishek", ceremonyDate: inDays(2) });
  await insert(CommunityBooking, {
    id: uuid(), bookingReference: "P1", pujaId: puja, amount: 501, primaryDevoteeName: "Suresh", primaryPhone: "9876500004",
    bookingStatus: "Confirmed", paymentStatus: "Pending", createdAt: ago(0),
  });
  const astro = (reference, status, delivery, phone) =>
    sequelize.query(
      `INSERT INTO astro_report_bookings (reference, status, delivery_status, product_id, amount_inr, full_name, email, whatsapp,
         birth_date, birth_time, time_accuracy, birth_city, country_code, country_name, consent_accepted_at, paid_at)
       VALUES ($1, $2, $3, 'p', 149, 'M', 'm@x.in', $4, '2000-01-01', '05:00', 'exact', 'Pune', 'IN', 'India', now(), now())`,
      { bind: [reference, status, delivery, phone] },
    );
  await astro("A1", "PAID", "NOT_STARTED", "+919876500001");
  await astro("A2", "PAID", "DELIVERED", "+919876500005");
  await astro("A3", "PENDING_PAYMENT", "NOT_STARTED", "+919876500006");
  for (const [status, kind] of [["requested", "enquiry"], ["requested", undefined], ["confirmed", "enquiry"]])
    await insert(TirthBooking, { id: uuid(), status, request: { kind }, quote: {}, createdAt: ago(0) });

  const data = await getDashboard("7d");
  const service = Object.fromEntries(data.services.map((row) => [row.service, row]));
  assert.deepEqual(service.PUJA, { service: "PUJA", bookings: 2, received: 1000, toConfirm: 0 });
  assert.deepEqual(service.HOMA, { service: "HOMA", bookings: 1, received: 1000, toConfirm: 1 });
  assert.deepEqual(service.CONSULTATION, { service: "CONSULTATION", bookings: 2, received: 1000, toConfirm: 1 });
  assert.equal(service.JAPA.bookings, 0);
  assert.deepEqual(data.attention, { toConfirm: 1, toReview: 1, astroReports: 1, tirthRequests: 1, tirthEnquiries: 1, unpaid: 2 });

  assert.equal(data.totals.revenue, 3 * 1000 + 3 * 500 + 2 * 149);
  assert.equal(data.totals.bookings, 8);
  assert.equal(data.totals.paidBookings, 6);
  assert.equal(data.totals.customers, 5); // ...01 to ...05; the cancelled and unpaid astro ones don't count
  assert.equal(data.totals.astroReports, 2);
  assert.deepEqual([data.totals.prasadProducts, data.totals.prasadLive], [3, 1]);
  assert.equal(data.payments.at(-1).amount, 2 * 1000 + 2 * 500 + 2 * 149);

  assert.deepEqual(data.upcoming.map((row) => row.name), [
    "Vishal - 30 min", "Vishal - 30 min", "Maha Rudrabhishek", "Satyanarayan Puja", "Satyanarayan Puja",
  ]);
  assert.equal(data.upcoming[0].time, "09:30 AM"); // morning before evening
  assert.ok(!data.upcoming.some((row) => row.customer === "Kavita")); // unpaid checkout is not a booking to attend

  assert.equal((await getDashboard("30d")).services[0].bookings, 3);
});

test("reads the time formats used in bookings", () => {
  assert.equal(minutesOf("12:15 AM"), 15);
  assert.equal(minutesOf("12:00 PM"), 720);
  assert.equal(minutesOf("4:30 pm - 5:00 pm"), 990);
  assert.equal(minutesOf("16:05"), 965);
  assert.equal(minutesOf(null), 1440);
});