import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IndianRupee, RefreshCw, Search } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import service, { type Booking } from "./service";
import { Pill, formatWhen } from "./ui";

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("PAID");
  const [delivery, setDelivery] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(
    async (before?: number) => {
      setLoading(true);
      setError("");
      try {
        const res = await service.list({ q: query, status, delivery, before });
        setBookings((current) => (before ? [...current, ...res.bookings] : res.bookings));
        setNext(res.nextBefore);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [query, status, delivery],
  );

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4 pb-12">
      <PageHeader
        title="Astro Report Orders"
        subtitle="Customer details, report preparation and delivery."
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={() => load()} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
            <Link to="/admin/astro-report/settings" className="btn-primary">
              <IndianRupee className="w-4 h-4" /> Price & discount
            </Link>
          </>
        }
      />

      <div className="card grid gap-3 p-4 md:grid-cols-4">
        <label className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input
            className="input-field pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone or reference"
            aria-label="Search orders"
          />
        </label>
        <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Payment">
          <option value="PAID">Paid orders</option>
          <option value="">All payments</option>
          <option value="PENDING_PAYMENT">Payment pending</option>
          <option value="FAILED">Failed</option>
          <option value="EXPIRED">Expired</option>
        </select>
        <select className="input-field" value={delivery} onChange={(e) => setDelivery(e.target.value)} aria-label="Delivery">
          <option value="">All deliveries</option>
          <option value="NOT_STARTED">Not started</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="DELIVERED">Delivered</option>
        </select>
      </div>

      {error && <div className="card border-red-200 p-4 text-sm text-red-700">{error}</div>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-cream-200 text-left text-charcoal-400">
              {["Customer", "Order", "Amount", "Payment", "Report", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.reference} className="table-row-hover border-b border-cream-100">
                <td className="px-4 py-3">
                  <div className="font-medium">{b.customer.fullName}</div>
                  <div className="text-charcoal-400">{b.customer.email}</div>
                  <div className="text-charcoal-400">{b.customer.whatsapp}</div>
                </td>
                <td className="px-4 py-3">
                  <div>{b.reference}</div>
                  <div className="text-charcoal-400">{formatWhen(b.createdAt)}</div>
                </td>
                <td className="px-4 py-3">₹{b.amountInr}</td>
                <td className="px-4 py-3"><Pill value={b.status} /></td>
                <td className="px-4 py-3">
                  <Pill value={b.deliveryStatus === "DELIVERED" ? "DELIVERED" : b.report ? b.report.status : "NOT_STARTED"} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link className="btn-secondary" to={`/admin/astro-report/orders/${b.reference}`}>Open</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !error && bookings.length === 0 && (
          <p className="p-6 text-center text-sm text-charcoal-400">No orders found.</p>
        )}
        {next && (
          <div className="p-3 text-center">
            <button type="button" className="btn-secondary" disabled={loading} onClick={() => load(next)}>Load more</button>
          </div>
        )}
      </div>
    </div>
  );
}