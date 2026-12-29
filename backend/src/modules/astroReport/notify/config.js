/** Email (SMTP) and WhatsApp Cloud API settings, read from the backend's .env at call time. */
export const getNotifyConfig = (env = process.env) => {
  const port = Number(env.SMTP_PORT) || 587;
  return {
    smtp: {
      host: env.SMTP_HOST || "",
      port,
      secure: env.SMTP_SECURE ? env.SMTP_SECURE === "true" : port === 465,
      user: env.SMTP_USER || "",
      pass: env.SMTP_PASS || "",
      from: env.MAIL_FROM || env.SMTP_USER || "",
    },
    adminEmail: env.ADMIN_NOTIFY_EMAIL || "",
    whatsapp: {
      token: env.WHATSAPP_TOKEN || "",
      phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID || "",
      template: env.WHATSAPP_TEMPLATE_NAME || "",
      language: env.WHATSAPP_TEMPLATE_LANG || "en",
      apiVersion: env.WHATSAPP_API_VERSION || "v23.0",
    },
  };
};