import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Download, MessageCircle, RefreshCw, Search, SlidersHorizontal, X } from "lucide-react";

import NavIcon from "@/components/sidebar/NavIcon";
import bookingAdminService from "@/services/bookingAdminService";
import unifiedBookingAdminService, {
  type UnifiedBooking,
  type UnifiedBookingFilters,
} from "@/services/unifiedBookingAdminService";
import { count, money } from "./dashboard/format";
import BookingDrawer from "./bookings/BookingDrawer";
import ChangeDialog from "./bookings/ChangeDialog";
import WhatsAppDialog from "./bookings/WhatsAppDialog";
import { whatsappNumber } from "./bookings/bookingMessage";
import {
  CHANGE_LABEL,
  SERVICES,
  allowedChanges,
  dayLabel,
  paymentLabel,
  saveChange,
  serviceOf,
  statusLabel,
  toCsv,
  todayInIndia,
  type Change,
} from "./bookings/bookingRules";
import "./bookings/bookings.css";

const PAGE_SIZE = 25;
const EXPORT_LIMIT = 5000;
const NEWEST = "createdAt-desc";

const SORTS = [
  { value: NEWEST, label: "Newest booking first" },
  { value: "createdAt-asc", label: "Oldest booking first" },
  { value: "date-asc", label: "Service date, soonest first" },
  { value: "date-desc", label: "Service date, latest first" },
  { value: "amount-desc", label: "Amount, high to low" },
  { value: "amount-asc", label: "Amount, low to high" },
];
const BOOKING_STATUSES = [
  { value: "Pending", label: "Not confirmed" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Rescheduled", label: "Rescheduled" },
  { value: "Payment Review Required", label: "Slot clash" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
];
const PAYMENT_STATUSES = [
  { value: "Paid", label: "Paid" },
  { value: "Pending", label: "Not paid" },
  { value: "Failed", label: "Failed" },
  { value: "Refund Pending", label: "Refund pending" },
  { value: "Refund Failed", label: "Refund failed" },
  { value: "Refunded", label: "Refunded" },
];

// The filters live in the address bar, so Back, a refresh and links from the dashboard all keep them.
const FILTER_KEYS = ["bookingStatus", "paymentStatus", "startDate", "endDate", "sortBy"] as const;
type Filters = Partial<Record<(typeof FILTER_KEYS)[number], string>>;

/** Ready-made filters shown as tabs. */
const getViews = (today: string): { id: string; label: string; filters: Filters; hideEmpty?: boolean }[] => [
  { id: "all", label: "All", filters: {} },
  { id: "confirm", label: "To confirm", filters: { bookingStatus: "Pending", paymentStatus: "Paid" } },
  { id: "clash", label: "Slot clashes", filters: { bookingStatus: "Payment Review Required" }, hideEmpty: true },
  { id: "upcoming", label: "Upcoming", filters: { bookingStatus: "Confirmed", startDate: today, sortBy: "date-asc" } },
  { id: "unpaid", label: "Not paid", filters: { paymentStatus: "Pending" } },
  { id: "completed", label: "Completed", filters: { bookingStatus: "Completed" } },
  { id: "cancelled", label: "Cancelled", filters: { bookingStatus: "Cancelled" } },
];

export default function AllBookings() {
  const [params, setParams] = useSearchParams();
  const today = todayInIndia();
  const views = useMemo(() => getViews(today), [today]);

  const search = params.get("search") ?? "";
  const service = SERVICES.some(({ value }) => value === params.get("service")) ? params.get("service")! : "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const filterText = FILTER_KEYS.map((key) => params.get(key) ?? "").join("|");
  const filters = useMemo<Filters>(() => {
    const values = filterText.split("|");
    return Object.fromEntries(FILTER_KEYS.map((key, index) => [key, values[index]]).filter(([, value]) => value));
  }, [filterText]);

  const activeView = views.find((view) => FILTER_KEYS.every((key) => (view.filters[key] ?? "") === (filters[key] ?? "")));

  /** Changes some filters and goes back to page 1, unless the page itself is what changes. */
  const update = useCallback(
    (changes: Record<string, string | undefined>, replace = false) =>
      setParams(
        (now) => {
          const next = new URLSearchParams(now);
          next.delete("page");
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          return next;
        },
        { replace },
      ),
    [setParams],
  );
  const setFilters = (next: Filters) => update(Object.fromEntries(FILTER_KEYS.map((key) => [key, next[key]])));

  /* ---------- Search box: waits for a pause in typing ---------- */
  const [draft, setDraft] = useState(search);
  const lastSearch = useRef(search);
  useEffect(() => {
    if (search !== lastSearch.current) {
      lastSearch.current = search;
      setDraft((now) => (now.trim() === search ? now : search));
    }
  }, [search]);
  useEffect(() => {
    const wanted = draft.trim();
    if (wanted === lastSearch.current) return;
    const timer = setTimeout(() => {
      lastSearch.current = wanted;
      update({ search: wanted }, true);
    }, 350);
    return () => clearTimeout(timer);
  }, [draft, update]);

  /* ---------- Data ---------- */
  const base = useMemo<UnifiedBookingFilters>(
    () => ({ search: search || undefined, serviceCategory: service || undefined }),
    [search, service],
  );
  const [bookings, setBookings] = useState<UnifiedBooking[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    unifiedBookingAdminService
      .getUnifiedBookings({ ...base, ...filters, page, limit: PAGE_SIZE })
      .then((result) => {
        if (!active) return;
        setBookings(result.data ?? []);
        setTotal(result.total ?? 0);
      })
      .catch((reason: Error) => active && setError(reason.message || "The bookings could not be loaded."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [base, filters, page, version]);

  // The numbers on the tabs. If one fails, that tab simply shows no number.
  useEffect(() => {
    let active = true;
    Promise.allSettled(
      views.map((view) => unifiedBookingAdminService.getUnifiedBookings({ ...base, ...view.filters, page: 1, limit: 1 })),
    ).then((results) => {
      if (!active) return;
      setCounts(
        Object.fromEntries(
          results.flatMap((result, index) => (result.status === "fulfilled" ? [[views[index].id, result.value.total ?? 0]] : [])),
        ),
      );
    });
    return () => {
      active = false;
    };
  }, [base, views, version]);

  // After the last booking of the last page moves elsewhere, step back to a page that exists.
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => {
    if (!loading && !error && page > pages) update({ page: pages > 1 ? String(pages) : undefined }, true);
  }, [loading, error, page, pages, update]);

  /* ---------- Details and changes ---------- */
  const [opened, setOpened] = useState<UnifiedBooking | null>(null);
  const [messaging, setMessaging] = useState<UnifiedBooking | null>(null);
  const [asking, setAsking] = useState<{ booking: UnifiedBooking; change: "Completed" | "Cancelled"; earlierNotes?: string | null } | null>(null);
  const [saving, setSaving] = useState("");
  const [askError, setAskError] = useState("");
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), message.bad ? 9000 : 5000);
    return () => clearTimeout(timer);
  }, [message]);

  const apply = async (booking: UnifiedBooking, change: Change, notes?: string) => {
    setSaving(booking.recordId);
    setAskError("");
    try {
      const { data } = await saveChange(booking, change, notes);
      const updated = { ...booking, bookingStatus: data?.bookingStatus ?? change, paymentStatus: data?.paymentStatus ?? booking.paymentStatus };
      setOpened((now) => (now?.recordId === booking.recordId ? updated : now));
      setAsking(null);
      const verb = { Confirmed: "confirmed", Completed: "marked completed", Cancelled: "cancelled" }[change];
      setMessage({ text: `${booking.customerName || booking.bookingReference}'s booking is ${verb}.` });
      reload();
    } catch (reason) {
      const text = (reason as Error).message || "The change could not be saved.";
      if (change === "Confirmed") setMessage({ text, bad: true });
      else setAskError(text);
    } finally {
      setSaving("");
    }
  };

  const requestChange = (booking: UnifiedBooking, change: Change, earlierNotes?: string | null) => {
    if (change === "Confirmed") return apply(booking, change);
    setAskError("");
    setAsking({ booking, change, earlierNotes });
  };

  const saveAsked = async (note: string) => {
    if (!asking) return;
    const { booking, change } = asking;
    if (!note) return apply(booking, change);
    let earlier = asking.earlierNotes;
    if (earlier === undefined) {
      // The server replaces the notes, so read the present ones first and add to them.
      setSaving(booking.recordId);
      try {
        earlier = (
          booking.sourceType === "CONSULTATION"
            ? await bookingAdminService.getBookingById(booking.recordId)
            : await unifiedBookingAdminService.getRitualBookingById(booking.recordId)
        ).data.notes;
      } catch (reason) {
        setAskError((reason as Error).message || "The change could not be saved.");
        setSaving("");
        return;
      }
    }
    return apply(booking, change, `${earlier ? `${earlier}\n` : ""}[${change}, ${today}] ${note}`);
  };

  /* ---------- Export ---------- */
  const [exporting, setExporting] = useState(false);
  const exportCsv = async () => {
    setExporting(true);
    try {
      const all: UnifiedBooking[] = [];
      let from = 1;
      let found = 0;
      do {
        const result = await unifiedBookingAdminService.getUnifiedBookings({ ...base, ...filters, page: from, limit: 100 });
        found = result.total ?? 0;
        if (!result.data?.length) break;
        all.push(...result.data);
        from += 1;
      } while (all.length < found && all.length < EXPORT_LIMIT);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([toCsv(all)], { type: "text/csv;charset=utf-8" }));
      link.download = `bookings-${today}.csv`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      setMessage({
        text: all.length < found ? `Downloaded the first ${count(all.length)} of ${count(found)} bookings.` : `Downloaded ${count(all.length)} bookings.`,
      });
    } catch (reason) {
      setMessage({ text: (reason as Error).message || "The download did not finish.", bad: true });
    } finally {
      setExporting(false);
    }
  };

  const [showFilters, setShowFilters] = useState(() => !activeView);
  const extraFilters = activeView ? 0 : FILTER_KEYS.filter((key) => filters[key]).length;
  const narrowed = Boolean(search || service || Object.keys(filters).length);
  const clearAll = () => {
    setDraft("");
    lastSearch.current = "";
    setParams({});
  };
  const select = (id: keyof Filters, label: string, any: string, options: { value: string; label: string }[]) => (
    <label>
      {label}
      <select value={filters[id] ?? ""} onChange={(event) => update({ [id]: event.target.value })}>
        {any && <option value="">{any}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value === NEWEST ? "" : option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="bk">
      <header className="bk-head">
        <div>
          <h1>Bookings</h1>
          <p>Every puja, ritual and astrologer booking in one place</p>
        </div>
        <div>
          <button type="button" className="bk-button" onClick={reload} disabled={loading}>
            <RefreshCw size={17} aria-hidden="true" /> Refresh
          </button>
          <button type="button" className="bk-button" onClick={exportCsv} disabled={exporting || total === 0}>
            <Download size={17} aria-hidden="true" /> {exporting ? "Preparing" : "Download Excel (CSV)"}
          </button>
        </div>
      </header>

      <div className="bk-views" role="group" aria-label="Show">
        {views
          .filter((view) => !view.hideEmpty || counts[view.id] > 0 || view === activeView)
          .map((view) => (
            <button key={view.id} type="button" aria-pressed={view === activeView} onClick={() => setFilters(view.filters)}>
              {view.label}
              {counts[view.id] !== undefined && <span>{count(counts[view.id])}</span>}
            </button>
          ))}
      </div>

      <div className="bk-panel">
        <div className="bk-tools">
          <div className="bk-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Name, phone, email or booking ID"
              aria-label="Search bookings"
            />
            {draft && (
              <button type="button" className="bk-icon" onClick={() => setDraft("")} aria-label="Clear search">
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            className="bk-button"
            aria-expanded={showFilters}
            aria-controls="bk-filters"
            onClick={() => setShowFilters((now) => !now)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" /> Filters and sorting
            {extraFilters > 0 && <b>{extraFilters}</b>}
          </button>
          {narrowed && (
            <button type="button" className="bk-clear" onClick={clearAll}>
              Clear all
            </button>
          )}
        </div>

        {showFilters && (
          <div className="bk-filters" id="bk-filters">
            {select("bookingStatus", "Booking status", "Any", BOOKING_STATUSES)}
            {select("paymentStatus", "Payment", "Any", PAYMENT_STATUSES)}
            <label>
              Service date from
              <input type="date" value={filters.startDate ?? ""} max={filters.endDate} onChange={(event) => update({ startDate: event.target.value })} />
            </label>
            <label>
              Service date to
              <input type="date" value={filters.endDate ?? ""} min={filters.startDate} onChange={(event) => update({ endDate: event.target.value })} />
            </label>
            {select("sortBy", "Sort by", "", SORTS)}
          </div>
        )}

        <div className="bk-services" role="group" aria-label="Service">
          <button type="button" aria-pressed={!service} onClick={() => update({ service: undefined })}>
            All services
          </button>
          {SERVICES.map(({ value, label, icon }) => (
            <button key={value} type="button" aria-pressed={service === value} onClick={() => update({ service: value })}>
              <NavIcon name={icon} size={21} />
              {label}
            </button>
          ))}
        </div>

        {error ? (
          <div className="bk-error" role="alert">
            <p>{error}</p>
            <button type="button" className="bk-button" onClick={reload}>
              Try again
            </button>
          </div>
        ) : loading && bookings.length === 0 ? (
          <p className="bk-wait" role="status">
            Loading bookings
          </p>
        ) : bookings.length === 0 ? (
          <div className="bk-none">
            <NavIcon name="bookings" size={46} />
            <h2>{narrowed ? "No bookings match" : "No bookings yet"}</h2>
            <p>{narrowed ? "Try another tab, or clear the search and filters." : "New bookings from the website will appear here."}</p>
            {narrowed && (
              <button type="button" className="bk-button" onClick={clearAll}>
                Show all bookings
              </button>
            )}
          </div>
        ) : (
          <>
            <div className={`bk-table${loading ? " is-loading" : ""}`} aria-busy={loading}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Service</th>
                    <th scope="col">Customer</th>
                    <th scope="col">When</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Status</th>
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => {
                    const status = statusLabel(booking.bookingStatus);
                    const payment = paymentLabel(booking.paymentStatus);
                    // The next step worth offering in the list: confirm, or complete once the day has come.
                    const next = allowedChanges(booking).find(
                      (change) => change === "Confirmed" || (change === "Completed" && booking.bookingDate?.slice(0, 10) <= today),
                    );
                    const name = booking.customerName || "No name";
                    return (
                      <tr key={`${booking.sourceType}-${booking.recordId}`} onClick={() => setOpened(booking)}>
                        <td>
                          <div className="bk-service">
                            <NavIcon name={serviceOf(booking.serviceCategory).icon} size={27} />
                            <div>
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setOpened(booking);
                                }}
                              >
                                {booking.serviceName}
                              </button>
                              <small>{booking.bookingReference}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <b>{name}</b>
                          <small>{booking.customerPhone || booking.customerEmail || "No contact"}</small>
                        </td>
                        <td>
                          <b>{dayLabel(booking.bookingDate, today)}</b>
                          <small>{booking.bookingTime || "No time given"}</small>
                        </td>
                        <td>
                          <b>{money(booking.amount)}</b>
                          <small className={`bk-text-${payment.tone}`}>{payment.label}</small>
                        </td>
                        <td>
                          <em className={`bk-chip is-${status.tone}`}>{status.label}</em>
                        </td>
                        <td onClick={(event) => event.stopPropagation()}>
                          <div className="bk-actions">
                            {next && (
                              <button
                                type="button"
                                className={`bk-button is-small${next === "Confirmed" ? " is-main" : ""}`}
                                disabled={saving === booking.recordId}
                                onClick={() => requestChange(booking, next)}
                                aria-label={`${CHANGE_LABEL[next]}: ${name}`}
                              >
                                {saving === booking.recordId ? "Saving" : CHANGE_LABEL[next]}
                              </button>
                            )}
                            {whatsappNumber(booking.customerPhone) && (
                              <button type="button" className="bk-icon" onClick={() => setMessaging(booking)} aria-label={`WhatsApp ${name}`} title={`WhatsApp ${name}`}>
                                <MessageCircle size={20} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <nav className="bk-pages" aria-label="Pages">
              <p>
                {count((page - 1) * PAGE_SIZE + 1)} to {count((page - 1) * PAGE_SIZE + bookings.length)} of {count(total)}
              </p>
              {pages > 1 && (
                <div>
                  <button type="button" className="bk-button" disabled={page <= 1} onClick={() => update({ page: page > 2 ? String(page - 1) : undefined })}>
                    <ChevronLeft size={18} aria-hidden="true" /> Previous
                  </button>
                  <span>
                    Page {page} of {pages}
                  </span>
                  <button type="button" className="bk-button" disabled={page >= pages} onClick={() => update({ page: String(page + 1) })}>
                    Next <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              )}
            </nav>
          </>
        )}
      </div>

      {opened && (
        <BookingDrawer
          key={opened.recordId}
          booking={opened}
          busy={saving === opened.recordId}
          onClose={() => setOpened(null)}
          onWhatsApp={() => setMessaging(opened)}
          onChange={(change, earlierNotes) => requestChange(opened, change, earlierNotes)}
        />
      )}
      {asking && (
        <ChangeDialog
          booking={asking.booking}
          change={asking.change}
          busy={saving === asking.booking.recordId}
          error={askError}
          onSave={saveAsked}
          onClose={() => setAsking(null)}
        />
      )}
      {messaging && (
        <WhatsAppDialog
          booking={messaging}
          onClose={() => setMessaging(null)}
          onSent={() => {
            setMessage({ text: `Image and message sent to WhatsApp for ${messaging.customerName || messaging.customerPhone}.` });
            setMessaging(null);
          }}
        />
      )}
      <Toast message={message} />
    </div>
  );
}

/** Kept in the page at all times so screen readers announce it; a popover, so it shows above open dialogs. */
function Toast({ message }: { message: { text: string; bad?: boolean } | null }) {
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = node.current;
    if (!element?.showPopover) return;
    if (element.matches(":popover-open")) element.hidePopover();
    if (message) element.showPopover();
  }, [message]);
  return (
    <div ref={node} {...{ popover: "manual" }} className={`bk-toast${message?.bad ? " is-bad" : ""}`} role="status">
      {message?.text}
    </div>
  );
}