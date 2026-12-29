/**
 * WhatsApp delivery.
 *  - With Meta's WhatsApp Cloud API configured, an approved template is sent automatically.
 *    The template body needs two variables: {{1}} customer name, {{2}} report link.
 *  - Without it, `chatLink` opens WhatsApp with the message typed, for the admin to press Send.
 */
export const toWhatsappDigits = (number) => String(number || "").replace(/\D/g, "");

export const chatLink = (number, message) =>
  `https://wa.me/${toWhatsappDigits(number)}?text=${encodeURIComponent(message)}`;

export const createWhatsappSender = ({ whatsapp }, { fetchImpl = globalThis.fetch } = {}) => {
  const configured = Boolean(whatsapp.token && whatsapp.phoneNumberId && whatsapp.template);

  return {
    apiConfigured: configured,
    async sendTemplate({ to, name, link }) {
      const response = await fetchImpl(
        `https://graph.facebook.com/${whatsapp.apiVersion}/${whatsapp.phoneNumberId}/messages`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${whatsapp.token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: toWhatsappDigits(to),
            type: "template",
            template: {
              name: whatsapp.template,
              language: { code: whatsapp.language },
              components: [
                {
                  type: "body",
                  parameters: [
                    { type: "text", text: name },
                    { type: "text", text: link },
                  ],
                },
              ],
            },
          }),
          signal: AbortSignal.timeout(20_000),
        },
      );
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body?.error?.message || `WhatsApp API answered ${response.status}.`);
      return { id: body?.messages?.[0]?.id ?? null };
    },
  };
};