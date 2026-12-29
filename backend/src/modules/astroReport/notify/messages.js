const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const reportMessage = ({ name, link, reference, productName }) => ({
  subject: `Your ${productName} is ready`,
  text: `Namaste ${name},

Your ${productName} is ready. Open it here:
${link}

You can read it online and download it as a PDF. This link is private, so please do not share it.
Booking reference: ${reference}

Veda Structure`,
  html: `<div style="background:#F7F3E9;padding:24px;font-family:Arial,sans-serif;color:#101A35">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-top:4px solid #C5A15D;padding:28px">
    <h2 style="font-family:Georgia,serif;margin:0 0 16px">Namaste ${escapeHtml(name)},</h2>
    <p>Your <strong>${escapeHtml(productName)}</strong> is ready.</p>
    <p style="margin:24px 0"><a href="${escapeHtml(link)}" style="background:#101A35;color:#ffffff;padding:13px 22px;text-decoration:none;border-radius:6px">Open my report</a></p>
    <p style="font-size:13px;color:#555">You can read it online and download it as a PDF. This link is private, so please do not share it.</p>
    <p style="font-size:13px;color:#555">Booking reference: ${escapeHtml(reference)}</p>
  </div>
</div>`,
  whatsapp: `Namaste ${name}, your ${productName} is ready: ${link}`,
});

export const newOrderMessage = (booking) => {
  const b = booking.birthDetails;
  const lines = [
    `Reference: ${booking.reference}`,
    `Amount paid: INR ${booking.amountInr}`,
    `Name: ${booking.customer.fullName}`,
    `Email: ${booking.customer.email}`,
    `WhatsApp: ${booking.customer.whatsapp}`,
    `Birth date: ${b.date}`,
    `Birth time: ${b.time} (${b.timeAccuracy})`,
    `Birth place: ${b.city}, ${b.countryName}`,
  ];
  return {
    subject: `New astrology report order ${booking.reference}`,
    text: lines.join("\n"),
    html: `<pre style="font-family:Arial,sans-serif;font-size:14px">${escapeHtml(lines.join("\n"))}</pre>`,
  };
};