import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  LoaderCircle,
  Plus,
  Save,
  Send,
  X,
} from "lucide-react";
import Modal from "@/components/Modal";
import { resolveMediaUrl } from "@/services/mediaUploadService";
import { prasadAdminService } from "../services/prasadAdmin.service";
import type {
  PrasadImage,
  PrasadInclusion,
  PrasadProduct,
  PrasadProductInput,
} from "../types/prasad.types";

type EditorTab = "content" | "tirth" | "pricing" | "images" | "inclusions" | "seo";

interface PrasadProductEditorProps {
  product: PrasadProduct | null;
  initialDestination?: string;
  onClose: () => void;
  onSave: (payload: PrasadProductInput, publish: boolean) => Promise<void>;
}

interface FormValues {
  name: string;
  hindiName: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  destination: string;
  templeName: string;
  hindiTempleName: string;
  deity: string;
  spiritualSignificance: string;
  sourcingDetails: string;
  price: string;
  originalPrice: string;
  stock: string;
  packageWeight: string;
  shelfLifeDays: string;
  badge: string;
  displayOrder: string;
  isActive: boolean;
  isFeatured: boolean;
  mainImage: PrasadImage | null;
  galleryImages: PrasadImage[];
  inclusions: PrasadInclusion[];
  seoTitle: string;
  seoDescription: string;
  pageMetadata: string;
}

const TABS: Array<{ id: EditorTab; label: string }> = [
  { id: "content", label: "Content" },
  { id: "tirth", label: "Tirth & Sourcing" },
  { id: "pricing", label: "Pricing & Stock" },
  { id: "images", label: "Images" },
  { id: "inclusions", label: "Inclusions" },
  { id: "seo", label: "SEO & Metadata" },
];

const DESTINATIONS = [
  { label: "Kashi", value: "kashi" },
  { label: "Ayodhya", value: "ayodhya" },
  { label: "Vrindavan", value: "vrindavan" },
  { label: "Haridwar", value: "haridwar" },
  { label: "Shani Shingnapur", value: "shani-shingnapur" },
];

const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const emptyForm = (): FormValues => ({
  name: "",
  hindiName: "",
  slug: "",
  shortDescription: "",
  fullDescription: "",
  category: "",
  destination: "",
  templeName: "",
  hindiTempleName: "",
  deity: "",
  spiritualSignificance: "",
  sourcingDetails: "",
  price: "",
  originalPrice: "",
  stock: "",
  packageWeight: "",
  shelfLifeDays: "",
  badge: "",
  displayOrder: "0",
  isActive: true,
  isFeatured: false,
  mainImage: null,
  galleryImages: [],
  inclusions: [],
  seoTitle: "",
  seoDescription: "",
  pageMetadata: "{}",
});

const productToForm = (product: PrasadProduct): FormValues => ({
  name: product.name || "",
  hindiName: product.hindiName || "",
  slug: product.slug || "",
  shortDescription: product.shortDescription || "",
  fullDescription: product.fullDescription || "",
  category: product.category || "",
  destination: product.destination || "",
  templeName: product.templeName || "",
  hindiTempleName: product.hindiTempleName || "",
  deity: product.deity || "",
  spiritualSignificance: product.spiritualSignificance || "",
  sourcingDetails: product.sourcingDetails || "",
  price: String(product.price ?? ""),
  originalPrice: product.originalPrice === null ? "" : String(product.originalPrice),
  stock: String(product.stock ?? ""),
  packageWeight: product.packageWeight || "",
  shelfLifeDays: product.shelfLifeDays === null ? "" : String(product.shelfLifeDays),
  badge: product.badge || "",
  displayOrder: String(product.displayOrder ?? 0),
  isActive: product.isActive,
  isFeatured: product.isFeatured,
  mainImage: product.mainImage ? { ...product.mainImage } : null,
  galleryImages: (product.galleryImages || []).map((image) => ({ ...image })),
  inclusions: (product.inclusions || []).map((inclusion) => ({ ...inclusion })),
  seoTitle: product.seoTitle || "",
  seoDescription: product.seoDescription || "",
  pageMetadata: JSON.stringify(product.pageMetadata || {}, null, 2),
});

const optionalNumber = (value: string): number | undefined =>
  value.trim() ? Number(value) : undefined;

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-sm text-charcoal-800 outline-none transition focus:border-saffron-400 focus:ring-2 focus:ring-saffron-100";

const Label = ({
  children,
  required = false,
}: {
  children: React.ReactNode;
  required?: boolean;
}) => (
  <span className="text-sm font-medium text-charcoal-700">
    {children}
    {required && <span className="ml-1 text-red-500">*</span>}
  </span>
);

function TextField({
  label,
  value,
  onChange,
  required,
  placeholder,
  maxLength,
  type = "text",
  min,
  step,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  type?: string;
  min?: number;
  step?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <Label required={required}>{label}</Label>
      <input
        className={fieldClass}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        min={min}
        step={step}
      />
      {hint && <span className="mt-1 block text-xs text-charcoal-400">{hint}</span>}
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  required,
  rows = 4,
  placeholder,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  rows?: number;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <Label required={required}>{label}</Label>
      <textarea
        className={fieldClass}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        placeholder={placeholder}
        maxLength={maxLength}
      />
    </label>
  );
}

export default function PrasadProductEditor({
  product,
  initialDestination = "",
  onClose,
  onSave,
}: PrasadProductEditorProps) {
  const [form, setForm] = useState<FormValues>(() =>
    product
      ? productToForm(product)
      : { ...emptyForm(), destination: initialDestination },
  );
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  const [activeTab, setActiveTab] = useState<EditorTab>("content");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [formError, setFormError] = useState("");
  const title = product ? `Edit ${product.name}` : "Create Prasad product";
  const initialStatus = product?.status;

  const mainImageUrl = useMemo(
    () => resolveMediaUrl(form.mainImage?.url),
    [form.mainImage?.url],
  );

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleNameChange = (name: string) => {
    setForm((current) => ({
      ...current,
      name,
      ...(!slugEdited ? { slug: slugify(name) } : {}),
    }));
  };

  const buildPayload = (): PrasadProductInput => {
    let pageMetadata: Record<string, unknown> = {};
    try {
      const parsed: unknown = JSON.parse(form.pageMetadata || "{}");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Page metadata must be a JSON object.");
      }
      pageMetadata = parsed as Record<string, unknown>;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error("Page metadata must contain valid JSON.");
      }
      throw error;
    }

    const price = optionalNumber(form.price);
    const stock = optionalNumber(form.stock);
    const shelfLifeDays = optionalNumber(form.shelfLifeDays);
    const displayOrder = optionalNumber(form.displayOrder);
    const originalPrice = optionalNumber(form.originalPrice);
    for (const [label, value] of [
      ["Price", price],
      ["Stock", stock],
      ["Shelf life", shelfLifeDays],
      ["Display order", displayOrder],
      ["Compare-at price", originalPrice],
    ] as const) {
      if (typeof value !== "undefined" && (!Number.isFinite(value) || value < 0)) {
        throw new Error(`${label} must be a valid non-negative number.`);
      }
    }
    if (typeof stock === "number" && !Number.isInteger(stock)) {
      throw new Error("Stock must be a whole number.");
    }
    if (typeof shelfLifeDays === "number" && !Number.isInteger(shelfLifeDays)) {
      throw new Error("Shelf life must be a whole number of days.");
    }
    if (typeof displayOrder === "number" && !Number.isInteger(displayOrder)) {
      throw new Error("Listing order must be a whole number.");
    }
    if (typeof price === "number" && typeof originalPrice === "number" && originalPrice <= price) {
      throw new Error("Compare-at price must be greater than the current price.");
    }

    return {
      ...(product ? { id: product.id } : {}),
      name: form.name.trim(),
      hindiName: form.hindiName.trim(),
      slug: form.slug.trim(),
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      category: form.category.trim(),
      destination: form.destination.trim(),
      templeName: form.templeName.trim(),
      hindiTempleName: form.hindiTempleName.trim(),
      deity: form.deity.trim(),
      spiritualSignificance: form.spiritualSignificance.trim(),
      sourcingDetails: form.sourcingDetails.trim(),
      ...(typeof price === "number" ? { price } : {}),
      ...(typeof stock === "number" ? { stock } : {}),
      originalPrice: typeof originalPrice === "number" ? originalPrice : null,
      shelfLifeDays: typeof shelfLifeDays === "number" ? shelfLifeDays : null,
      displayOrder: displayOrder ?? 0,
      packageWeight: form.packageWeight.trim(),
      badge: form.badge.trim() || null,
      isActive: form.isActive,
      isFeatured: form.isFeatured,
      mainImage: form.mainImage,
      galleryImages: form.galleryImages,
      inclusions: form.inclusions.filter((item) => item.title.trim() || item.desc.trim()),
      seoTitle: form.seoTitle.trim() || null,
      seoDescription: form.seoDescription.trim() || null,
      pageMetadata,
      status: initialStatus === "published" ? "published" : "draft",
    };
  };

  const save = async (publish: boolean) => {
    setFormError("");
    try {
      const payload = buildPayload();
      if (!payload.name) throw new Error("Product name is required.");
      if (publish) {
        const missing = [
          !payload.slug && "Slug",
          !payload.shortDescription && "Short description",
          !payload.fullDescription && "Full description",
          typeof payload.price !== "number" && "Price",
          typeof payload.stock !== "number" && "Stock",
          !payload.category && "Category",
          !payload.destination && "Tirth / destination",
          !payload.templeName && "Temple",
          !payload.deity && "Deity",
          !payload.mainImage?.url && "Main image",
          payload.mainImage && !payload.mainImage.altText.trim() && "Main image alt text",
          payload.galleryImages?.some((image) => !image.altText.trim()) && "Gallery image alt text",
        ].filter(Boolean);
        if (missing.length) {
          if (missing.some((item) => ["Slug", "Short description", "Full description"].includes(item as string))) {
            setActiveTab("content");
          } else if (missing.some((item) => ["Price", "Stock"].includes(item as string))) {
            setActiveTab("pricing");
          } else if (missing.some((item) => ["Main image", "Main image alt text", "Gallery image alt text"].includes(item as string))) {
            setActiveTab("images");
          } else {
            setActiveTab("tirth");
          }
          throw new Error(`Complete the required fields before publishing: ${missing.join(", ")}.`);
        }
      }
      setBusy(true);
      await onSave(payload, publish);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to save this product.");
    } finally {
      setBusy(false);
    }
  };

  const uploadSingle = async (
    file: File,
    target: "main" | "gallery",
  ) => {
    setUploadError("");
    setUploading(true);
    try {
      const uploaded = await prasadAdminService.uploadImage(file);
      const image = prasadAdminService.imageFromUpload(
        uploaded,
        target === "main" ? form.name.trim() || file.name : "",
      );
      if (target === "main") {
        update("mainImage", image);
      } else {
        update("galleryImages", [...form.galleryImages, image]);
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const uploadGalleryFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const selected = Array.from(files);
    if (form.galleryImages.length + selected.length > 20) {
      setUploadError("A product can contain at most 20 gallery images.");
      return;
    }
    setUploadError("");
    setUploading(true);
    try {
      const images: PrasadImage[] = [];
      for (const file of selected) {
        const uploaded = await prasadAdminService.uploadImage(file);
        images.push(prasadAdminService.imageFromUpload(uploaded, file.name));
      }
      update("galleryImages", [...form.galleryImages, ...images]);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const reorderImage = (index: number, offset: -1 | 1) => {
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= form.galleryImages.length) return;
    const galleryImages = [...form.galleryImages];
    [galleryImages[index], galleryImages[nextIndex]] = [
      galleryImages[nextIndex],
      galleryImages[index],
    ];
    update("galleryImages", galleryImages);
  };

  const addInclusion = () =>
    update("inclusions", [...form.inclusions, { title: "", desc: "", icon: "" }]);

  const updateInclusion = (
    index: number,
    key: keyof PrasadInclusion,
    value: string,
  ) =>
    update(
      "inclusions",
      form.inclusions.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    );

  const toggleClass = "relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition";

  return (
    <Modal isOpen onClose={onClose} title={title} size="xl">
      <div className="-mt-2">
        <div className="flex items-start justify-between gap-4 border-b border-cream-200 pb-4">
          <div>
            <p className="text-sm text-charcoal-500">
              English and Hindi content, product details, media and SEO in one editor.
            </p>
            <p className="mt-1 text-xs text-charcoal-400">
              Fields marked <span className="text-red-500">*</span> are required to publish. Drafts can be incomplete.
            </p>
          </div>
          {initialStatus && (
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              initialStatus === "published"
                ? "bg-green-50 text-green-700"
                : initialStatus === "archived"
                  ? "bg-red-50 text-red-700"
                  : "bg-amber-50 text-amber-700"
            }`}>
              {initialStatus}
            </span>
          )}
        </div>

        <div className="mt-4 flex gap-1 overflow-x-auto border-b border-cream-200">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                activeTab === tab.id
                  ? "border-saffron-500 text-saffron-700"
                  : "border-transparent text-charcoal-500 hover:text-charcoal-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="min-h-[350px] py-5">
          {activeTab === "content" && (
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Product name"
                required
                value={form.name}
                onChange={handleNameChange}
                maxLength={180}
                placeholder="Kashi Vishwanath Temple Prasad"
              />
              <TextField
                label="Product name (Hindi)"
                value={form.hindiName}
                onChange={(value) => update("hindiName", value)}
                maxLength={180}
                placeholder="काशी विश्वनाथ मंदिर प्रसाद"
              />
              <div className="md:col-span-2">
                <TextField
                  label="URL slug"
                  required
                  value={form.slug}
                  onChange={(value) => {
                    setSlugEdited(true);
                    update("slug", value);
                  }}
                  maxLength={200}
                  placeholder="kashi-vishwanath-prasad"
                  hint="Auto-suggested from the product name. You can edit it; keep existing URLs unchanged when possible."
                />
              </div>
              <div className="md:col-span-2">
                <TextAreaField
                  label="Short description"
                  required
                  value={form.shortDescription}
                  onChange={(value) => update("shortDescription", value)}
                  rows={2}
                  maxLength={500}
                  placeholder="A short summary for Prasad listing cards."
                />
              </div>
              <div className="md:col-span-2">
                <TextAreaField
                  label="Full description"
                  required
                  value={form.fullDescription}
                  onChange={(value) => update("fullDescription", value)}
                  rows={6}
                  placeholder="Describe the product accurately. Do not add unverified ritual or sourcing claims."
                />
              </div>
            </div>
          )}

          {activeTab === "tirth" && (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <Label required>Destination / Tirth</Label>
                <input
                  className={fieldClass}
                  list="prasad-destinations"
                  value={form.destination}
                  onChange={(event) => update("destination", event.target.value)}
                  placeholder="Select or enter a destination"
                  maxLength={120}
                />
                <datalist id="prasad-destinations">
                  {DESTINATIONS.map((item) => (
                    <option key={item.value} value={item.value} label={item.label} />
                  ))}
                </datalist>
              </label>
              <TextField
                label="Category"
                required
                value={form.category}
                onChange={(value) => update("category", value)}
                maxLength={120}
                placeholder="Temple prasad, sweets, dry prasad..."
              />
              <TextField
                label="Temple"
                required
                value={form.templeName}
                onChange={(value) => update("templeName", value)}
                maxLength={180}
                placeholder="Temple name"
              />
              <TextField
                label="Temple (Hindi)"
                value={form.hindiTempleName}
                onChange={(value) => update("hindiTempleName", value)}
                maxLength={180}
                placeholder="मंदिर का नाम"
              />
              <TextField
                label="Deity"
                required
                value={form.deity}
                onChange={(value) => update("deity", value)}
                maxLength={180}
                placeholder="Deity associated with this Prasad"
              />
              <TextField
                label="Sourcing details"
                value={form.sourcingDetails}
                onChange={(value) => update("sourcingDetails", value)}
                maxLength={4000}
                placeholder="Verified source or preparation details"
              />
              <div className="md:col-span-2">
                <TextAreaField
                  label="Spiritual significance"
                  value={form.spiritualSignificance}
                  onChange={(value) => update("spiritualSignificance", value)}
                  rows={4}
                  maxLength={4000}
                  placeholder="Only include verified, approved information."
                />
              </div>
            </div>
          )}

          {activeTab === "pricing" && (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <TextField
                  label="Price (INR)"
                  required
                  type="number"
                  min={0}
                  step={0.01}
                  value={form.price}
                  onChange={(value) => update("price", value)}
                  placeholder="0.00"
                  hint="Leave blank while drafting if not yet confirmed."
                />
                <TextField
                  label="Original / compare-at price (INR)"
                  type="number"
                  min={0}
                  step={0.01}
                  value={form.originalPrice}
                  onChange={(value) => update("originalPrice", value)}
                  placeholder="Optional"
                />
                <TextField
                  label="Stock quantity"
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={form.stock}
                  onChange={(value) => update("stock", value)}
                  placeholder="Leave blank if unknown"
                />
                <TextField
                  label="Package weight"
                  value={form.packageWeight}
                  onChange={(value) => update("packageWeight", value)}
                  maxLength={120}
                  placeholder="e.g. 250 g"
                />
                <TextField
                  label="Shelf life (days)"
                  type="number"
                  min={0}
                  step={1}
                  value={form.shelfLifeDays}
                  onChange={(value) => update("shelfLifeDays", value)}
                  placeholder="Optional"
                />
                <TextField
                  label="Listing badge"
                  value={form.badge}
                  onChange={(value) => update("badge", value)}
                  maxLength={80}
                  placeholder="Optional, e.g. Bestseller"
                />
                <TextField
                  label="Listing order"
                  type="number"
                  min={0}
                  step={1}
                  value={form.displayOrder}
                  onChange={(value) => update("displayOrder", value)}
                  hint="Lower numbers appear first."
                />
              </div>
              <div className="grid gap-3 rounded-xl border border-cream-200 bg-cream-50/60 p-4 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <span>
                    <span className="block text-sm font-medium text-charcoal-800">Active / available</span>
                    <span className="text-xs text-charcoal-500">Inactive items are hidden from public listings.</span>
                  </span>
                  <input
                    className="sr-only"
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) => update("isActive", event.target.checked)}
                  />
                  <span className={`${toggleClass} ${form.isActive ? "bg-green-500" : "bg-charcoal-300"}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${form.isActive ? "left-5" : "left-0.5"}`} />
                  </span>
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <span>
                    <span className="block text-sm font-medium text-charcoal-800">Featured</span>
                    <span className="text-xs text-charcoal-500">Mark for featured placement where supported.</span>
                  </span>
                  <input
                    className="sr-only"
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(event) => update("isFeatured", event.target.checked)}
                  />
                  <span className={`${toggleClass} ${form.isFeatured ? "bg-saffron-500" : "bg-charcoal-300"}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${form.isFeatured ? "left-5" : "left-0.5"}`} />
                  </span>
                </label>
              </div>
            </div>
          )}

          {activeTab === "images" && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-charcoal-800">Main image</h4>
                <p className="mt-1 text-xs text-charcoal-500">JPG, PNG or WEBP; maximum 10 MB per image.</p>
                <div className="mt-3 flex flex-wrap items-start gap-4">
                  {mainImageUrl ? (
                    <img
                      src={mainImageUrl}
                      alt={form.mainImage?.altText || ""}
                      className="h-36 w-36 rounded-xl border border-cream-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-36 w-36 items-center justify-center rounded-xl border border-dashed border-cream-300 bg-cream-50 text-charcoal-300">
                      <ImagePlus className="h-8 w-8" />
                    </div>
                  )}
                  <div className="min-w-[220px] flex-1 space-y-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-cream-300 px-3 py-2 text-sm font-medium text-charcoal-700 hover:bg-cream-50">
                      <ImagePlus className="h-4 w-4" />
                      {form.mainImage ? "Replace main image" : "Upload main image"}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={uploading}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) void uploadSingle(file, "main");
                          event.currentTarget.value = "";
                        }}
                      />
                    </label>
                    <TextField
                      label="Main image alt text"
                      required={Boolean(form.mainImage)}
                      value={form.mainImage?.altText || ""}
                      onChange={(value) => update(
                        "mainImage",
                        form.mainImage ? { ...form.mainImage, altText: value } : null,
                      )}
                      maxLength={300}
                      placeholder="Describe the image for accessibility"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-cream-200 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-charcoal-800">Gallery images</h4>
                    <p className="mt-1 text-xs text-charcoal-500">Upload up to 20; use arrows to control their display order.</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-cream-300 px-3 py-2 text-sm font-medium text-charcoal-700 hover:bg-cream-50">
                    <Plus className="h-4 w-4" />
                    Add gallery images
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="hidden"
                      multiple
                      disabled={uploading || form.galleryImages.length >= 20}
                      onChange={(event) => {
                        void uploadGalleryFiles(event.target.files);
                        event.currentTarget.value = "";
                      }}
                    />
                  </label>
                </div>
                {form.galleryImages.length === 0 ? (
                  <p className="mt-4 rounded-lg bg-cream-50 px-4 py-6 text-center text-sm text-charcoal-500">
                    No gallery images yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {form.galleryImages.map((image, index) => (
                      <div key={`${image.url}-${index}`} className="flex items-center gap-3 rounded-xl border border-cream-200 p-3">
                        <img
                          src={resolveMediaUrl(image.url)}
                          alt={image.altText}
                          className="h-16 w-16 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <label className="block">
                            <span className="text-xs font-medium text-charcoal-600">Image alt text <span className="text-red-500">*</span></span>
                            <input
                              className={fieldClass}
                              value={image.altText}
                              maxLength={300}
                              onChange={(event) => update(
                                "galleryImages",
                                form.galleryImages.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, altText: event.target.value } : item,
                                ),
                              )}
                              placeholder="Describe this image"
                            />
                          </label>
                        </div>
                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => reorderImage(index, -1)}
                            disabled={index === 0}
                            aria-label="Move gallery image up"
                            className="rounded-md p-1.5 text-charcoal-500 hover:bg-cream-100 disabled:opacity-30"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => reorderImage(index, 1)}
                            disabled={index === form.galleryImages.length - 1}
                            aria-label="Move gallery image down"
                            className="rounded-md p-1.5 text-charcoal-500 hover:bg-cream-100 disabled:opacity-30"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => update("galleryImages", form.galleryImages.filter((_, itemIndex) => itemIndex !== index))}
                          aria-label="Remove gallery image"
                          className="rounded-md p-1.5 text-red-500 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {uploading && (
                <p className="flex items-center gap-2 text-sm text-saffron-700">
                  <LoaderCircle className="h-4 w-4 animate-spin" /> Uploading image(s)...
                </p>
              )}
              {uploadError && <p role="alert" className="text-sm text-red-600">{uploadError}</p>}
            </div>
          )}

          {activeTab === "inclusions" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-charcoal-800">Package inclusions</h4>
                  <p className="mt-1 text-xs text-charcoal-500">Describe only items included in this product.</p>
                </div>
                <button type="button" onClick={addInclusion} className="btn-secondary inline-flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Add inclusion
                </button>
              </div>
              {form.inclusions.length === 0 && (
                <p className="rounded-lg bg-cream-50 px-4 py-6 text-center text-sm text-charcoal-500">
                  No inclusions added.
                </p>
              )}
              {form.inclusions.map((item, index) => (
                <div key={index} className="grid gap-3 rounded-xl border border-cream-200 p-4 md:grid-cols-[1fr_1.5fr_1fr_auto]">
                  <TextField
                    label="Item"
                    value={item.title}
                    onChange={(value) => updateInclusion(index, "title", value)}
                    maxLength={180}
                    placeholder="Prasad box"
                  />
                  <TextField
                    label="Description"
                    value={item.desc}
                    onChange={(value) => updateInclusion(index, "desc", value)}
                    maxLength={500}
                    placeholder="What's included"
                  />
                  <TextField
                    label="Icon key (optional)"
                    value={item.icon || ""}
                    onChange={(value) => updateInclusion(index, "icon", value)}
                    maxLength={80}
                    placeholder="package"
                  />
                  <button
                    type="button"
                    aria-label="Remove inclusion"
                    onClick={() => update("inclusions", form.inclusions.filter((_, itemIndex) => itemIndex !== index))}
                    className="mt-6 rounded-lg p-2 text-red-500 hover:bg-red-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "seo" && (
            <div className="space-y-4">
              <TextField
                label="SEO title"
                value={form.seoTitle}
                onChange={(value) => update("seoTitle", value)}
                maxLength={180}
                placeholder="Optional page title"
              />
              <TextAreaField
                label="SEO description"
                value={form.seoDescription}
                onChange={(value) => update("seoDescription", value)}
                rows={3}
                maxLength={500}
                placeholder="Optional search result description"
              />
              <TextAreaField
                label="Page metadata (JSON object)"
                value={form.pageMetadata}
                onChange={(value) => update("pageMetadata", value)}
                rows={7}
                placeholder={'{\n  "canonicalUrl": ""\n}'}
              />
            </div>
          )}
        </div>

        {formError && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-4">
          <button type="button" onClick={onClose} disabled={busy || uploading} className="btn-secondary">
            Cancel
          </button>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => void save(false)}
              disabled={busy || uploading}
              className="btn-secondary inline-flex items-center gap-2 disabled:opacity-50"
            >
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {product ? "Save changes" : "Save draft"}
            </button>
            {initialStatus !== "published" && (
              <button
                type="button"
                onClick={() => void save(true)}
                disabled={busy || uploading}
                className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
              >
                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Publish
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
