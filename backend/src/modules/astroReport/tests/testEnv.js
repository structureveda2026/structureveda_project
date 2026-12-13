/**
 * Must be imported FIRST by every test file: it points the project's Sequelize
 * connection (config/database.js reads these at import time) at a TEST database
 * and clears Cashfree credentials so no test can ever reach a real gateway.
 *
 *   TEST_DB_NAME  (default veda_astro_test)   TEST_DB_HOST / _PORT / _USER / _PASSWORD
 */
process.env.DB_NAME = process.env.TEST_DB_NAME || "veda_astro_test";
process.env.DB_HOST = process.env.TEST_DB_HOST || "127.0.0.1";
process.env.DB_PORT = process.env.TEST_DB_PORT || "5544";
process.env.DB_USER = process.env.TEST_DB_USER || "postgres";
process.env.DB_PASSWORD = process.env.TEST_DB_PASSWORD ?? "";
delete process.env.CASHFREE_APP_ID;
delete process.env.CASHFREE_SECRET_KEY;
delete process.env.CASHFREE_ENVIRONMENT;
process.env.JWT_SECRET = "astro-report-test-jwt-secret-0123456789";
process.env.FRONTEND_URL = "http://localhost:5173";
process.env.BACKEND_URL = "http://localhost:5000";

// These tests TRUNCATE the astro_report_* tables. Never run them on real data.
if (!/test/i.test(process.env.DB_NAME)) {
  throw new Error(
    `Refusing to run: DB_NAME "${process.env.DB_NAME}" does not contain "test". Set TEST_DB_NAME to a throwaway database.`,
  );
}