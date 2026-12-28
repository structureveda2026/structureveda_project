import api from "@/services/api";

export const destinations = ["kashi", "ayodhya", "vrindavan", "haridwar"] as const;
export const categories = {
  "daily-puja-temple-seva": "Daily Puja & Temple Seva",
  "abhishek-special-puja": "Abhishek & Special Puja",
  "aarti-havan": "Aarti & Havan",
  "personalized-sankalp-puja": "Personalized Sankalp",
  "dosh-nivaran-tirth-puja": "Dosh Nivaran",
  "pind-daan-shraddha": "Pind Daan & Shraddha",
  "festive-auspicious-occasion": "Festival & Auspicious Occasion",
};
export const ritualTypes = ["standard", "pitru", "dosh", "festival"] as const;
export const catalogueStatuses = ["draft", "published", "archived"] as const;

export type PujaPackage = {
  id: string;
  name: string;
  hindiName: string;
  price: number;
  inPersonPrice?: number;
  description: string;
  features: string[];
  recommended: boolean;
};

export type PujaInput = {
  slug: string;
  title: string;
  hindiTitle: string;
  temple: string;
  destination: typeof destinations[number];
  categorySlug: keyof typeof categories;
  pujaType: typeof ritualTypes[number];
  description: string;
  deity: string;
  duration: string;
  image: string;
  includesPrasad: boolean;
  fixedFestivalDate: string;
  packages: PujaPackage[];
};

export type Puja = PujaInput & {
  recordId: string;
  status: typeof catalogueStatuses[number];
  startingPrice: number;
};

type BookingStatus = "requested" | "confirmed" | "completed" | "cancelled";
export const bookingTransitions: Record<BookingStatus, BookingStatus[]> = {
  requested: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export type Booking = {
  bookingId: string;
  title: string;
  temple: string;
  kind: "booking" | "enquiry";
  mode: "online" | "in-person" | null;
  pujaDate: string | null;
  slot: string | null;
  amount: number | null;
  status: BookingStatus;
};

export type BookingDetail = Booking & {
  request: {
    devoteeName: string;
    devoteePhone: string;
    devoteeEmail?: string;
    gotra?: string;
    wish?: string;
    familyMembers?: string[];
    attendeeCount?: number | null;
    message?: string;
    delivery?: { name: string; phone: string; address: string; city: string; pincode: string } | null;
    pitru?: { name: string; relation: string; tithi: string } | null;
    birth?: { date: string; time: string; place: string } | null;
  };
  quote: { packageName?: string; packageAmount?: number; addons: { id: string; name: string; amount: number }[] };
};

type Page<T> = { items: T[]; total: number };
export const pageSize = 20;
const base = "/admin/veda-tirth/pujas";

function unwrap<T>(response: { success: boolean; data: T; message?: string }): T {
  if (!response.success || response.data == null) {
    throw new Error(response.message || "The Puja request could not be completed.");
  }
  return response.data;
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

export const message = (error: unknown) => error instanceof Error ? error.message : "The request could not be completed.";

export const pujaAdmin = {
  async list(page: number, status: string, destination: string, search = "") {
    const query = new URLSearchParams({ page: String(page), limit: String(pageSize) });
    if (status) query.set("status", status);
    if (destination) query.set("destination", destination);
    if (search) query.set("search", search);
    return unwrap<Page<Puja>>(await api.get(`${base}?${query}`));
  },
  async save(payload: PujaInput, id?: string) {
    return unwrap<Puja>(id ? await api.put(`${base}/${id}`, payload) : await api.post(base, payload));
  },
  async setStatus(id: string, status: Puja["status"]) {
    return unwrap<Puja>(await api.patch(`${base}/${id}/status`, { status }));
  },
  async remove(id: string) {
    return unwrap<{ deleted: boolean; id: string }>(await api.delete(`${base}/${id}`));
  },
  async listBookings(page: number, status: string, kind: Booking["kind"], search = "") {
    const query = new URLSearchParams({ page: String(page), limit: String(pageSize) });
    if (status) query.set("status", status);
    if (kind) query.set("kind", kind);
    if (search) query.set("search", search);
    return unwrap<Page<Booking>>(await api.get(`${base}/bookings?${query}`));
  },
  async booking(id: string) {
    return unwrap<BookingDetail>(await api.get(`${base}/bookings/${id}`));
  },
  async setBookingStatus(id: string, status: BookingStatus) {
    return unwrap<Booking>(await api.patch(`${base}/bookings/${id}/status`, { status }));
  },
};
