import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { tirthAdminService, toTirthInput } from "../services/tirthAdmin.service";
import type {
  TirthAartiSlot,
  TirthDestination,
  TirthDestinationInput,
  TirthStatus,
} from "../types/tirth.types";

interface TirthEditorDrawerProps {
  open: boolean;
  initialTirth: TirthDestination | null;
  onClose: () => void;
  onSaved: (saved: TirthDestination) => void;
}

const makeSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);

const EMPTY_FORM = (): TirthDestinationInput => ({
  name: "",
  slug: "",
  hindiName: "",
  tagline: "",
  description: "",
  mantra: "",
  mainDeity: "",
  templeName: "",
  location: "",
  state: "",
  river: "",
  jyotirlingaInfo: "",
  archakaTrust: "",
  heroImage: null,
  galleryImages: [],
  colorTheme: "from-amber-700 via-orange-600 to-amber-900",
  iconName: "Flame",
  templesCount: 0,
  pilgrimCountYearly: "",
  darshanTimings: "",
  aartiSchedule: [{ name: "Mangala Aarti", time: "" }],
  howToReach: { air: "", rail: "", road: "" },
  prasadHighlights: [""],
  pujaHref: "/all-pujas",
  chadhavaHref: "/chadhava",
  status: "draft",
  isActive: true,
  isFeatured: false,
  displayOrder: 0,
  seoTitle: "",
  seoDescription: "",
});

export default function TirthEditorDrawer({
  open,
  initialTirth,
  onClose,
  onSaved,
}: TirthEditorDrawerProps) {
  const [form, setForm] = useState<TirthDestinationInput>(EMPTY_FORM);
  const [slugLocked, setSlugLocked] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialTirth) {
      setForm(toTirthInput(initialTirth));
      setSlugLocked(true);
    } else {
      setForm(EMPTY_FORM());
      setSlugLocked(false);
    }
  }, [open, initialTirth]);

  if (!open) return null;

  const updateField = <K extends keyof TirthDestinationInput>(
    key: K,
    value: TirthDestinationInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      slug: slugLocked ? prev.slug : makeSlug(name),
    }));
  };

  const handleHeroUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await tirthAdminService.uploadImage(file);
      updateField("heroImage", {
        url: uploaded.url,
        publicId: uploaded.publicId,
        altText: form.name || "Tirth Hero Image",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload hero image.");
    } finally {
      setUploading(false);
    }
  };

  const updateAarti = (index: number, patch: Partial<TirthAartiSlot>) => {
    const next = [...(form.aartiSchedule || [])];
    next[index] = { ...(next[index] || { name: "", time: "" }), ...patch };
    updateField("aartiSchedule", next);
  };

  const submitWithStatus = async (targetStatus: TirthStatus) => {
    setSaving(true);
    setError(null);
    try {
      const payload: TirthDestinationInput = {
        ...form,
        slug: makeSlug(form.slug || form.name),
        status: targetStatus,
        aartiSchedule: (form.aartiSchedule || []).filter((s) => s.name.trim()),
        prasadHighlights: (form.prasadHighlights || []).map((s) => s.trim()).filter(Boolean),
      };
      const saved = initialTirth?.id
        ? await tirthAdminService.update(initialTirth.id, payload)
        : await tirthAdminService.create(payload);
      onSaved(saved);
      onClose();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } }; message?: string })?.response?.data
          ?.message ||
        (err instanceof Error ? err.message : "Unable to save Tirth destination.");
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-5xl bg-white max-h-[92vh] rounded-2xl overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-cream-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-charcoal-800">
              {initialTirth ? `Edit ${initialTirth.name}` : "Add New Tirth Dham"}
            </h2>
            <p className="text-xs text-charcoal-400">
              All fields map directly to /tirthas &amp; /tirthas/[slug]
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-charcoal-400 hover:bg-cream-100 hover:text-charcoal-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 flex-1">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Kashi (Varanasi)"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugLocked(true);
                  updateField("slug", makeSlug(e.target.value));
                }}
                placeholder="kashi"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Hindi Name
              </label>
              <input
                type="text"
                value={form.hindiName || ""}
                onChange={(e) => updateField("hindiName", e.target.value)}
                placeholder="श्री काशी विश्वनाथ धाम"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Mantra
              </label>
              <input
                type="text"
                value={form.mantra || ""}
                onChange={(e) => updateField("mantra", e.target.value)}
                placeholder="ॐ नमः शिवाय"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Main Deity
              </label>
              <input
                type="text"
                value={form.mainDeity || ""}
                onChange={(e) => updateField("mainDeity", e.target.value)}
                placeholder="Lord Shiva (Kashi Vishwanath)"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Primary Temple
              </label>
              <input
                type="text"
                value={form.templeName || ""}
                onChange={(e) => updateField("templeName", e.target.value)}
                placeholder="Shri Kashi Vishwanath Jyotirlinga"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Location / City
              </label>
              <input
                type="text"
                value={form.location || ""}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="Varanasi, Uttar Pradesh"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Sacred River
              </label>
              <input
                type="text"
                value={form.river || ""}
                onChange={(e) => updateField("river", e.target.value)}
                placeholder="Holy Maa Ganga"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-600 mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={form.tagline || ""}
              onChange={(e) => updateField("tagline", e.target.value)}
              placeholder="The Eternal City of Lord Shiva & Moksha"
              className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-600 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description || ""}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Overview shown on Tirth cards and detail page..."
              className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
            />
          </div>

          {/* Hero Image */}
          <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-charcoal-700">
                Hero Image (Required for Publish)
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-saffron-500 text-white text-xs font-semibold cursor-pointer hover:bg-saffron-600">
                {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleHeroUpload(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <input
              type="text"
              value={form.heroImage?.url || ""}
              onChange={(e) =>
                updateField(
                  "heroImage",
                  e.target.value.trim() ? { url: e.target.value.trim() } : null,
                )
              }
              placeholder="https://res.cloudinary.com/... or upload above"
              className="w-full px-3 py-2 rounded-lg border border-cream-200 bg-white text-xs"
            />
            {form.heroImage?.url && (
              <img
                src={form.heroImage.url}
                alt={form.name || "Hero preview"}
                className="w-full h-36 object-cover rounded-lg border border-cream-200"
              />
            )}
          </div>

          {/* Darshan & Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Darshan Timings
              </label>
              <input
                type="text"
                value={form.darshanTimings || ""}
                onChange={(e) => updateField("darshanTimings", e.target.value)}
                placeholder="3:00 AM – 11:00 PM"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Temples Count
              </label>
              <input
                type="number"
                min={0}
                value={form.templesCount ?? 0}
                onChange={(e) => updateField("templesCount", Number(e.target.value || 0))}
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Yearly Pilgrims
              </label>
              <input
                type="text"
                value={form.pilgrimCountYearly || ""}
                onChange={(e) => updateField("pilgrimCountYearly", e.target.value)}
                placeholder="70M+"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
          </div>

          {/* Aarti Schedule */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-charcoal-700">Aarti Schedule</label>
              <button
                type="button"
                onClick={() =>
                  updateField("aartiSchedule", [...(form.aartiSchedule || []), { name: "", time: "" }])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-saffron-600 hover:text-saffron-700"
              >
                <Plus className="w-3.5 h-3.5" /> Add Slot
              </button>
            </div>
            {(form.aartiSchedule || []).map((slot, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={slot.name}
                  onChange={(e) => updateAarti(idx, { name: e.target.value })}
                  placeholder="Mangala Aarti"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-cream-200 text-sm"
                />
                <input
                  type="text"
                  value={slot.time}
                  onChange={(e) => updateAarti(idx, { time: e.target.value })}
                  placeholder="3:00 AM – 4:00 AM"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-cream-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      "aartiSchedule",
                      (form.aartiSchedule || []).filter((_, i) => i !== idx),
                    )
                  }
                  className="p-1.5 text-charcoal-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* How to Reach */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Nearest Airport
              </label>
              <input
                type="text"
                value={form.howToReach?.air || ""}
                onChange={(e) =>
                  updateField("howToReach", { ...(form.howToReach || {}), air: e.target.value })
                }
                placeholder="VNS Airport — 26 km"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Nearest Railway
              </label>
              <input
                type="text"
                value={form.howToReach?.rail || ""}
                onChange={(e) =>
                  updateField("howToReach", { ...(form.howToReach || {}), rail: e.target.value })
                }
                placeholder="Varanasi Junction (BSB)"
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
          </div>

          {/* Display Order & Flags */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-cream-200">
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={form.displayOrder}
                onChange={(e) => updateField("displayOrder", Number(e.target.value || 0))}
                className="w-full px-3 py-2 rounded-lg border border-cream-200 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-charcoal-700 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => updateField("isActive", e.target.checked)}
              />
              Active on Website
            </label>
            <label className="flex items-center gap-2 text-sm text-charcoal-700 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => updateField("isFeatured", e.target.checked)}
              />
              Featured Dham
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-cream-200 px-6 py-4 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-lg border border-cream-200 text-sm font-medium text-charcoal-600 hover:bg-cream-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => submitWithStatus("draft")}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-charcoal-100 text-charcoal-800 text-sm font-semibold hover:bg-charcoal-200"
          >
            {saving ? "Saving..." : "Save Draft"}
          </button>
          <button
            type="button"
            onClick={() => submitWithStatus("published")}
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-saffron-500 text-white text-sm font-semibold hover:bg-saffron-600"
          >
            {saving ? "Publishing..." : "Save & Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}
