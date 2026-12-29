import api from "@/services/api";

const BASE = "/admin/astro-report";

export interface Booking {
  reference: string;
  status: "PENDING_PAYMENT" | "PAID" | "FAILED" | "EXPIRED";
  deliveryStatus: "NOT_STARTED" | "IN_PROGRESS" | "DELIVERED";
  deliveryNote: string | null;
  reviewNote: string | null;
  amountInr: number;
  listPriceInr: number | null;
  customer: { fullName: string; email: string; whatsapp: string };
  birthDetails: { date: string; time: string; timeAccuracy: string; city: string; countryName: string };
  cfPaymentId: string | null;
  paidAt: string | null;
  createdAt: string;
  report?: { status: "DRAFT" | "PUBLISHED"; version: number } | null;
}

export interface Report {
  status: "DRAFT" | "PUBLISHED";
  version: number;
  data: Record<string, unknown>;
  reportUrl: string | null;
}

export interface PricingSettings {
  priceInr: number;
  discountType: "none" | "percent" | "flat";
  discountValue: number;
  discountLabel: string;
  discountEndsAt: string | null;
}

export interface Quote {
  listPriceInr: number;
  finalInr: number;
  discountActive: boolean;
}

export interface Channels {
  email: { configured: boolean; from: string | null };
  whatsapp: { apiConfigured: boolean };
  adminEmail: string | null;
  reportBaseUrl: string;
  localLink: boolean;
}

export interface SendResult {
  status: "SENT" | "FAILED" | "MANUAL" | "NOT_CONFIGURED";
  detail?: string;
  link?: string;
}

export interface SendLogEntry {
  channel: string;
  status: string;
  detail: string | null;
  createdAt: string;
}

const ref = (reference: string) => encodeURIComponent(reference);

export default {
  list(query: { q?: string; status?: string; delivery?: string; before?: number }) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => value && params.set(key, String(value)));
    return api.get(`${BASE}/bookings?${params}`) as Promise<{ bookings: Booking[]; nextBefore: number | null }>;
  },
  booking: (reference: string) =>
    api.get(`${BASE}/bookings/${ref(reference)}`) as Promise<{ booking: Booking }>,
  setDelivery: (reference: string, deliveryStatus: string) =>
    api.patch(`${BASE}/bookings/${ref(reference)}/delivery`, { deliveryStatus }),
  schema: () => api.get(`${BASE}/report-schema`),
  sample: () => api.get(`${BASE}/sample`) as Promise<{ data: Record<string, unknown> }>,
  report: (reference: string) =>
    api.get(`${BASE}/reports/${ref(reference)}`) as Promise<{
      report: Report | null;
      suggestion: Record<string, unknown> | null;
    }>,
  saveReport: (reference: string, data: unknown, ifVersion: number) =>
    api.put(`${BASE}/reports/${ref(reference)}`, { data, ifVersion }) as Promise<{ report: Report }>,
  publish: (reference: string) =>
    api.post(`${BASE}/reports/${ref(reference)}/publish`, {}) as Promise<{ report: Report }>,
  unpublish: (reference: string) =>
    api.post(`${BASE}/reports/${ref(reference)}/unpublish`, {}) as Promise<{ report: Report }>,
  send: (reference: string, channels: string[]) =>
    api.post(`${BASE}/reports/${ref(reference)}/send`, { channels }) as Promise<{
      results: Record<string, SendResult>;
      reportUrl: string;
    }>,
  sends: (reference: string) =>
    api.get(`${BASE}/reports/${ref(reference)}/sends`) as Promise<{ sends: SendLogEntry[] }>,
  settings: () => api.get(`${BASE}/settings`) as Promise<{ settings: PricingSettings; quote: Quote }>,
  saveSettings: (settings: PricingSettings) =>
    api.put(`${BASE}/settings`, settings) as Promise<{ settings: PricingSettings; quote: Quote }>,
  channels: () => api.get(`${BASE}/channels`) as Promise<Channels>,
  testEmail: (to: string) => api.post(`${BASE}/test-email`, { to }),
};