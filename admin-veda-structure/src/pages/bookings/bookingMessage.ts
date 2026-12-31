import type { UnifiedBooking } from "@/services/unifiedBookingAdminService";
import { money } from "../dashboard/format";

export const WEBSITE = "vedastructure.com";

export interface BookingMessage {
  /** Heading on the picture. */
  title: string;
  /** Line under the heading. */
  line: string;
  date: { day: string; weekday: string } | null;
  time: string;
  /** `note` says how things stand, such as "paid" beside the amount. */
  rows: { emoji: string; label: string; value: string; note?: string }[];
  /** Faded colours and no garlands, for a cancelled booking. */
  quiet: boolean;
}

const inWords = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));

const heading = ({ bookingStatus, paymentStatus }: UnifiedBooking): Pick<BookingMessage, "title" | "line"> => {
  if (bookingStatus === "Cancelled") return { title: "Booking cancelled", line: "Your booking has been cancelled." };
  if (bookingStatus === "Completed") return { title: "Thank you", line: "Your booking is complete. Thank you for choosing Veda Structure." };
  if (bookingStatus === "Payment Review Required")
    return { title: "Please choose a new time", line: "This time was already taken. Please reply with another time that suits you." };
  if (paymentStatus === "Pending" || paymentStatus === "Failed")
    return { title: "Payment pending", line: "We have your booking. Please complete the payment." };
  if (bookingStatus === "Rescheduled") return { title: "New date and time", line: "Your booking has been moved to the time below." };
  if (bookingStatus === "Confirmed") return { title: "Booking confirmed", line: "Your booking is confirmed." };
  return { title: "Booking received", line: "We have received your booking and will confirm it soon." };
};

/** What the picture and the typed message both say, taken only from the booking itself. */
export const getBookingMessage = (booking: UnifiedBooking): BookingMessage => {
  const payment = booking.paymentStatus === "Pending" ? "to be paid" : booking.paymentStatus.toLowerCase();
  const date = booking.bookingDate
    ? {
        day: inWords(booking.bookingDate, { day: "numeric", month: "long", year: "numeric" }),
        weekday: inWords(booking.bookingDate, { weekday: "long" }),
      }
    : null;
  const rows = [
    { emoji: "👤", label: "Name", value: booking.customerName },
    { emoji: "📅", label: "Date", value: date ? `${date.weekday}, ${date.day}` : "" },
    { emoji: "🕐", label: "Time", value: booking.bookingTime },
    { emoji: "💰", label: "Amount", value: money(booking.amount), note: payment },
    { emoji: "🔖", label: "Booking ID", value: booking.bookingReference },
  ].filter((row): row is BookingMessage["rows"][number] => Boolean(row.value));
  return { ...heading(booking), date, time: booking.bookingTime ?? "", rows, quiet: booking.bookingStatus === "Cancelled" };
};

/** The typed message; *stars* make text bold in WhatsApp. */
export const getMessageText = (booking: UnifiedBooking) => {
  const { line, rows } = getBookingMessage(booking);
  return [
    `🙏 *Namaste${booking.customerName ? ` ${booking.customerName} ji` : ""}*`,
    line,
    [`🪔 *${booking.serviceName}*`, ...rows.filter((row) => row.label !== "Name").map((row) => `${row.emoji} ${row.label}: *${row.value}*${row.note ? ` (${row.note})` : ""}`)].join("\n"),
    "For any help, reply to this message.",
    `*Veda Structure*\nhttps://${WEBSITE}`,
  ].join("\n\n");
};

/** Digits with the country code, or null when the number cannot be on WhatsApp. */
export const whatsappNumber = (phone?: string | null) => {
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 10) return null;
  return digits.length === 10 ? `91${digits}` : digits;
};