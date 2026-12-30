import api from "./api";

export type DashboardPeriod = "7d" | "30d" | "year";
export type DashboardService = "PUJA" | "YAGYA" | "HOMA" | "JAPA" | "PATH" | "CONSULTATION";

export interface UpcomingBooking {
  source: "RITUAL" | "COMMUNITY_PUJA" | "CONSULTATION";
  id: string;
  service: DashboardService | "COMMUNITY_PUJA";
  name: string;
  customer: string | null;
  phone: string | null;
  date: string;
  time: string | null;
  status: string;
  payment: string;
}

export interface DashboardData {
  today: string;
  period: DashboardPeriod;
  services: { service: DashboardService; bookings: number; received: number; toConfirm: number }[];
  attention: {
    toConfirm: number;
    toReview: number;
    astroReports: number;
    tirthRequests: number;
    tirthEnquiries: number;
    unpaid: number;
  };
  upcoming: UpcomingBooking[];
  totals: {
    revenue: number;
    revenueMonth: number;
    bookings: number;
    bookingsMonth: number;
    paidBookings: number;
    customers: number;
    customersMonth: number;
    astroReports: number;
    astroReportsMonth: number;
    prasadProducts: number;
    prasadLive: number;
  };
  payments: { date: string; amount: number }[];
}

export const getDashboard = async (period: DashboardPeriod): Promise<DashboardData> =>
  (await api.get(`/admin/dashboard?period=${period}`)).data;