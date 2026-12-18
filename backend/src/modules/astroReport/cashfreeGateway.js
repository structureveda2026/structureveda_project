import { Cashfree, CFEnvironment } from "cashfree-pg";

import { isValidWebhookSignature } from "./utils/webhookSignature.js";

const API_VERSION = "2023-08-01";
const ORDER_LIFETIME_MINUTES = 60;

/**
 * Cashfree payment gateway adapter — same cashfree-pg v6 pattern as the main
 * project's services/cashfree.service.js (and the same CASHFREE_* env vars),
 * behind a small interface so the rest
 * of the service (and its tests) never touch the SDK directly:
 *
 *   configured, environment
 *   createOrder({ orderId, amount, customer, returnUrl, notifyUrl, note })
 *   fetchOrder(orderId)      -> { orderStatus, orderAmount, currency }
 *   fetchPayments(orderId)   -> [{ cfPaymentId, status, amount }]
 *   verifyWebhook({ signature, timestamp, rawBody }) -> boolean
 *
 * With no credentials the gateway reports `configured: false` and every call
 * throws; the service turns that into a 503 rather than pretending to work.
 */

const toCashfreePhone = (e164) => {
  const digits = String(e164).replace(/\D/g, "");
  // Indian mobile numbers go to Cashfree as the 10-digit national number.
  return e164.startsWith("+91") ? digits.slice(-10) : digits.slice(0, 20);
};

export const createCashfreeGateway = (cashfreeConfig) => {
  const { appId, secretKey, environment, configured } = cashfreeConfig;

  let client = null;
  const getClient = () => {
    if (!configured) throw new Error("Cashfree credentials are not configured.");
    if (!client) {
      client = new Cashfree(
        environment === "PRODUCTION" ? CFEnvironment.PRODUCTION : CFEnvironment.SANDBOX,
        appId,
        secretKey,
      );
      // Same API version as the main project's cashfree.service.js.
      client.XApiVersion = API_VERSION;
    }
    return client;
  };

  return {
    configured,
    environment,

    async createOrder({ orderId, amount, customer, returnUrl, notifyUrl, note }) {
      const expiry = new Date(Date.now() + ORDER_LIFETIME_MINUTES * 60_000).toISOString();
      const response = await getClient().PGCreateOrder(
        {
          order_id: orderId,
          order_amount: amount,
          order_currency: "INR",
          order_expiry_time: expiry,
          order_note: note,
          customer_details: {
            customer_id: customer.id,
            customer_name: customer.name,
            customer_email: customer.email,
            customer_phone: toCashfreePhone(customer.phone),
          },
          order_meta: { return_url: returnUrl, notify_url: notifyUrl },
        },
        undefined,
        orderId, // idempotency key: a retried request can't create a second order
      );

      const data = response?.data;
      if (!data?.payment_session_id) {
        throw new Error("Cashfree did not return a payment_session_id.");
      }
      return {
        cfOrderId: String(data.cf_order_id),
        paymentSessionId: data.payment_session_id,
        orderStatus: data.order_status,
      };
    },

    async fetchOrder(orderId) {
      const response = await getClient().PGFetchOrder(orderId);
      const data = response?.data;
      if (!data) throw new Error("Empty response from Cashfree.");
      return {
        orderStatus: data.order_status,
        orderAmount: Number(data.order_amount),
        currency: data.order_currency,
      };
    },

    async fetchPayments(orderId) {
      const response = await getClient().PGOrderFetchPayments(orderId);
      return (response?.data ?? []).map((payment) => ({
        cfPaymentId: String(payment.cf_payment_id),
        status: payment.payment_status,
        amount: Number(payment.payment_amount),
      }));
    },

    verifyWebhook({ signature, timestamp, rawBody }) {
      return isValidWebhookSignature({ signature, timestamp, rawBody, secretKey });
    },
  };
};