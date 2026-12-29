import { exec, rows } from "./db.js";

/**
 * All SQL for astro report bookings lives here. Every query is parameterised
 * (Sequelize `bind`), and touches only the `astro_report_*` tables.
 */

const COLUMNS = `
  id, reference, status, delivery_status, delivery_note, review_note, failure_reason,
  product_id, amount_inr, list_price_inr, full_name, email, whatsapp,
  to_char(birth_date, 'YYYY-MM-DD') AS birth_date, birth_time, time_accuracy,
  birth_city, country_code, country_name, consent_accepted_at,
  cf_order_id, payment_session_id, cf_payment_id, paid_at, last_reconciled_at,
  created_at, updated_at`;

const toBooking = (row) =>
  row && {
    id: Number(row.id),
    reference: row.reference,
    status: row.status,
    deliveryStatus: row.delivery_status,
    deliveryNote: row.delivery_note,
    reviewNote: row.review_note,
    failureReason: row.failure_reason,
    productId: row.product_id,
    amountInr: Number(row.amount_inr),
    listPriceInr: row.list_price_inr == null ? null : Number(row.list_price_inr),
    customer: {
      fullName: row.full_name,
      email: row.email,
      whatsapp: row.whatsapp,
    },
    birthDetails: {
      date: row.birth_date,
      time: row.birth_time,
      timeAccuracy: row.time_accuracy,
      city: row.birth_city,
      countryCode: row.country_code,
      countryName: row.country_name,
    },
    consentAcceptedAt: row.consent_accepted_at,
    cfOrderId: row.cf_order_id,
    paymentSessionId: row.payment_session_id,
    cfPaymentId: row.cf_payment_id,
    paidAt: row.paid_at,
    lastReconciledAt: row.last_reconciled_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

export const createBookingRepository = () => ({
  async insert(booking) {
    const result = await rows(
      `INSERT INTO astro_report_bookings
         (reference, product_id, amount_inr, full_name, email, whatsapp,
          birth_date, birth_time, time_accuracy, birth_city, country_code,
          country_name, consent_accepted_at, list_price_inr)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING ${COLUMNS}`,
      [
        booking.reference,
        booking.productId,
        booking.amountInr,
        booking.customer.fullName,
        booking.customer.email,
        booking.customer.whatsapp,
        booking.birthDetails.date,
        booking.birthDetails.time,
        booking.birthDetails.timeAccuracy,
        booking.birthDetails.city,
        booking.birthDetails.countryCode,
        booking.birthDetails.countryName,
        booking.consentAcceptedAt,
        booking.listPriceInr ?? null,
      ],
    );
    return toBooking(result[0]);
  },

  async findByReference(reference) {
    const result = await rows(
      `SELECT ${COLUMNS} FROM astro_report_bookings WHERE reference = $1`,
      [reference],
    );
    return toBooking(result[0]);
  },

  /** A still-unpaid booking for the same person/birth data created recently. */
  async findRecentPending({ email, whatsapp, birthDate, birthTime, withinMinutes }) {
    const result = await rows(
      `SELECT ${COLUMNS} FROM astro_report_bookings
        WHERE status = 'PENDING_PAYMENT'
          AND email = $1 AND whatsapp = $2 AND birth_date = $3 AND birth_time = $4
          AND created_at > now() - ($5 || ' minutes')::interval
        ORDER BY created_at DESC LIMIT 1`,
      [email, whatsapp, birthDate, birthTime, String(withinMinutes)],
    );
    return toBooking(result[0]);
  },

  async attachOrder(reference, { cfOrderId, paymentSessionId }) {
    const result = await rows(
      `UPDATE astro_report_bookings
          SET cf_order_id = $2, payment_session_id = $3, updated_at = now()
        WHERE reference = $1 RETURNING ${COLUMNS}`,
      [reference, cfOrderId, paymentSessionId],
    );
    return toBooking(result[0]);
  },

  /** Marks a booking paid. Safe to call repeatedly (webhook retries, polling). */
  async markPaid(reference, { cfPaymentId }) {
    const result = await rows(
      `UPDATE astro_report_bookings
          SET status = 'PAID',
              cf_payment_id = COALESCE($2, cf_payment_id),
              paid_at = COALESCE(paid_at, now()),
              failure_reason = NULL,
              updated_at = now()
        WHERE reference = $1 RETURNING ${COLUMNS}`,
      [reference, cfPaymentId || null],
    );
    return toBooking(result[0]);
  },

  /** Only moves an unpaid booking; a PAID booking is never downgraded. */
  async markUnpaid(reference, status, failureReason = null) {
    const result = await rows(
      `UPDATE astro_report_bookings
          SET status = $2, failure_reason = $3, updated_at = now()
        WHERE reference = $1 AND status <> 'PAID' RETURNING ${COLUMNS}`,
      [reference, status, failureReason],
    );
    return toBooking(result[0]);
  },

  async flagForReview(reference, note) {
    const result = await rows(
      `UPDATE astro_report_bookings
          SET review_note = $2, updated_at = now()
        WHERE reference = $1 RETURNING ${COLUMNS}`,
      [reference, note],
    );
    return toBooking(result[0]);
  },

  async touchReconciled(reference) {
    await exec(
      `UPDATE astro_report_bookings SET last_reconciled_at = now() WHERE reference = $1`,
      [reference],
    );
  },

  /** Returns true if the event was new, false if it was a duplicate delivery. */
  async recordEvent({ reference, eventType, cfPaymentId, payload }) {
    const inserted = await rows(
      `INSERT INTO astro_report_payment_events
         (booking_reference, event_type, cf_payment_id, payload)
       VALUES ($1,$2,$3,$4::jsonb)
       ON CONFLICT (booking_reference, event_type, cf_payment_id) DO NOTHING
       RETURNING id`,
      [reference, eventType, cfPaymentId || "", JSON.stringify(payload)],
    );
    return inserted.length === 1;
  },

  async list({ status, deliveryStatus, search, limit, beforeId }) {
    const where = [];
    const params = [];
    if (status) {
      params.push(status);
      where.push(`status = $${params.length}`);
    }
    if (deliveryStatus) {
      params.push(deliveryStatus);
      where.push(`delivery_status = $${params.length}`);
    }
    if (search) {
      params.push(`%${search.replace(/[\\%_]/g, "\\$&")}%`);
      const p = `$${params.length}`;
      where.push(`(reference ILIKE ${p} OR full_name ILIKE ${p} OR email ILIKE ${p} OR whatsapp ILIKE ${p})`);
    }
    if (beforeId) {
      params.push(beforeId);
      where.push(`id < $${params.length}`);
    }
    params.push(limit);
    const result = await rows(
      `SELECT ${COLUMNS} FROM astro_report_bookings
        ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
        ORDER BY id DESC LIMIT $${params.length}`,
      params,
    );
    return result.map(toBooking);
  },

  async updateDelivery(reference, { deliveryStatus, deliveryNote }) {
    const result = await rows(
      `UPDATE astro_report_bookings
          SET delivery_status = $2, delivery_note = $3, updated_at = now()
        WHERE reference = $1 RETURNING ${COLUMNS}`,
      [reference, deliveryStatus, deliveryNote ?? null],
    );
    return toBooking(result[0]);
  },
});