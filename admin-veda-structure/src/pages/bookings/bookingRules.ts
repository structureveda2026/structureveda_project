import type { NavIconName } from "@/components/sidebar/NavIcon";
import bookingAdminService from "@/services/bookingAdminService";
import unifiedBookingAdminService, { type UnifiedBooking } from "@/services/unifiedBookingAdminService";
import { shortDate } from "../dashboard/format";

export const SERVICES: { value: string; label: string; icon: NavIconName }[] = [
  { value: "PUJA", label: "Puja", icon: "puja" },
  { value: "YAGYA", label: "Yagya", icon: "yagya" },
  { value: "HOMA", label: "Homa", icon: "homa" },
  { value: "JAPA", label: "Japa", icon: "japa" },
  { value: "PATH", label: "Path", icon: "path" },
  { value: "COMMUNITY_PUJA", label: "Upcoming Pujas", icon: "upcomingPuja" },
  { value: "CONSULTATION", label: "Astrologers", icon: "astrologers" },
];

export const serviceOf = (category: string) =>
  SERVICES.find((service) => service.value === category) ?? { value: category, label: "Booking", icon: "bookings" as const };

/** Today in India, as "2026-12-30". */
export const todayInIndia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/** "Today", "Tomorrow", "2 Jan", or "2 Jan 2025" for another year. */
export const dayLabel = (date: string | null | undefined, today = todayInIndia()) => {
  if (!date) return "No date";
  const day = date.slice(0, 10);
  const gap = Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);
  if (gap === 0) return "Today";
  if (gap === 1) return "Tomorrow";
  if (gap === -1) return "Yesterday";
  return day.slice(0, 4) === today.slice(0, 4) ? shortDate(day) : `${shortDate(day)} ${day.slice(0, 4)}`;
};

export type Tone = "good" | "wait" | "bad" | "plain";

export const statusLabel = (status: string): { label: string; tone: Tone } => {
  switch (status) {
    case "Confirmed":
    case "Rescheduled":
      return { label: status, tone: "good" };
    case "Pending":
      return { label: "Not confirmed", tone: "wait" };
    case "Payment Review Required":
      return { label: "Slot clash", tone: "bad" };
    case "Cancelled":
      return { label: "Cancelled", tone: "bad" };
    default:
      return { label: status, tone: "plain" };
  }
};

export const paymentLabel = (payment: string): { label: string; tone: Tone } => {
  if (payment === "Paid") return { label: "Paid", tone: "good" };
  if (payment === "Pending") return { label: "Not paid", tone: "wait" };
  if (payment === "Failed" || payment === "Refund Failed") return { label: payment, tone: "bad" };
  return { label: payment, tone: "plain" };
};

export type Change = "Confirmed" | "Completed" | "Cancelled";

/** The changes the server accepts for this booking (ritualBookingAdmin and booking controllers). */
export const allowedChanges = (booking: UnifiedBooking): Change[] => {
  const { sourceType, bookingStatus, paymentStatus } = booking;
  if (sourceType === "COMMUNITY_PUJA") return []; // the server has no status update for these
  if (bookingStatus === "Pending") return paymentStatus === "Paid" ? ["Confirmed", "Cancelled"] : ["Cancelled"];
  if (bookingStatus === "Confirmed" || bookingStatus === "Rescheduled") return ["Completed", "Cancelled"];
  if (bookingStatus === "Payment Review Required") return ["Cancelled"];
  return [];
};

export const CHANGE_LABEL: Record<Change, string> = {
  Confirmed: "Confirm",
  Completed: "Mark completed",
  Cancelled: "Cancel booking",
};

/** `notes` replaces what is stored, so callers pass the earlier notes along with a new one. */
export const saveChange = (booking: UnifiedBooking, change: Change, notes?: string) =>
  booking.sourceType === "CONSULTATION"
    ? bookingAdminService.updateBookingStatus(booking.recordId, change, notes)
    : unifiedBookingAdminService.updateRitualBookingStatus(booking.recordId, { bookingStatus: change, notes });

export const callLink = (phone?: string | null) => (phone && /\d/.test(phone) ? `tel:${phone.replace(/[^\d+]/g, "")}` : null);

const cell = (value: unknown) => {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // a spreadsheet must not run customer text as a formula
  return `"${text.replace(/"/g, '""')}"`;
};

export const toCsv = (bookings: UnifiedBooking[]) => {
  const head = ["Booking ID", "Service type", "Service", "Customer", "Phone", "Email", "Date", "Time", "Amount (INR)", "Payment", "Status", "Booked on"];
  const lines = bookings.map((b) => [
    b.bookingReference, serviceOf(b.serviceCategory).label, b.serviceName, b.customerName, b.customerPhone, b.customerEmail,
    b.bookingDate, b.bookingTime, b.amount, b.paymentStatus, b.bookingStatus, b.createdAt?.slice(0, 10),
  ]);
  return `\uFEFF${[head, ...lines].map((line) => line.map(cell).join(",")).join("\r\n")}`;
};