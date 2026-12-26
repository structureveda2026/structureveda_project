import { exec, rows } from "../db.js";

/**
 * SQL for report documents and shared site content. Parameterised, own tables only.
 * A document is either the single SAMPLE report (booking_reference NULL) or the
 * report of one booking.
 */

const DOC_COLUMNS = `
  id, booking_reference, is_sample, status, data, version, access_token,
  published_at, created_at, updated_at`;

// Always `null` (never `undefined`) when there is no row, so API output is consistent.
const toDocument = (row) =>
  !row
    ? null
    : {
        id: Number(row.id),
        reference: row.booking_reference,
        isSample: row.is_sample,
        status: row.status,
        data: row.data,
        version: Number(row.version),
        accessToken: row.access_token,
        publishedAt: row.published_at,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };

export const createReportRepository = () => ({
  /* ---------- site content (one shared row) ---------- */

  async getContent() {
    const result = await rows(`SELECT value, version, updated_at FROM astro_report_content WHERE key = 'site'`);
    return result[0]
      ? { value: result[0].value, version: Number(result[0].version), updatedAt: result[0].updated_at }
      : null;
  },

  /** Returns the saved row, or null if `ifVersion` was given and no longer matches. */
  async saveContent(value, ifVersion = null) {
    const result = await rows(
      `INSERT INTO astro_report_content (key, value, version) VALUES ('site', $1::jsonb, 1)
       ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value,
             version = astro_report_content.version + 1,
             updated_at = now()
         WHERE ($2::int IS NULL OR astro_report_content.version = $2::int)
       RETURNING value, version, updated_at`,
      [JSON.stringify(value), ifVersion],
    );
    return result[0]
      ? { value: result[0].value, version: Number(result[0].version), updatedAt: result[0].updated_at }
      : null;
  },

  async deleteContent() {
    await exec(`DELETE FROM astro_report_content WHERE key = 'site'`);
  },

  /* ---------- documents ---------- */

  async findSample() {
    const result = await rows(`SELECT ${DOC_COLUMNS} FROM astro_report_documents WHERE is_sample`);
    return toDocument(result[0]);
  },

  async findByReference(reference) {
    const result = await rows(
      `SELECT ${DOC_COLUMNS} FROM astro_report_documents WHERE booking_reference = $1`,
      [reference],
    );
    return toDocument(result[0]);
  },

  async findByToken(token) {
    const result = await rows(
      `SELECT ${DOC_COLUMNS} FROM astro_report_documents WHERE access_token = $1`,
      [token],
    );
    return toDocument(result[0]);
  },

  /** Saves the sample. Returns null if `ifVersion` no longer matches. */
  async saveSample(data, ifVersion = null) {
    const result = await rows(
      `INSERT INTO astro_report_documents (is_sample, status, data)
       VALUES (TRUE, 'PUBLISHED', $1::jsonb)
       ON CONFLICT (is_sample) WHERE is_sample DO UPDATE
         SET data = EXCLUDED.data,
             version = astro_report_documents.version + 1,
             updated_at = now()
         WHERE ($2::int IS NULL OR astro_report_documents.version = $2::int)
       RETURNING ${DOC_COLUMNS}`,
      [JSON.stringify(data), ifVersion],
    );
    return toDocument(result[0]);
  },

  async deleteSample() {
    await exec(`DELETE FROM astro_report_documents WHERE is_sample`);
  },

  /** Saves a booking's report. Returns null if `ifVersion` no longer matches. */
  async saveForBooking(reference, data, ifVersion = null) {
    const result = await rows(
      `INSERT INTO astro_report_documents (booking_reference, data)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (booking_reference) DO UPDATE
         SET data = EXCLUDED.data,
             version = astro_report_documents.version + 1,
             updated_at = now()
         WHERE ($3::int IS NULL OR astro_report_documents.version = $3::int)
       RETURNING ${DOC_COLUMNS}`,
      [reference, JSON.stringify(data), ifVersion],
    );
    return toDocument(result[0]);
  },

  async publish(reference, token) {
    const result = await rows(
      `UPDATE astro_report_documents
          SET status = 'PUBLISHED',
              access_token = COALESCE(access_token, $2),
              published_at = COALESCE(published_at, now()),
              updated_at = now()
        WHERE booking_reference = $1
        RETURNING ${DOC_COLUMNS}`,
      [reference, token],
    );
    return toDocument(result[0]);
  },

  async unpublish(reference) {
    const result = await rows(
      `UPDATE astro_report_documents
          SET status = 'DRAFT', updated_at = now()
        WHERE booking_reference = $1
        RETURNING ${DOC_COLUMNS}`,
      [reference],
    );
    return toDocument(result[0]);
  },

  async deleteForBooking(reference) {
    const result = await rows(
      `DELETE FROM astro_report_documents WHERE booking_reference = $1 RETURNING id`,
      [reference],
    );
    return result.length === 1;
  },

  /** { [reference]: { status, version } } for a page of bookings (admin list). */
  async statusesFor(references) {
    if (references.length === 0) return {};
    const result = await rows(
      `SELECT booking_reference, status, version FROM astro_report_documents
        WHERE booking_reference = ANY($1::text[])`,
      [references],
    );
    return Object.fromEntries(
      result.map((r) => [r.booking_reference, { status: r.status, version: Number(r.version) }]),
    );
  },
});