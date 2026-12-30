import { QueryTypes } from "sequelize";

import sequelize from "../../config/database.js";

/**
 * Numbers for the admin dashboard. Read-only: every query here is a SELECT on
 * tables other modules own. Days and months follow Indian time.
 */

const select = (sql, replacements = {}) =>
  sequelize.query(sql, { replacements, type: QueryTypes.SELECT });

const TODAY = `(now() AT TIME ZONE 'Asia/Kolkata')::date`;
const dayStart = (day) => `((${day})::timestamp AT TIME ZONE 'Asia/Kolkata')`;
const dayOf = (column) => `(${column} AT TIME ZONE 'Asia/Kolkata')::date`;

const PERIOD_START = {
  "7d": dayStart(`${TODAY} - 6`),
  "30d": dayStart(`${TODAY} - 29`),
  year: dayStart(`date_trunc('year', ${TODAY})`),
};
const MONTH_START = dayStart(`date_trunc('month', ${TODAY})`);

export const PERIODS = Object.keys(PERIOD_START);

/** Ritual, community puja and astrologer bookings in one shape. */
const BOOKINGS = `
  SELECT 'RITUAL' AS source, id::text AS id, service_type::text AS service, service_name AS name,
         yajman_details->>'name' AS customer,
         COALESCE(yajman_details->>'phone', yajman_details->>'mobile') AS phone,
         yajman_details->>'email' AS email,
         booking_date::date AS day, booking_time::text AS time, total_amount::numeric AS amount,
         booking_status::text AS status, payment_status::text AS payment, created_at
    FROM ritual_bookings
  UNION ALL
  SELECT 'COMMUNITY_PUJA', pb.id::text, 'COMMUNITY_PUJA', COALESCE(up.name, 'Community puja'),
         pb.primary_devotee_name, pb.primary_phone, pb.primary_email,
         up.ceremony_date::date, NULL, pb.amount::numeric,
         pb.booking_status::text, pb.payment_status::text, pb."createdAt"
    FROM puja_bookings pb LEFT JOIN upcoming_pujas up ON up.id = pb.puja_id
  UNION ALL
  SELECT 'CONSULTATION', id::text, 'CONSULTATION', CONCAT("astrologerName", ' - ', "packageName"),
         "fullName", phone, email,
         "consultationDate"::date, "consultationTime"::text, amount::numeric,
         "bookingStatus"::text, "paymentStatus"::text, "createdAt"
    FROM bookings`;

const TO_CONFIRM = `(status = 'Pending' AND payment = 'Paid')`;
const TO_REVIEW = `status = 'Payment Review Required'`;

/** Tables of the newer modules are created separately, so they may not exist yet. */
const existingTables = async () => {
  const names = ["astro_report_bookings", "veda_tirth_puja_bookings", "veda_tirth_prasad_products"];
  const [row] = await select(`SELECT ${names.map((name) => `to_regclass('public.${name}') IS NOT NULL AS ${name}`).join(", ")}`);
  return row;
};

const SERVICES = ["PUJA", "YAGYA", "HOMA", "JAPA", "PATH", "CONSULTATION"];

const getServices = async (period) => {
  const start = PERIOD_START[period];
  const rows = await select(`
    WITH b AS (${BOOKINGS})
    SELECT service,
           COUNT(*) FILTER (WHERE created_at >= ${start} AND status <> 'Cancelled')::int AS bookings,
           COALESCE(SUM(amount) FILTER (WHERE created_at >= ${start} AND payment = 'Paid'), 0)::float AS received,
           COUNT(*) FILTER (WHERE ${TO_CONFIRM} OR ${TO_REVIEW})::int AS "toConfirm"
      FROM b GROUP BY service`);
  return SERVICES.map((service) => ({
    service,
    ...(rows.find((row) => row.service === service) ?? { bookings: 0, received: 0, toConfirm: 0 }),
  }));
};

const getBookingTotals = async () => {
  const [row] = await select(`
    WITH b AS (${BOOKINGS})
    SELECT COUNT(*) FILTER (WHERE status <> 'Cancelled')::int AS bookings,
           COUNT(*) FILTER (WHERE status <> 'Cancelled' AND created_at >= ${MONTH_START})::int AS "bookingsMonth",
           COUNT(*) FILTER (WHERE status <> 'Cancelled' AND payment = 'Paid')::int AS paid,
           COALESCE(SUM(amount) FILTER (WHERE payment = 'Paid'), 0)::float AS revenue,
           COALESCE(SUM(amount) FILTER (WHERE payment = 'Paid' AND created_at >= ${MONTH_START}), 0)::float AS "revenueMonth",
           COUNT(*) FILTER (WHERE ${TO_CONFIRM})::int AS "toConfirm",
           COUNT(*) FILTER (WHERE ${TO_REVIEW})::int AS "toReview",
           COUNT(*) FILTER (WHERE status NOT IN ('Cancelled', 'Completed') AND payment = 'Pending')::int AS unpaid
      FROM b`);
  return row;
};

const getAstroTotals = async () => {
  const [row] = await select(`
    SELECT COUNT(*)::int AS sold,
           COUNT(*) FILTER (WHERE COALESCE(paid_at, created_at) >= ${MONTH_START})::int AS "soldMonth",
           COALESCE(SUM(amount_inr), 0)::float AS revenue,
           COALESCE(SUM(amount_inr) FILTER (WHERE COALESCE(paid_at, created_at) >= ${MONTH_START}), 0)::float AS "revenueMonth",
           COUNT(*) FILTER (WHERE delivery_status <> 'DELIVERED')::int AS "toPrepare"
      FROM astro_report_bookings WHERE status = 'PAID'`);
  return row;
};

const getTirthTotals = async () => {
  const enquiry = `COALESCE(request->>'kind', '') = 'enquiry'`;
  const [row] = await select(`
    SELECT COUNT(*) FILTER (WHERE ${enquiry} AND status = 'requested')::int AS enquiries,
           COUNT(*) FILTER (WHERE NOT ${enquiry} AND status = 'requested')::int AS requests
      FROM veda_tirth_puja_bookings`);
  return row;
};

const getPrasadTotals = async () => {
  const [row] = await select(`
    SELECT COUNT(*) FILTER (WHERE status::text <> 'archived')::int AS total,
           COUNT(*) FILTER (WHERE status::text = 'published' AND is_active)::int AS live
      FROM veda_tirth_prasad_products`);
  return row;
};

/** One customer = one phone number (last 10 digits), or one email when there is no phone. */
const getCustomers = async (tables) => {
  const astro = tables.astro_report_bookings
    ? `UNION ALL SELECT whatsapp, email, created_at FROM astro_report_bookings WHERE status = 'PAID'`
    : "";
  const [row] = await select(`
    WITH b AS (${BOOKINGS}),
    contacts AS (SELECT phone, email, created_at FROM b WHERE status <> 'Cancelled' ${astro}),
    people AS (
      SELECT COALESCE(NULLIF(RIGHT(regexp_replace(COALESCE(phone, ''), '[^0-9]', '', 'g'), 10), ''),
                      NULLIF(LOWER(TRIM(email)), '')) AS person,
             MIN(created_at) AS since
        FROM contacts GROUP BY 1)
    SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE since >= ${MONTH_START})::int AS month
      FROM people WHERE person IS NOT NULL`);
  return row;
};

const getDailyPayments = async (tables) => {
  const astro = tables.astro_report_bookings
    ? `UNION ALL SELECT ${dayOf("COALESCE(paid_at, created_at)")}, amount_inr FROM astro_report_bookings WHERE status = 'PAID'`
    : "";
  return select(`
    WITH b AS (${BOOKINGS}),
    paid AS (SELECT ${dayOf("created_at")} AS day, amount FROM b WHERE payment = 'Paid' ${astro})
    SELECT to_char(d.day, 'YYYY-MM-DD') AS date, COALESCE(SUM(paid.amount), 0)::float AS amount
      FROM (SELECT ${TODAY} - n AS day FROM generate_series(0, 13) AS n) d
      LEFT JOIN paid ON paid.day = d.day
     GROUP BY d.day ORDER BY d.day`);
};

/** "04:30 PM", "4.30pm" or "16:30" as minutes, so one day's bookings sort by the clock. */
export const minutesOf = (time) => {
  const match = /(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i.exec(time ?? "");
  if (!match) return 24 * 60;
  let hour = Number(match[1]);
  if (match[3]) hour = (hour % 12) + (match[3].toLowerCase() === "pm" ? 12 : 0);
  return hour * 60 + Number(match[2] ?? 0);
};

const getUpcoming = async () => {
  const rows = await select(`
    WITH b AS (${BOOKINGS}),
    next AS (
      SELECT * FROM b
       WHERE day >= ${TODAY} AND status NOT IN ('Cancelled', 'Completed')
         AND (payment = 'Paid' OR status <> 'Pending'))
    SELECT source, id, service, name, customer, phone, to_char(day, 'YYYY-MM-DD') AS date, time, status, payment
      FROM next
     WHERE day <= (SELECT day FROM next ORDER BY day LIMIT 1 OFFSET LEAST(4, GREATEST((SELECT COUNT(*) FROM next) - 1, 0)))
     ORDER BY day`);
  return rows
    .sort((a, b) => a.date.localeCompare(b.date) || minutesOf(a.time) - minutesOf(b.time))
    .slice(0, 5);
};

export const getDashboard = async (period) => {
  const tables = await existingTables();
  const [today] = await select(`SELECT to_char(${TODAY}, 'YYYY-MM-DD') AS date`);
  const [services, bookings, astro, tirth, prasad, customers, payments, upcoming] = await Promise.all([
    getServices(period),
    getBookingTotals(),
    tables.astro_report_bookings
      ? getAstroTotals()
      : { sold: 0, soldMonth: 0, revenue: 0, revenueMonth: 0, toPrepare: 0 },
    tables.veda_tirth_puja_bookings ? getTirthTotals() : { enquiries: 0, requests: 0 },
    tables.veda_tirth_prasad_products ? getPrasadTotals() : { total: 0, live: 0 },
    getCustomers(tables),
    getDailyPayments(tables),
    getUpcoming(),
  ]);

  return {
    today: today.date,
    period,
    services,
    attention: {
      toConfirm: bookings.toConfirm,
      toReview: bookings.toReview,
      astroReports: astro.toPrepare,
      tirthRequests: tirth.requests,
      tirthEnquiries: tirth.enquiries,
      unpaid: bookings.unpaid,
    },
    upcoming,
    totals: {
      revenue: bookings.revenue + astro.revenue,
      revenueMonth: bookings.revenueMonth + astro.revenueMonth,
      bookings: bookings.bookings,
      bookingsMonth: bookings.bookingsMonth,
      paidBookings: bookings.paid,
      customers: customers.total,
      customersMonth: customers.month,
      astroReports: astro.sold,
      astroReportsMonth: astro.soldMonth,
      prasadProducts: prasad.total,
      prasadLive: prasad.live,
    },
    payments,
  };
};