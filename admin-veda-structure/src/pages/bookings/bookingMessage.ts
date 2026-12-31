import type { UnifiedBooking } from "@/services/unifiedBookingAdminService";
import { money } from "../dashboard/format";

export const WEBSITE = "vedastructure.com";
const SUPPORT_EMAIL = "support@vedastructure.com";

export interface BookingMessage {
  /** Heading on the picture. */
  title: string;
  /** What happened, in one line, for the typed message. */
  line: string;
  emoji: string;
  date: { day: string; weekday: string } | null;
  time: string;
  amount: string;
  /** How the payment stands, such as "paid". */
  payment: string;
  /** Faded colours and no garlands, for a cancelled booking. */
  quiet: boolean;
}

const inWords = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));

const heading = ({ bookingStatus, paymentStatus }: UnifiedBooking): Pick<BookingMessage, "title" | "line" | "emoji"> => {
  if (bookingStatus === "Cancelled") return { emoji: "❌", title: "Booking cancelled", line: "Your booking has been cancelled" };
  if (bookingStatus === "Completed") return { emoji: "🌸", title: "Thank you", line: "Your booking is complete. Thank you for choosing us" };
  if (bookingStatus === "Payment Review Required")
    return { emoji: "🔄", title: "Please choose a new time", line: "This time was already taken. Please send us another time that suits you" };
  if (paymentStatus === "Pending" || paymentStatus === "Failed")
    return { emoji: "⏳", title: "Payment pending", line: "We have your booking. Please complete the payment" };
  if (bookingStatus === "Rescheduled") return { emoji: "🔄", title: "New date and time", line: "Your booking has a new date and time" };
  if (bookingStatus === "Confirmed") return { emoji: "✅", title: "Booking confirmed", line: "Your booking is confirmed" };
  return { emoji: "📩", title: "Booking received", line: "We have received your booking and will confirm it soon" };
};

/** What the picture and the typed message both say, taken only from the booking itself. */
export const getBookingMessage = (booking: UnifiedBooking): BookingMessage => ({
  ...heading(booking),
  date: booking.bookingDate
    ? {
        day: inWords(booking.bookingDate, { day: "numeric", month: "long", year: "numeric" }),
        weekday: inWords(booking.bookingDate, { weekday: "long" }),
      }
    : null,
  time: booking.bookingTime ?? "",
  amount: money(booking.amount),
  payment: booking.paymentStatus === "Pending" ? "to be paid" : booking.paymentStatus.toLowerCase(),
  quiet: booking.bookingStatus === "Cancelled",
});

/** The seven blanks of the approved WhatsApp template, in its order (backend: modules/bookingWhatsapp/sender.js). */
export const getTemplateValues = (booking: UnifiedBooking): string[] => {
  const { emoji, line, date, time, amount, payment } = getBookingMessage(booking);
  return [
    booking.customerName || "Customer",
    `${emoji} ${line}`,
    booking.serviceName,
    date ? `${date.weekday}, ${date.day}` : "To be shared",
    time || "To be shared",
    `${amount} (${payment})`,
    booking.bookingReference,
  ];
};

const RULE = "━━━━━━━━━━━━━━";

/** The approved WhatsApp template, word for word. *Stars* make text bold in WhatsApp. */
const TEMPLATE = `🙏 *Namaste {{1}} ji*

*{{2}}*

${RULE}
🪔 *{{3}}*

📅 *Date:* {{4}}
🕐 *Time:* {{5}}
💰 *Amount:* {{6}}
🔖 *Booking ID:* {{7}}
${RULE}

Please keep this message with you. For any help or change, write to ${SUPPORT_EMAIL}

*Veda Structure*
www.${WEBSITE}`;

export const getMessageText = (booking: UnifiedBooking) => {
  const values = getTemplateValues(booking);
  return TEMPLATE.replace(/\{\{(\d)\}\}/g, (_, number) => values[Number(number) - 1]);
};

/** Digits with the country code, or null when the number cannot be on WhatsApp. */
export const whatsappNumber = (phone?: string | null) => {
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 10) return null;
  return digits.length === 10 ? `91${digits}` : digits;
};