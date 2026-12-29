const TONES: Record<string, string> = {
  PAID: "bg-green-50 text-green-700",
  DELIVERED: "bg-green-50 text-green-700",
  SENT: "bg-green-50 text-green-700",
  PUBLISHED: "bg-blue-50 text-blue-700",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  DRAFT: "bg-amber-50 text-amber-700",
  MANUAL: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-700",
  NOT_CONFIGURED: "bg-red-50 text-red-700",
};

export function Pill({ value }: { value: string }) {
  const text = value.replace(/_/g, " ").toLowerCase();
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${TONES[value] ?? "bg-charcoal-100 text-charcoal-500"}`}>
      {text}
    </span>
  );
}

export const formatWhen = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "";