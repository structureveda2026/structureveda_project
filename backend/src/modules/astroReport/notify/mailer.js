/** Sends email through any SMTP account. nodemailer is loaded only when first needed. */
export const createMailer = ({ smtp }) => {
  let transport = null;
  const configured = Boolean(smtp.host && smtp.user && smtp.pass && smtp.from);

  return {
    configured,
    from: smtp.from,
    async send({ to, subject, text, html }) {
      if (!configured) throw new Error("Email is not set up on the server (SMTP settings are missing).");
      if (!transport) {
        const { default: nodemailer } = await import("nodemailer");
        transport = nodemailer.createTransport({
          host: smtp.host,
          port: smtp.port,
          secure: smtp.secure,
          auth: { user: smtp.user, pass: smtp.pass },
          connectionTimeout: 15_000,
          socketTimeout: 20_000,
        });
      }
      const info = await transport.sendMail({ from: smtp.from, to, subject, text, html });
      return { id: info.messageId };
    },
  };
};