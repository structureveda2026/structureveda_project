import { useCallback, useEffect, useRef, useState } from "react";
import { resolveMediaUrl } from "@/services/mediaUploadService";
import PujaEditor, { buttonClass, Field, fieldClass, primaryClass } from "./PujaEditor";
import {
  bookingTransitions, catalogueStatuses, categories, destinations, formatPrice, message, pageSize, pujaAdmin,
  type Booking, type BookingDetail, type Puja,
} from "./pujaAdmin.service";

function usePage<T>(query: () => Promise<{ items: T[]; total: number }>) {
  const [result, setResult] = useState<{ items: T[]; total: number }>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    query().then((data) => {
      if (current) setResult(data);
    }).catch((cause) => {
      if (current) setError(message(cause));
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [query, revision]);
  return { result, error, loading, reload: () => setRevision((value) => value + 1) };
}

function Pagination({ page, setPage, total }: { page: number; setPage: (page: number) => void; total: number }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1 && page <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-end gap-2 text-sm">
      <button type="button" className={buttonClass} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button type="button" className={buttonClass} disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </nav>
  );
}

function SearchField({ value, active, onChange, onSearch, onClear, label, limit }: {
  value: string;
  active: boolean;
  onChange: (value: string) => void;
  onSearch: () => void;
  onClear: () => void;
  label: string;
  limit: number;
}) {
  return (
    <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); onSearch(); }}>
      <div className="min-w-0 flex-1">
        <Field label={label}>
          <input type="text" className={fieldClass} value={value} maxLength={limit}
            onChange={(event) => onChange(event.target.value)} />
        </Field>
      </div>
      <button type="submit" className={buttonClass}>Search</button>
      {(value || active) && <button type="button" className={buttonClass} onClick={onClear}>Clear search</button>}
    </form>
  );
}

function ErrorMessage({ error, retry }: { error: string; retry?: () => void }) {
  if (!error) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
      <p>{error}</p>
      {retry && <button type="button" onClick={retry} className={buttonClass}>Retry</button>}
    </div>
  );
}

function ConfirmChange({ title, description, action, busy, destructive, onConfirm, onCancel }: {
  title: string;
  description: string;
  action: string;
  busy: boolean;
  destructive: boolean;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby="puja-confirm-title" aria-describedby="puja-confirm-description"
      onCancel={(event) => { event.preventDefault(); if (!busy) onCancel(); }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-cream-200 bg-white p-5 text-charcoal-900 shadow-xl backdrop:bg-charcoal-900/50 sm:p-6">
      <h2 id="puja-confirm-title" className="text-lg font-semibold">{title}</h2>
      <p id="puja-confirm-description" className="mt-2 break-words text-sm text-charcoal-600">{description}</p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" autoFocus className={buttonClass} disabled={busy} onClick={onCancel}>Back</button>
        <button type="button" className={destructive ? `${primaryClass} !bg-red-700 hover:!bg-red-800` : primaryClass}
          disabled={busy} onClick={onConfirm}>{busy ? "Saving…" : action}</button>
      </div>
    </dialog>
  );
}

const cardClass = "rounded-xl border border-cream-200 bg-white p-4 shadow-sm";
const dangerButtonClass = "inline-flex min-h-11 items-center justify-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50";

const statusStyles: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  draft: "bg-amber-50 text-amber-800 border border-amber-200",
  archived: "bg-stone-100 text-stone-600 border border-stone-200",
  confirmed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  completed: "bg-sky-50 text-sky-700 border border-sky-200",
  requested: "bg-amber-50 text-amber-800 border border-amber-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
  closed: "bg-stone-100 text-stone-600 border border-stone-200",
};

function Status({ status }: { status: string }) {
  const tone = statusStyles[status] ?? "bg-cream-100 text-charcoal-700 border border-cream-200";
  return <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tone}`}>{status}</span>;
}

export default function PujaManagementPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [destination, setDestination] = useState("");
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const query = useCallback(() => pujaAdmin.list(page, status, destination, search), [page, status, destination, search]);
  const { result, error, loading, reload } = usePage(query);
  const [editing, setEditing] = useState<Puja | null | undefined>(undefined);
  const [confirm, setConfirm] = useState<
    | { kind: "status"; puja: Puja; status: Puja["status"]; label: string }
    | { kind: "delete"; puja: Puja }
  >();
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing !== undefined) editorRef.current?.focus();
  }, [editing]);

  async function handleConfirm() {
    if (!confirm) return;
    setSaving(true);
    setActionError("");
    try {
      if (confirm.kind === "delete") {
        await pujaAdmin.remove(confirm.puja.recordId);
        setNotice(`${confirm.puja.title} was deleted.`);
        if (editing?.recordId === confirm.puja.recordId) setEditing(undefined);
      } else {
        await pujaAdmin.setStatus(confirm.puja.recordId, confirm.status);
        setNotice(`${confirm.puja.title} is now ${confirm.status}.`);
      }
      reload();
    } catch (cause) {
      setActionError(message(cause));
    } finally {
      setConfirm(undefined);
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="tirth-pujas-heading" className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 id="tirth-pujas-heading" className="text-2xl font-semibold text-charcoal-900">Tirth Pujas</h1><p className="mt-1 text-sm text-charcoal-600">Manage puja offerings, packages and publishing.</p></div>
        <button type="button" className={primaryClass} onClick={() => setEditing(null)}>New puja</button>
      </header>
      {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      <ErrorMessage error={actionError} />
      {editing !== undefined && (
        <div ref={editorRef} tabIndex={-1}>
          <PujaEditor key={editing?.recordId ?? "new"} puja={editing} onClose={() => setEditing(undefined)} onSaved={() => {
            setNotice(editing ? "Puja updated." : "Puja draft created.");
            setEditing(undefined);
            reload();
          }} />
        </div>
      )}
      <div className={`${cardClass} grid items-end gap-3 lg:grid-cols-[minmax(0,2fr)_1fr_1fr]`}>
        <SearchField label="Puja name, temple or slug" limit={120} value={searchText} active={Boolean(search)} onChange={setSearchText}
          onSearch={() => { setSearch(searchText.trim()); setPage(1); }}
          onClear={() => { setSearchText(""); setSearch(""); setPage(1); }} />
        <Field label="Destination"><select value={destination} className={fieldClass} onChange={(e) => { setDestination(e.target.value); setPage(1); }}>
          <option value="">All destinations</option>
          {destinations.map((name) => <option key={name} value={name}>{name}</option>)}
        </select></Field>
        <Field label="Status"><select value={status} className={fieldClass} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {catalogueStatuses.map((name) => <option key={name} value={name}>{name}</option>)}
        </select></Field>
      </div>
      <ErrorMessage error={error} retry={reload} />
      {loading && <p role="status" className={cardClass}>Loading pujas…</p>}
      {!loading && !error && result?.items.length === 0 && <p className={cardClass}>No pujas match these filters.</p>}
      {!loading && !error && result && (
        <>
          <ul className="space-y-3">
            {result.items.map((puja) => {
              const imageSrc = resolveMediaUrl(puja.image) || puja.image;
              return (
                <li key={puja.recordId} className={`${cardClass} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
                  <div className="flex min-w-0 items-start gap-3.5">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={puja.title}
                        className="h-16 w-20 shrink-0 rounded-lg border border-cream-200 bg-cream-50 object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-cream-300 bg-cream-50 text-[11px] font-medium text-charcoal-400">
                        No image
                      </div>
                    )}
                    <div className="min-w-0 space-y-1.5">
                      <h2 className="break-words text-base font-semibold text-charcoal-900">{puja.title}</h2>
                      <p className="text-sm text-charcoal-600">{puja.temple}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-600">
                        <Status status={puja.status} />
                        <span className="rounded-full bg-cream-100 px-2.5 py-0.5 font-medium capitalize text-charcoal-700">{puja.destination}</span>
                        <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-charcoal-700">{categories[puja.categorySlug] ?? puja.categorySlug}</span>
                        <span>{puja.packages.length} packages · From {formatPrice(puja.startingPrice)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:shrink-0">
                    <button type="button" className={buttonClass} onClick={() => setEditing(puja)}>Edit<span className="sr-only"> {puja.title}</span></button>
                    {puja.status === "draft" && <button type="button" className={buttonClass} onClick={() => setConfirm({ kind: "status", puja, status: "published", label: "Publish" })}>Publish</button>}
                    {puja.status !== "draft" && <button type="button" className={buttonClass} onClick={() => setConfirm({ kind: "status", puja, status: "draft", label: puja.status === "archived" ? "Restore as draft" : "Unpublish" })}>{puja.status === "archived" ? "Restore as draft" : "Unpublish"}</button>}
                    {puja.status !== "archived" && <button type="button" className={buttonClass} onClick={() => setConfirm({ kind: "status", puja, status: "archived", label: "Archive" })}>Archive</button>}
                    <button type="button" className={dangerButtonClass} onClick={() => setConfirm({ kind: "delete", puja })}>Delete<span className="sr-only"> {puja.title}</span></button>
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination page={page} setPage={setPage} total={result.total} />
        </>
      )}
      {confirm && (
        <ConfirmChange
          title={confirm.kind === "delete" ? "Delete puja" : `${confirm.label} puja`}
          description={confirm.kind === "delete"
            ? `Permanently delete "${confirm.puja.title}"? Pujas with existing bookings cannot be deleted.`
            : confirm.puja.title}
          action={confirm.kind === "delete" ? "Delete" : confirm.label}
          destructive={confirm.kind === "delete" || confirm.status === "archived"}
          busy={saving}
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(undefined)}
        />
      )}
    </section>
  );
}

function BookingDetails({ booking }: { booking: BookingDetail }) {
  const { request, quote } = booking;
  const entries = [
    ["Devotee", request.devoteeName], ["WhatsApp", request.devoteePhone], ["Message", request.message], ["Email", request.devoteeEmail],
    ["Gotra", request.gotra], ["Sankalp", request.wish],
    ["Family members", request.familyMembers?.join(", ")], ["Attendees", request.attendeeCount],
    ["Ancestor", request.pitru && [request.pitru.name, request.pitru.relation, request.pitru.tithi].filter(Boolean).join(" · ")],
    ["Birth details", request.birth && [request.birth.date, request.birth.time, request.birth.place].filter(Boolean).join(" · ")],
    ["Prasad delivery", request.delivery && [request.delivery.name, request.delivery.phone, request.delivery.address, request.delivery.city, request.delivery.pincode].join(", ")],
    ["Package", quote.packageName && quote.packageAmount != null ? `${quote.packageName} · ${formatPrice(quote.packageAmount)}` : null],
    ...quote.addons.map((addon) => ["Add-on", `${addon.name} · ${formatPrice(addon.amount)}`]),
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {entries.map(([label, value], index) => value ? (
        <div key={`${label}-${index}`} className="min-w-0">
          <dt className="text-xs font-medium text-charcoal-600">{label}</dt>
          <dd className="break-words text-sm text-charcoal-900">{value}</dd>
        </div>
      ) : null)}
    </dl>
  );
}

export function PujaBookingsPage({ enquiriesOnly = false }: { enquiriesOnly?: boolean }) {
  return <PujaRequests key={enquiriesOnly ? "enquiry" : "booking"} enquiriesOnly={enquiriesOnly} />;
}

function PujaRequests({ enquiriesOnly }: { enquiriesOnly: boolean }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const kind = enquiriesOnly ? "enquiry" : "booking";
  const query = useCallback(() => pujaAdmin.listBookings(page, status, kind, search), [page, status, kind, search]);
  const { result, error, loading, reload } = usePage(query);
  const [selection, setSelection] = useState<string>();
  const [detail, setDetail] = useState<BookingDetail>();
  const [detailError, setDetailError] = useState("");
  const [confirm, setConfirm] = useState<Booking["status"]>();
  const [saving, setSaving] = useState(false);
  const detailRequest = useRef(0);

  async function open(id: string) {
    const token = ++detailRequest.current;
    setSelection(id);
    setDetail(undefined);
    setDetailError("");
    try {
      const booking = await pujaAdmin.booking(id);
      if (token === detailRequest.current) setDetail(booking);
    } catch (cause) {
      if (token === detailRequest.current) setDetailError(message(cause));
    }
  }

  async function changeStatus() {
    if (!detail || !confirm) return;
    setSaving(true);
    setDetailError("");
    try {
      const updated = await pujaAdmin.setBookingStatus(detail.bookingId, confirm);
      setDetail({ ...detail, ...updated });
      reload();
    } catch (cause) {
      setDetailError(message(cause));
    } finally {
      setConfirm(undefined);
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="tirth-puja-bookings-heading" className="space-y-5">
      <header>
        <h1 id="tirth-puja-bookings-heading" className="text-2xl font-semibold text-charcoal-900">{enquiriesOnly ? "Puja Enquiries" : "Puja Bookings"}</h1>
        <p className="mt-1 text-sm text-charcoal-600">{enquiriesOnly ? "Review website enquiries and follow up with devotees." : "Review puja requests and update their booking status."}</p>
      </header>
      <div className={`${cardClass} grid items-end gap-3 lg:grid-cols-[minmax(0,2fr)_1fr]`}>
        <SearchField label={enquiriesOnly ? "Enquiry ID or WhatsApp number" : "Booking ID or WhatsApp number"}
          limit={60} value={searchText} active={Boolean(search)} onChange={setSearchText}
          onSearch={() => { setSearch(searchText.trim()); setPage(1); }}
          onClear={() => { setSearchText(""); setSearch(""); setPage(1); }} />
        <Field label={enquiriesOnly ? "Enquiry status" : "Booking status"}><select value={status} className={fieldClass} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {Object.keys(bookingTransitions).map((name) => <option key={name} value={name}>{enquiriesOnly && name === "cancelled" ? "closed" : name}</option>)}
        </select></Field>
      </div>
      <ErrorMessage error={error} retry={reload} />
      {loading && <p role="status" className={cardClass}>{enquiriesOnly ? "Loading enquiries…" : "Loading bookings…"}</p>}
      {!loading && !error && result?.items.length === 0 && <p className={cardClass}>{enquiriesOnly ? "No enquiries match this filter." : "No bookings match this filter."}</p>}
      {!loading && !error && result && (
        <>
          <ul className="space-y-3">
            {result.items.map((booking) => (
              <li key={booking.bookingId} className={`${cardClass} space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h2 className="break-words font-semibold text-charcoal-900">{booking.title}</h2>
                    <p className="text-sm text-charcoal-600">
                      {booking.kind === "enquiry"
                        ? [booking.temple, "Enquiry", booking.pujaDate && `Preferred date ${booking.pujaDate}`].filter(Boolean).join(" · ")
                        : [booking.temple, booking.mode, booking.pujaDate || "Festival date pending", booking.slot, booking.amount != null && formatPrice(booking.amount)].filter(Boolean).join(" · ")}
                    </p>
                    <Status status={requestStatus(selection === booking.bookingId && detail ? detail : booking)} />
                  </div>
                  <button type="button" className={buttonClass} aria-expanded={selection === booking.bookingId} disabled={saving} onClick={() => {
                    if (selection === booking.bookingId) {
                      detailRequest.current += 1;
                      setSelection(undefined);
                      setDetail(undefined);
                    } else {
                      void open(booking.bookingId);
                    }
                  }}>{selection === booking.bookingId ? "Hide details" : "View details"}</button>
                </div>
                {selection === booking.bookingId && (
                  <div className="space-y-3 border-t border-cream-200 pt-3">
                    <p className="break-all text-xs text-charcoal-600">{booking.kind === "enquiry" ? "Enquiry ID" : "Booking ID"} {booking.bookingId}</p>
                    <ErrorMessage error={detailError} retry={!detail ? () => void open(booking.bookingId) : undefined} />
                    {!detail && !detailError && <p role="status">Loading booking details…</p>}
                    {detail && (
                      <>
                        <BookingDetails booking={detail} />
                        <div className="flex flex-wrap gap-2">
                          {bookingTransitions[detail.status].map((next) => (
                            <button type="button" key={next} className={buttonClass} onClick={() => setConfirm(next)}>{requestAction(detail, next)}</button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Pagination page={page} setPage={setPage} total={result.total} />
        </>
      )}
      {confirm && detail && <ConfirmChange title={requestAction(detail, confirm)} description={detail.title} action={requestAction(detail, confirm)}
        destructive={confirm === "cancelled"} busy={saving} onConfirm={changeStatus} onCancel={() => setConfirm(undefined)} />}
    </section>
  );
}

function requestStatus(booking: Booking) {
  return booking.kind === "enquiry" && booking.status === "cancelled" ? "closed" : booking.status;
}

function requestAction(booking: Booking, status: Booking["status"]) {
  return booking.kind === "enquiry" && status === "cancelled" ? "Close enquiry" : bookingAction[status];
}

const bookingAction: Record<Booking["status"], string> = {
  requested: "Return to requested", confirmed: "Confirm booking", completed: "Mark completed", cancelled: "Cancel booking",
};
