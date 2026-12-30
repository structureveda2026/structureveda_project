export const count = (value: number) => value.toLocaleString("en-IN");

export const money = (value: number) => `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

// Dates from the server are plain days ("2026-12-30"), read as UTC so no time zone can move them.
const day = (date: string) => new Date(`${date}T00:00:00Z`);

export const shortDate = (date: string) =>
  day(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export const longDate = (date: string) =>
  day(date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export const relativeDate = (date: string, today: string) => {
  const days = Math.round((day(date).getTime() - day(today).getTime()) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return shortDate(date);
};