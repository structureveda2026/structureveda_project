import { useEffect, useSyncExternalStore } from "react";

import { REPORT_PRODUCT } from "../data/astroReportContent";
import { getApiBase } from "../services/astroReportBookingService";

/**
 * The live price set in the admin panel (GET /api/astro-report/pricing), shared by
 * every component. Until it arrives, or if the server can't be reached, the default
 * price from the page content is shown. The server always decides the amount charged.
 */

const toPrice = (amount, listAmount = null, offer = "") => ({
  amount,
  display: `₹${amount.toLocaleString("en-IN")}`,
  listDisplay: listAmount && listAmount > amount ? `₹${listAmount.toLocaleString("en-IN")}` : null,
  offer,
});

let current = toPrice(REPORT_PRODUCT.price);
let fetchedAt = 0;
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const snapshot = () => current;

const refresh = async () => {
  if (Date.now() - fetchedAt < 30_000) return;
  fetchedAt = Date.now();
  try {
    const response = await fetch(`${getApiBase()}/pricing`);
    const body = await response.json();
    if (!response.ok || !Number.isFinite(body.finalInr)) return;
    current = toPrice(body.finalInr, body.listPriceInr, body.discountLabel);
    listeners.forEach((listener) => listener());
  } catch {
    fetchedAt = 0; // try again on the next mount
  }
};

export const useReportPrice = () => {
  const price = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => {
    refresh();
  }, []);
  return price;
};