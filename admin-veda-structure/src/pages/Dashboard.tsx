import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";

import NavIcon, { type NavIconName } from "@/components/sidebar/NavIcon";
import {
  getDashboard,
  type DashboardData,
  type DashboardPeriod,
  type DashboardService,
  type UpcomingBooking,
} from "@/services/dashboardService";
import { getBookingDetailRoute } from "@/utils/bookingUtils";
import PaymentsChart from "./dashboard/PaymentsChart";
import { count, longDate, money, relativeDate } from "./dashboard/format";
import "./dashboard/dashboard.css";

const SERVICES: Record<DashboardService, { name: string; icon: NavIconName; to: string }> = {
  PUJA: { name: "Puja", icon: "puja", to: "/admin/puja-services" },
  YAGYA: { name: "Yagya", icon: "yagya", to: "/admin/yagya-services" },
  HOMA: { name: "Homa", icon: "homa", to: "/admin/homa-services" },
  JAPA: { name: "Japa", icon: "japa", to: "/admin/japa-services" },
  PATH: { name: "Path", icon: "path", to: "/admin/path-services" },
  CONSULTATION: { name: "Astrologers", icon: "astrologers", to: "/admin/astrologers" },
};

const PERIODS: { value: DashboardPeriod; label: string }[] = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "year", label: "This year" },
];

const ADD_NEW: { label: string; icon: NavIconName; to: string }[] = [
  { label: "Puja", icon: "puja", to: "/admin/puja-services/new" },
  { label: "Upcoming puja", icon: "upcomingPuja", to: "/admin/upcoming-pujas/new" },
  { label: "Prasad", icon: "prasad", to: "/admin/tirth/prasad" },
  { label: "Astrologer", icon: "astrologers", to: "/admin/astrologers/new" },
  { label: "Blog post", icon: "blog", to: "/admin/library/blogs/new" },
];

const TASKS: { key: keyof DashboardData["attention"]; title: string; note: string; action: string; to: string }[] = [
  {
    key: "toReview",
    title: "Time slot clashes",
    note: "Paid, but the slot was already taken",
    action: "Resolve",
    to: `/admin/bookings?bookingStatus=${encodeURIComponent("Payment Review Required")}`,
  },
  {
    key: "toConfirm",
    title: "Bookings to confirm",
    note: "Paid, waiting for your confirmation",
    action: "Review",
    to: "/admin/bookings?bookingStatus=Pending&paymentStatus=Paid",
  },
  {
    key: "astroReports",
    title: "Astro reports to prepare",
    note: "Paid, customer is waiting",
    action: "Prepare",
    to: "/admin/astro-report",
  },
  {
    key: "tirthRequests",
    title: "Tirth puja bookings",
    note: "New requests",
    action: "Review",
    to: "/admin/tirth/puja-bookings",
  },
  {
    key: "tirthEnquiries",
    title: "Tirth puja enquiries",
    note: "No reply marked yet",
    action: "Reply",
    to: "/admin/tirth/puja-enquiries",
  },
  {
    key: "unpaid",
    title: "Payments pending",
    note: "Booked but not paid",
    action: "Check",
    to: "/admin/bookings?paymentStatus=Pending",
  },
];

const bookingIcon = (booking: UpcomingBooking): NavIconName =>
  booking.service === "COMMUNITY_PUJA" ? "upcomingPuja" : (SERVICES[booking.service]?.icon ?? "bookings");

/** The one thing the admin should know about a booking: unpaid and unconfirmed come before "Confirmed". */
const bookingState = ({ status, payment }: UpcomingBooking) => {
  if (status === "Payment Review Required") return { label: "Slot clash", waiting: true };
  if (status === "Pending") return { label: "To confirm", waiting: true };
  if (payment === "Pending") return { label: "Not paid", waiting: true };
  return { label: status, waiting: false };
};

export default function Dashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>("30d");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getDashboard(period)
      .then((result) => active && setData(result))
      .catch((reason: Error) => active && setError(reason.message || "The dashboard could not be loaded."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [period, attempt]);

  const problem = error && (
    <div className="db-panel db-error" role="alert">
      <p>{error}</p>
      <button type="button" className="db-open" onClick={retry}>
        Try again
      </button>
    </div>
  );

  if (!data) {
    return (
      <div className="db" aria-busy={loading}>
        <h1>Dashboard</h1>
        {problem || (
          <>
            <p className="sr-only" role="status">
              Loading the dashboard
            </p>
            <div className="db-services" aria-hidden="true">
              {Object.keys(SERVICES).map((key) => (
                <div key={key} className="db-blank" />
              ))}
            </div>
            <div className="db-blank is-tall" aria-hidden="true" />
          </>
        )}
      </div>
    );
  }

  const { today, services, attention, upcoming, totals, payments } = data;
  const tasks = TASKS.filter((task) => attention[task.key] > 0);
  const figures = [
    { label: "Total revenue", value: money(totals.revenue), note: `${money(totals.revenueMonth)} this month` },
    { label: "Total bookings", value: count(totals.bookings), note: `${count(totals.bookingsMonth)} this month` },
    {
      label: "Paid bookings",
      value: count(totals.paidBookings),
      note: totals.bookings ? `${Math.round((totals.paidBookings / totals.bookings) * 100)}% of all bookings` : "None yet",
    },
    { label: "Customers", value: count(totals.customers), note: `${count(totals.customersMonth)} new this month` },
    {
      label: "Astro reports sold",
      value: count(totals.astroReports),
      note: `${count(totals.astroReportsMonth)} this month`,
    },
    { label: "Prasad products", value: count(totals.prasadProducts), note: `${count(totals.prasadLive)} live on website` },
  ];

  return (
    <div className="db" aria-busy={loading}>
      <header>
        <h1>Dashboard</h1>
        <p className="db-date">{longDate(today)}</p>
      </header>
      {problem}

      <section aria-labelledby="db-services">
        <div className="db-sec">
          <h2 id="db-services">Services</h2>
          <div className="db-seg" role="group" aria-label="Show services for">
            {PERIODS.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className={`db-services${loading ? " is-loading" : ""}`}>
          {services.map(({ service, bookings, received, toConfirm }) => {
            const { name, icon, to } = SERVICES[service];
            return (
              <Link key={service} to={to} className="db-service">
                <div className="db-service-top">
                  <span className="db-disc">
                    <NavIcon name={icon} size={36} />
                  </span>
                  <h3>{name}</h3>
                </div>
                <p className="db-count">
                  <strong>{count(bookings)}</strong> <span>{bookings === 1 ? "booking" : "bookings"}</span>
                </p>
                <p className="db-money">{money(received)} received</p>
                <p className={`db-todo${toConfirm ? "" : " is-clear"}`}>
                  {toConfirm ? `${count(toConfirm)} to confirm` : "Nothing to confirm"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="db-row">
        <section className="db-panel db-attention" aria-labelledby="db-attention">
          <h2 id="db-attention">Needs your attention</h2>
          {tasks.length === 0 ? (
            <p className="db-empty">All done. Nothing is waiting for you.</p>
          ) : (
            <ul className="db-tasks">
              {tasks.map(({ key, title, note, action, to }) => (
                <li key={key}>
                  <Link to={to}>
                    <strong>{count(attention[key])}</strong>
                    <div>
                      <b>{title}</b>
                      <small>{note}</small>
                    </div>
                    <span className="db-open">{action}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="db-panel" aria-labelledby="db-upcoming">
          <div className="db-panel-head">
            <h2 id="db-upcoming">Upcoming bookings</h2>
            <Link className="db-link" to="/admin/bookings">
              All bookings
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="db-empty">No bookings are coming up.</p>
          ) : (
            <div className="db-table">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Service</th>
                    <th scope="col">Customer</th>
                    <th scope="col">When</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming.map((booking) => {
                    const state = bookingState(booking);
                    return (
                      <tr key={`${booking.source}-${booking.id}`}>
                        <td>
                          <Link className="db-what" to={getBookingDetailRoute(booking.source, booking.id)}>
                            <NavIcon name={bookingIcon(booking)} size={24} />
                            <b>{booking.name}</b>
                          </Link>
                        </td>
                        <td>
                          {booking.customer || "No name"}
                          {booking.phone && <small>{booking.phone}</small>}
                        </td>
                        <td>
                          <b>{relativeDate(booking.date, today)}</b>
                          {booking.time && <small>{booking.time}</small>}
                        </td>
                        <td>
                          <span className={`db-chip${state.waiting ? " is-wait" : ""}`}>{state.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <nav className="db-panel db-addbar" aria-labelledby="db-add">
        <h2 id="db-add">Add new</h2>
        <div>
          {ADD_NEW.map(({ label, icon, to }) => (
            <Link key={to} to={to}>
              <NavIcon name={icon} size={25} />
              {label}
              <Plus size={17} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </nav>

      <section className="db-overview" aria-labelledby="db-overview">
        <div className="db-sec">
          <div>
            <h2 id="db-overview">Business overview</h2>
            <p>Everything since the website started</p>
          </div>
        </div>
        <div className="db-panel db-business">
          <dl>
            {figures.map(({ label, value, note }, index) => (
              <div key={label} className={index === 0 ? "is-main" : ""}>
                <dt>{label}</dt>
                <dd>{value}</dd>
                <dd className="db-note">{note}</dd>
              </div>
            ))}
          </dl>
          <div className="db-business-chart">
            <div className="db-panel-head">
              <h3>Payments received, last 14 days</h3>
              <Link className="db-link" to="/admin/payments">
                All payments
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <PaymentsChart days={payments} />
          </div>
        </div>
      </section>
    </div>
  );
}