import { QueryTypes } from "sequelize";

import sequelize from "../../config/database.js";

/**
 * Uses the project's existing Sequelize connection (same pool, same database),
 * but only through parameterised raw SQL on tables of our own: `astro_report_*`.
 * Nothing here touches, joins or alters any existing table or model.
 */

/** Runs a parameterised query and returns the rows (for SELECT / ... RETURNING). */
export const rows = (sql, bind = []) =>
  sequelize.query(sql, { bind, type: QueryTypes.SELECT });

/** Runs a statement where no rows are needed. */
export const exec = (sql, bind = []) => sequelize.query(sql, { bind });

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS astro_report_bookings (
  id                  BIGSERIAL PRIMARY KEY,
  reference           TEXT        NOT NULL UNIQUE,
  status              TEXT        NOT NULL DEFAULT 'PENDING_PAYMENT'
                      CHECK (status IN ('PENDING_PAYMENT','PAID','FAILED','EXPIRED')),
  delivery_status     TEXT        NOT NULL DEFAULT 'NOT_STARTED'
                      CHECK (delivery_status IN ('NOT_STARTED','IN_PROGRESS','DELIVERED')),
  delivery_note       TEXT,
  review_note         TEXT,
  failure_reason      TEXT,

  product_id          TEXT        NOT NULL,
  amount_inr          NUMERIC(10,2) NOT NULL CHECK (amount_inr > 0),

  full_name           TEXT        NOT NULL,
  email               TEXT        NOT NULL,
  whatsapp            TEXT        NOT NULL,
  birth_date          DATE        NOT NULL,
  birth_time          TEXT        NOT NULL,
  time_accuracy       TEXT        NOT NULL CHECK (time_accuracy IN ('exact','approximate','unknown')),
  birth_city          TEXT        NOT NULL,
  country_code        TEXT        NOT NULL,
  country_name        TEXT        NOT NULL,
  consent_accepted_at TIMESTAMPTZ NOT NULL,

  cf_order_id         TEXT,
  payment_session_id  TEXT,
  cf_payment_id       TEXT,
  paid_at             TIMESTAMPTZ,
  last_reconciled_at  TIMESTAMPTZ,

  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS astro_report_bookings_status_idx
  ON astro_report_bookings (status, created_at DESC);
CREATE INDEX IF NOT EXISTS astro_report_bookings_dedupe_idx
  ON astro_report_bookings (email, whatsapp, birth_date, birth_time, created_at DESC);

CREATE TABLE IF NOT EXISTS astro_report_payment_events (
  id                 BIGSERIAL PRIMARY KEY,
  booking_reference  TEXT        NOT NULL,
  event_type         TEXT        NOT NULL,
  cf_payment_id      TEXT        NOT NULL DEFAULT '',
  payload            JSONB       NOT NULL,
  received_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (booking_reference, event_type, cf_payment_id)
);

-- Delivered report content ---------------------------------------------------

CREATE TABLE IF NOT EXISTS astro_report_documents (
  id                 BIGSERIAL PRIMARY KEY,
  booking_reference  TEXT UNIQUE REFERENCES astro_report_bookings (reference) ON DELETE CASCADE,
  is_sample          BOOLEAN     NOT NULL DEFAULT FALSE,
  status             TEXT        NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','PUBLISHED')),
  data               JSONB       NOT NULL,
  version            INTEGER     NOT NULL DEFAULT 1,
  access_token       TEXT UNIQUE,
  published_at       TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((is_sample AND booking_reference IS NULL) OR (NOT is_sample AND booking_reference IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS astro_report_documents_one_sample
  ON astro_report_documents (is_sample) WHERE is_sample;

CREATE TABLE IF NOT EXISTS astro_report_content (
  key         TEXT PRIMARY KEY CHECK (key = 'site'),
  value       JSONB       NOT NULL,
  version     INTEGER     NOT NULL DEFAULT 1,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Admin panel: price/discount, send history, order alerts ---------------------

CREATE TABLE IF NOT EXISTS astro_report_settings (
  key         TEXT PRIMARY KEY CHECK (key = 'pricing'),
  value       JSONB       NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS astro_report_sends (
  id                 BIGSERIAL PRIMARY KEY,
  booking_reference  TEXT        NOT NULL,
  channel            TEXT        NOT NULL,
  status             TEXT        NOT NULL,
  detail             TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE astro_report_bookings ADD COLUMN IF NOT EXISTS list_price_inr NUMERIC(10,2);
ALTER TABLE astro_report_bookings ADD COLUMN IF NOT EXISTS admin_notified_at TIMESTAMPTZ;
`;

let schemaPromise = null;

/**
 * Creates the two astro_report_* tables if they don't exist (idempotent).
 * Runs once, lazily, on the first astro-report request — so no manual migration
 * step and no effect on server start-up. A failure is not cached: the next
 * request retries (e.g. the database came back online).
 */
export const ensureAstroReportSchema = () => {
  if (!schemaPromise) {
    schemaPromise = sequelize.query(SCHEMA_SQL).catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
};

export const resetSchemaCacheForTests = () => {
  schemaPromise = null;
};