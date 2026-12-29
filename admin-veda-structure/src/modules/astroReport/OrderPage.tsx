import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Copy, ExternalLink, Mail, MessageCircle, Save, Send } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useToast } from "@/context/ToastContext";
import type { ApiError } from "@/services/api";
import SchemaField from "./SchemaForm";
import { clean, type Spec } from "./schema";
import service, { type Booking, type Report, type SendLogEntry, type SendResult } from "./service";
import { Pill, formatWhen } from "./ui";

type Data = Record<string, unknown>;

/** Key order differs between saved and built-in data, so compare with sorted keys. */
const stable = (value: unknown): string =>
  JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v,
  );

export default function OrderPage() {
  const { reference = "" } = useParams();
  const toast = useToast();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [data, setData] = useState<Data>({});
  const [schema, setSchema] = useState<Spec | null>(null);
  const [sends, setSends] = useState<SendLogEntry[]>([]);
  const [results, setResults] = useState<Record<string, SendResult>>({});
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ path: string; message: string }[]>([]);

  const refresh = useCallback(async () => {
    const [b, s] = await Promise.all([service.booking(reference), service.sends(reference)]);
    setBooking(b.booking);
    setSends(s.sends);
  }, [reference]);

  useEffect(() => {
    (async () => {
      try {
        const [r, s] = await Promise.all([service.report(reference), service.schema(), refresh()]);
        setReport(r.report);
        setData((r.report?.data ?? r.suggestion ?? {}) as Data);
        setDirty(!r.report);
        setSchema((s as unknown as { document: Spec }).document);
      } catch (err) {
        setError((err as Error).message);
      }
    })();
  }, [reference, refresh]);

  // Warn before closing the tab with unsaved work.
  useEffect(() => {
    if (!dirty || !report) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, report]);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setFieldErrors([]);
    try {
      await task();
    } catch (err) {
      const e = err as ApiError;
      setFieldErrors(e.data?.errors ?? []);
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      const res = await service.saveReport(reference, clean(schema!, data), report?.version ?? 0);
      setReport(res.report);
      setData(res.report.data);
      setDirty(false);
      toast.success("Report saved.");
    });

  const useSample = () =>
    run(async () => {
      const ok = window.confirm(
        "This copies the SAMPLE person's charts and predictions as a starting point. Replace them with this customer's own before sending. Continue?",
      );
      if (!ok) return;
      const sample = (await service.sample()).data;
      setData({ ...sample, cover: data.cover, profile: data.profile });
      setDirty(true);
    });

  const togglePublish = () =>
    run(async () => {
      const res = report!.status === "PUBLISHED" ? await service.unpublish(reference) : await service.publish(reference);
      setReport(res.report);
    });

  const send = (channels: string[]) =>
    run(async () => {
      const sample = (await service.sample()).data;
      const copied = ["charts", "dasha", "yearly", "monthly"].filter(
        (key) => report!.data[key] && stable(report!.data[key]) === stable(sample[key]),
      );
      if (copied.length) {
        const ok = window.confirm(`Still the SAMPLE person's data: ${copied.join(", ")}. Send it anyway?`);
        if (!ok) return;
      }
      if (!window.confirm(`Send this report to ${booking!.customer.fullName}?`)) return;
      const res = await service.send(reference, channels);
      setResults(res.results);
      setReport((await service.report(reference)).report);
      await refresh();
    });

  const markDelivered = () =>
    run(async () => {
      await service.setDelivery(reference, "DELIVERED");
      await refresh();
      toast.success("Marked as delivered.");
    });

  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(() => toast.success("Copied."), () => toast.error("Could not copy."));

  if (error) return <div className="card p-4 text-sm text-red-700">{error}</div>;
  if (!booking || !schema) return <p className="p-6 text-sm text-charcoal-400">Loading…</p>;

  const b = booking.birthDetails;
  const paid = booking.status === "PAID";
  const canSend = paid && report && !dirty && !busy;
  const details: [string, string][] = [
    ["Name", booking.customer.fullName],
    ["Email", booking.customer.email],
    ["WhatsApp", booking.customer.whatsapp],
    ["Birth date", b.date],
    ["Birth time", `${b.time} (${b.timeAccuracy})`],
    ["Birth place", `${b.city}, ${b.countryName}`],
    ["Amount", `₹${booking.amountInr}${booking.listPriceInr && booking.listPriceInr > booking.amountInr ? ` (price ₹${booking.listPriceInr})` : ""}`],
    ["Ordered", formatWhen(booking.createdAt)],
    ["Paid", formatWhen(booking.paidAt) || "Not paid"],
    ["Payment ID", booking.cfPaymentId ?? ""],
  ];

  return (
    <div className="space-y-4 pb-12">
      <Link to="/admin/astro-report" className="btn-ghost -ml-3"><ArrowLeft className="w-4 h-4" /> All orders</Link>
      <PageHeader title={booking.customer.fullName} subtitle={booking.reference} actions={<Pill value={booking.status} />} />

      {booking.reviewNote && <div className="card border-red-200 p-4 text-sm text-red-700">{booking.reviewNote}</div>}

      <section className="card p-4">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {details.filter(([, value]) => value).map(([key, value]) => (
            <div key={key}>
              <dt className="text-xs text-charcoal-400">{key}</dt>
              <dd className="flex items-center gap-1.5 break-all text-sm font-medium">
                {value}
                <button type="button" onClick={() => copy(value)} aria-label={`Copy ${key}`}>
                  <Copy className="w-3.5 h-3.5 text-charcoal-300" />
                </button>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-lg font-semibold">1. Prepare the report</h2>
          {report && <Pill value={report.status} />}
          <button type="button" className="btn-secondary" onClick={useSample} disabled={busy}>Start from sample text</button>
          <button type="button" className="btn-primary" onClick={save} disabled={busy}><Save className="w-4 h-4" /> Save</button>
        </div>
        {fieldErrors.length > 0 && (
          <ul className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {fieldErrors.slice(0, 12).map((e) => <li key={e.path}>{e.path}: {e.message}</li>)}
          </ul>
        )}
        {Object.entries(schema.fields ?? {}).map(([key, spec]) => (
          <SchemaField
            key={key}
            name={key}
            spec={spec}
            value={data[key]}
            onChange={(next) => {
              setData((current) => ({ ...current, [key]: next }));
              setDirty(true);
            }}
          />
        ))}
        <button type="button" className="btn-primary w-full" onClick={save} disabled={busy}><Save className="w-4 h-4" /> Save report</button>
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="text-lg font-semibold">2. Send to customer</h2>
        {!paid && <p className="text-sm text-amber-700">Payment is not complete, so the report cannot be sent.</p>}
        {paid && (!report || dirty) && <p className="text-sm text-amber-700">Save the report first.</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" disabled={!canSend} onClick={() => send(["email", "whatsapp"])}><Send className="w-4 h-4" /> Email + WhatsApp</button>
          <button type="button" className="btn-secondary" disabled={!canSend} onClick={() => send(["email"])}><Mail className="w-4 h-4" /> Email only</button>
          <button type="button" className="btn-secondary" disabled={!canSend} onClick={() => send(["whatsapp"])}><MessageCircle className="w-4 h-4" /> WhatsApp only</button>
          {report && paid && (
            <button type="button" className="btn-ghost" disabled={busy || dirty} onClick={togglePublish}>
              {report.status === "PUBLISHED" ? "Hide customer link" : "Publish to preview"}
            </button>
          )}
        </div>

        {Object.entries(results).map(([channel, r]) => (
          <div key={channel} className="flex flex-wrap items-center gap-2 rounded-lg bg-cream-50 p-3 text-sm">
            <span className="font-medium capitalize">{channel}</span>
            <Pill value={r.status} />
            {r.detail && <span className="text-charcoal-500">{r.detail}</span>}
            {r.link && (
              <a className="btn-primary" href={r.link} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-4 h-4" /> Open WhatsApp and press Send
              </a>
            )}
          </div>
        ))}

        {report?.status === "PUBLISHED" && report.reportUrl && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <a className="btn-secondary" href={report.reportUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-4 h-4" /> View report
            </a>
            <button type="button" className="btn-ghost" onClick={() => copy(report.reportUrl!)}><Copy className="w-4 h-4" /> Copy link</button>
          </div>
        )}
        {paid && report && booking.deliveryStatus !== "DELIVERED" && (
          <button type="button" className="btn-ghost" disabled={busy} onClick={markDelivered}>I sent it myself: mark delivered</button>
        )}

        {sends.length > 0 && (
          <ul className="space-y-1 border-t border-cream-200 pt-3 text-sm">
            {sends.map((s, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2">
                <span className="capitalize">{s.channel}</span>
                <Pill value={s.status} />
                <span className="text-charcoal-400">{formatWhen(s.createdAt)} {s.detail}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}