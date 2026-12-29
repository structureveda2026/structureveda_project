import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useToast } from "@/context/ToastContext";
import service, { type Channels, type PricingSettings } from "./service";
import { Pill } from "./ui";

/** ISO string <-> the value of a datetime-local input, in the admin's own time zone. */
const toInput = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function SettingsPage() {
  const toast = useToast();
  const [form, setForm] = useState<PricingSettings | null>(null);
  const [channels, setChannels] = useState<Channels | null>(null);
  const [testTo, setTestTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([service.settings(), service.channels()]).then(
      ([s, c]) => {
        setForm(s.settings);
        setChannels(c);
      },
      (err: Error) => setError(err.message),
    );
  }, []);

  const run = async (task: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await task();
      toast.success(done);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (error) return <div className="card p-4 text-sm text-red-700">{error}</div>;
  if (!form || !channels) return <p className="p-6 text-sm text-charcoal-400">Loading…</p>;

  const set = (patch: Partial<PricingSettings>) => setForm({ ...form, ...patch });
  const ended = form.discountEndsAt && new Date(form.discountEndsAt) <= new Date();
  const off = ended ? 0
    : form.discountType === "percent" ? Math.round((form.priceInr * form.discountValue) / 100)
    : form.discountType === "flat" ? form.discountValue : 0;
  const final = Math.max(form.priceInr - off, 1);

  return (
    <div className="max-w-2xl space-y-4 pb-12">
      <Link to="/admin/astro-report" className="btn-ghost -ml-3"><ArrowLeft className="w-4 h-4" /> All orders</Link>
      <PageHeader title="Price & discount" subtitle="Changes show on the website as soon as you save." />

      <form
        className="card space-y-4 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => setForm((await service.saveSettings(form)).settings), "Price saved.");
        }}
      >
        <label className="block">
          <span className="label-field">Price (₹)</span>
          <input className="input-field" type="number" min={1} step={1} required value={form.priceInr || ""} onChange={(e) => set({ priceInr: Number(e.target.value) })} />
        </label>
        <label className="block">
          <span className="label-field">Discount</span>
          <select className="input-field" value={form.discountType} onChange={(e) => set({ discountType: e.target.value as PricingSettings["discountType"] })}>
            <option value="none">No discount</option>
            <option value="percent">Percent (%)</option>
            <option value="flat">Flat amount (₹)</option>
          </select>
        </label>
        {form.discountType !== "none" && (
          <>
            <label className="block">
              <span className="label-field">{form.discountType === "percent" ? "Percent off" : "Rupees off"}</span>
              <input className="input-field" type="number" min={1} step={1} required value={form.discountValue || ""} onChange={(e) => set({ discountValue: Number(e.target.value) })} />
            </label>
            <label className="block">
              <span className="label-field">Offer name (optional)</span>
              <input className="input-field" maxLength={40} value={form.discountLabel} onChange={(e) => set({ discountLabel: e.target.value })} placeholder="New Year Offer" />
            </label>
            <label className="block">
              <span className="label-field">Offer ends (optional)</span>
              <input className="input-field" type="datetime-local" value={toInput(form.discountEndsAt)} onChange={(e) => set({ discountEndsAt: e.target.value ? new Date(e.target.value).toISOString() : null })} />
            </label>
          </>
        )}
        <p className="rounded-lg bg-cream-100 p-3 text-sm">
          Customer pays <strong className="text-lg">₹{final}</strong>
          {off > 0 && <span className="ml-2 text-charcoal-400 line-through">₹{form.priceInr}</span>}
          {ended && <span className="ml-2 text-red-600">The offer has ended.</span>}
        </p>
        <button className="btn-primary" disabled={busy}><Save className="w-4 h-4" /> Save</button>
      </form>

      <section className="card space-y-3 p-4 text-sm">
        <h2 className="text-lg font-semibold">Sending setup</h2>
        <p className="flex items-center gap-2">Email {channels.email.configured ? <span className="text-green-700">Ready, from {channels.email.from}</span> : <Pill value="NOT_CONFIGURED" />}</p>
        <p>WhatsApp: {channels.whatsapp.apiConfigured ? "sends automatically (Cloud API)" : "opens WhatsApp with the message ready; you press Send"}</p>
        <p>New order alerts: {channels.adminEmail ?? "off (set ADMIN_NOTIFY_EMAIL)"}</p>
        <p className="break-all">Report links start with: {channels.reportBaseUrl}</p>
        {channels.localLink && <p className="text-red-600">This is a local address. Set FRONTEND_URL to your website before sending to customers.</p>}
        <div className="flex flex-wrap gap-2">
          <input className="input-field max-w-xs" type="email" placeholder="you@example.com" value={testTo} onChange={(e) => setTestTo(e.target.value)} aria-label="Test email address" />
          <button type="button" className="btn-secondary" disabled={busy || !testTo} onClick={() => run(() => service.testEmail(testTo), "Test email sent.")}>Send test email</button>
        </div>
      </section>
    </div>
  );
}