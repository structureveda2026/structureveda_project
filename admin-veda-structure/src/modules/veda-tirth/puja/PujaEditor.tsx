import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { resolveMediaUrl, uploadImage } from "@/services/mediaUploadService";
import {
  categories, destinations, message, pujaAdmin, ritualTypes,
  type Puja, type PujaInput, type PujaPackage,
} from "./pujaAdmin.service";

export const fieldClass = "mt-1 block min-h-11 w-full rounded-lg border border-cream-200 bg-white px-3 py-2 text-sm text-charcoal-900 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200 disabled:bg-cream-100";
export const buttonClass = "inline-flex min-h-11 items-center justify-center rounded-lg border border-cream-200 bg-white px-4 py-2 text-sm font-medium text-charcoal-800 hover:bg-cream-100 disabled:opacity-50";
export const primaryClass = "inline-flex min-h-11 items-center justify-center rounded-lg bg-saffron-600 px-4 py-2 text-sm font-semibold text-white hover:bg-saffron-700 disabled:opacity-50";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 text-sm font-medium text-charcoal-800">{label}{children}</label>;
}

const newPackage = (): PujaPackage => ({
  id: "", name: "", hindiName: "", price: 0, description: "", features: [], recommended: false,
});

const emptyPuja = (): PujaInput => ({
  slug: "", title: "", hindiTitle: "", temple: "", destination: "kashi",
  categorySlug: "daily-puja-temple-seva", pujaType: "standard", description: "", deity: "",
  duration: "", image: "", includesPrasad: false, fixedFestivalDate: "", packages: [newPackage()],
});

export default function PujaEditor({ puja, onSaved, onClose }: {
  puja: Puja | null;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<PujaInput>(() => puja || emptyPuja());
  const [packageKeys, setPackageKeys] = useState(() =>
    form.packages.map((_, index) => index));
  const [nextKey, setNextKey] = useState(packageKeys.length);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof PujaInput>(key: K, value: PujaInput[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const uploaded = await uploadImage(file, { folder: "pooja-booking" });
      set("image", uploaded.url);
    } catch (cause) {
      setError(message(cause));
    } finally {
      setUploading(false);
    }
  }

  function updatePackage(index: number, patch: Partial<PujaPackage>) {
    setForm((previous) => ({
      ...previous,
      packages: previous.packages.map((pkg, current) => {
        if (current === index) return { ...pkg, ...patch };
        return patch.recommended ? { ...pkg, recommended: false } : pkg;
      }),
    }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { packages, ...fields } = form;
      await pujaAdmin.save({
        ...fields, packages: packages.map((pkg) => ({
          ...pkg, features: pkg.features.map((feature) => feature.trim()).filter(Boolean),
        })),
      }, puja?.recordId);
      onSaved();
    } catch (cause) {
      setError(message(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} aria-labelledby="puja-editor-heading" className="space-y-5 rounded-xl border border-cream-200 bg-white p-4 sm:p-6">
      <h2 id="puja-editor-heading" className="text-lg font-semibold">{puja ? "Edit puja" : "New puja draft"}</h2>
      <fieldset disabled={saving || uploading} className="min-w-0 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title"><input required maxLength={200} className={fieldClass} value={form.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <Field label="Hindi title"><input maxLength={200} className={fieldClass} value={form.hindiTitle} onChange={(e) => set("hindiTitle", e.target.value)} /></Field>
          <Field label="URL slug"><input required readOnly={Boolean(puja)} maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" className={fieldClass} value={form.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
          <Field label="Temple"><input required maxLength={220} className={fieldClass} value={form.temple} onChange={(e) => set("temple", e.target.value)} /></Field>
          <Field label="Destination">
            <select className={fieldClass} value={form.destination} onChange={(e) => set("destination", e.target.value as PujaInput["destination"])}>
              {destinations.map((item) => <option key={item} className="capitalize">{item}</option>)}
            </select>
          </Field>
          <Field label="Category">
            <select className={fieldClass} value={form.categorySlug} onChange={(e) => set("categorySlug", e.target.value as PujaInput["categorySlug"])}>
              {Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </Field>
          <Field label="Ritual type">
            <select className={fieldClass} value={form.pujaType} onChange={(e) => set("pujaType", e.target.value as PujaInput["pujaType"])}>
              {ritualTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </Field>
          {form.pujaType === "festival" && <Field label="Festival date"><input type="date" className={fieldClass} value={form.fixedFestivalDate} onChange={(e) => set("fixedFestivalDate", e.target.value)} /></Field>}
          <Field label="Deity"><input maxLength={120} className={fieldClass} value={form.deity} onChange={(e) => set("deity", e.target.value)} /></Field>
          <Field label="Duration"><input maxLength={80} className={fieldClass} value={form.duration} onChange={(e) => set("duration", e.target.value)} /></Field>
          <div className="sm:col-span-2 space-y-2">
            <Field label="Image URL or path">
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <input maxLength={500} className={`${fieldClass} !mt-0 flex-1 min-w-[220px]`} value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="https://... or /uploads/..." />
                <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} />
                <button type="button" className={buttonClass} disabled={uploading} onClick={() => fileInputRef.current?.click()}>
                  {uploading ? "Uploading…" : "Upload image"}
                </button>
                {form.image && (
                  <button type="button" className={buttonClass} onClick={() => set("image", "")}>Remove</button>
                )}
              </div>
            </Field>
            {form.image && (
              <div className="flex items-center gap-3 rounded-lg border border-cream-200 bg-cream-50 p-2">
                <img
                  src={resolveMediaUrl(form.image) || form.image}
                  alt={form.title || "Puja preview"}
                  className="h-16 w-24 rounded object-cover border border-cream-200 bg-white"
                />
                <span className="min-w-0 truncate text-xs text-charcoal-600">{form.image}</span>
              </div>
            )}
          </div>
        </div>
        <Field label="Description"><textarea rows={4} required maxLength={8000} className={fieldClass} value={form.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <label className="inline-flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={form.includesPrasad} onChange={(e) => set("includesPrasad", e.target.checked)} />Includes Prasad</label>
        <div className="space-y-3">
          <h3 className="font-semibold">Packages</h3>
          {form.packages.map((pkg, index) => (
            <fieldset key={packageKeys[index]} className="min-w-0 space-y-3 rounded-lg border border-cream-200 p-3 sm:p-4">
              <legend className="px-2 text-sm font-medium">Package {index + 1}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Package ID"><input required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" className={fieldClass} value={pkg.id} onChange={(e) => updatePackage(index, { id: e.target.value })} /></Field>
                <Field label="Package name"><input required maxLength={120} className={fieldClass} value={pkg.name} onChange={(e) => updatePackage(index, { name: e.target.value })} /></Field>
                <Field label="Hindi package name"><input maxLength={120} className={fieldClass} value={pkg.hindiName} onChange={(e) => updatePackage(index, { hindiName: e.target.value })} /></Field>
                <Field label="Online price (₹)"><input type="number" required min={1} max={1000000} className={fieldClass} value={pkg.price || ""} onChange={(e) => updatePackage(index, { price: Number(e.target.value) })} /></Field>
                <Field label="In-person price (₹)"><input type="number" min={1} max={1000000} placeholder="Calculated if blank" className={fieldClass} value={pkg.inPersonPrice ?? ""} onChange={(e) => updatePackage(index, { inPersonPrice: e.target.value ? Number(e.target.value) : undefined })} /></Field>
              </div>
              <Field label="Package description"><textarea rows={2} maxLength={2000} className={fieldClass} value={pkg.description} onChange={(e) => updatePackage(index, { description: e.target.value })} /></Field>
              <Field label="Features (one per line)"><textarea rows={2} className={fieldClass} value={pkg.features.join("\n")} onChange={(e) => updatePackage(index, { features: e.target.value.split("\n") })} /></Field>
              <div className="flex flex-wrap items-center justify-between gap-x-4">
                <label className="inline-flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={pkg.recommended} onChange={(e) => updatePackage(index, { recommended: e.target.checked })} />Recommended</label>
                {form.packages.length > 1 && <button type="button" className={buttonClass} onClick={() => {
                  set("packages", form.packages.filter((_, current) => current !== index));
                  setPackageKeys((keys) => keys.filter((_, current) => current !== index));
                }}>Remove package {index + 1}</button>}
              </div>
            </fieldset>
          ))}
          <button type="button" className={buttonClass} disabled={form.packages.length >= 15} onClick={() => {
            set("packages", [...form.packages, newPackage()]);
            setPackageKeys((keys) => [...keys, nextKey]);
            setNextKey((key) => key + 1);
          }}>Add package</button>
        </div>
      </fieldset>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={primaryClass} disabled={saving || uploading}>{saving ? "Saving…" : puja ? "Save changes" : "Create draft"}</button>
        <button type="button" className={buttonClass} disabled={saving || uploading} onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
