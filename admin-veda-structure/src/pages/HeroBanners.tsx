import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  RefreshCw,
  Eye,
  EyeOff,
  Monitor,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Save,
  Sparkles,
  ExternalLink,
  Power,
  Type,
  MousePointerClick,
  Sliders,
} from "lucide-react";
import {
  HERO_SECTIONS,
  HeroBannerConfig,
  HeroBannerSectionKey,
  HeroBannerUpsertPayload,
  HeroImageFocalPosition,
  HeroOverlayTheme,
  HeroSectionMeta,
  createHeroBanner,
  getHeroBannerBySection,
  getHeroBanners,
  updateHeroBanner,
  updateHeroBannerStatus,
} from "../services/heroBannerService";
import {
  ALLOWED_IMAGE_EXTENSIONS,
  MAX_IMAGE_SIZE_MB,
  resolveMediaUrl,
  uploadImage,
} from "../services/mediaUploadService";
import { useToast } from "../context/ToastContext";
import ConfirmDialog from "../components/ConfirmDialog";

interface FormState {
  desktopImage: string | null;
  mobileImage: string | null;
  showTextContent: boolean;
  heading: string;
  subheading: string;
  description: string;
  overlayTheme: HeroOverlayTheme;
  overlayIntensity: number;
  imageFocalPosition: HeroImageFocalPosition;
  showPrimaryCTA: boolean;
  primaryCTAText: string;
  primaryCTALink: string;
  showSecondaryCTA: boolean;
  secondaryCTAText: string;
  secondaryCTALink: string;
  isActive: boolean;
}

const FOCAL_OPTIONS: { value: HeroImageFocalPosition; label: string }[] = [
  { value: "center", label: "Center (Default)" },
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
];

const buildDefaultForm = (meta: HeroSectionMeta): FormState => ({
  desktopImage: null,
  mobileImage: null,
  showTextContent: true,
  heading: meta.defaultHeading,
  subheading: meta.defaultSubheading,
  description: meta.defaultDescription,
  overlayTheme: meta.defaultOverlayTheme,
  overlayIntensity: meta.defaultOverlayIntensity,
  imageFocalPosition: "center",
  showPrimaryCTA: true,
  primaryCTAText: meta.defaultPrimaryCTAText,
  primaryCTALink: meta.defaultPrimaryCTALink,
  showSecondaryCTA: true,
  secondaryCTAText: meta.defaultSecondaryCTAText,
  secondaryCTALink: meta.defaultSecondaryCTALink,
  isActive: true,
});

const mapConfigToForm = (
  config: HeroBannerConfig,
  meta: HeroSectionMeta
): FormState => ({
  desktopImage: config.desktopImage ?? null,
  mobileImage: config.mobileImage ?? null,
  showTextContent: config.showTextContent,
  heading: config.heading ?? meta.defaultHeading,
  subheading: config.subheading ?? "",
  description: config.description ?? "",
  overlayTheme: config.overlayTheme || meta.defaultOverlayTheme,
  overlayIntensity:
    typeof config.overlayIntensity === "number"
      ? config.overlayIntensity
      : meta.defaultOverlayIntensity,
  imageFocalPosition: config.imageFocalPosition || "center",
  showPrimaryCTA: config.showPrimaryCTA,
  primaryCTAText: config.primaryCTAText ?? "",
  primaryCTALink: config.primaryCTALink ?? "",
  showSecondaryCTA: config.showSecondaryCTA,
  secondaryCTAText: config.secondaryCTAText ?? "",
  secondaryCTALink: config.secondaryCTALink ?? "",
  isActive: config.isActive,
});

interface BannerImageUploaderProps {
  label: string;
  hint: string;
  value: string | null;
  uploading: boolean;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

function BannerImageUploader({
  label,
  hint,
  value,
  uploading,
  onUpload,
  onRemove,
}: BannerImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const resolvedUrl = value ? resolveMediaUrl(value) : "";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
    e.target.value = "";
  };

  return (
    <div className="rounded-xl border border-[#eadbc5] bg-[#fffcf7] p-3.5 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-800">
            {label}
          </h4>
          <p className="text-[11px] text-charcoal-500 mt-0.5">{hint}</p>
        </div>
        {value && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 border border-emerald-200 shrink-0">
            <CheckCircle2 className="w-3 h-3" /> Ready
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_EXTENSIONS.join(",")}
        onChange={handleFileChange}
        className="hidden"
      />

      {resolvedUrl ? (
        <div className="space-y-2">
          <div className="relative h-28 w-full overflow-hidden rounded-lg border border-[#eadbc5] bg-charcoal-900/5">
            <img
              src={resolvedUrl}
              alt={label}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#dcc5a7] bg-white px-2.5 py-1.5 text-xs font-semibold text-charcoal-700 hover:bg-[#faf4e8] transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${uploading ? "animate-spin" : ""}`}
              />
              {uploading ? "Uploading..." : "Replace"}
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={onRemove}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-[#d8c19e] bg-white px-3 py-5 text-center hover:border-saffron-500 hover:bg-saffron-50/30 transition disabled:opacity-50 cursor-pointer"
        >
          <Upload
            className={`w-5 h-5 text-saffron-600 mb-1.5 ${
              uploading ? "animate-bounce" : ""
            }`}
          />
          <span className="text-xs font-semibold text-charcoal-700">
            {uploading ? "Uploading image..." : "Click to upload image"}
          </span>
          <span className="text-[10.5px] text-charcoal-400 mt-0.5">
            JPG, PNG or WEBP (max {MAX_IMAGE_SIZE_MB} MB)
          </span>
        </button>
      )}
    </div>
  );
}

export default function HeroBanners() {
  const { sectionKey: routeSectionKey } = useParams<{
    sectionKey?: string;
  }>();
  const navigate = useNavigate();
  const toast = useToast();

  const initialKey: HeroBannerSectionKey = useMemo(() => {
    const found = HERO_SECTIONS.find((s) => s.key === routeSectionKey);
    return found ? found.key : "puja";
  }, [routeSectionKey]);

  const [selectedKey, setSelectedKey] =
    useState<HeroBannerSectionKey>(initialKey);
  const [bannersBySection, setBannersBySection] = useState<
    Partial<Record<HeroBannerSectionKey, HeroBannerConfig>>
  >({});
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [uploadingDesktop, setUploadingDesktop] = useState(false);
  const [uploadingMobile, setUploadingMobile] = useState(false);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const selectedMeta = useMemo(
    () =>
      HERO_SECTIONS.find((s) => s.key === selectedKey) || HERO_SECTIONS[0],
    [selectedKey]
  );

  const [form, setForm] = useState<FormState>(() =>
    buildDefaultForm(HERO_SECTIONS[0])
  );

  const currentRecord = bannersBySection[selectedKey] || null;
  const isInitialized = Boolean(currentRecord);

  const loadAllBanners = useCallback(async () => {
    setLoadingList(true);
    try {
      const list = await getHeroBanners();
      const map: Partial<Record<HeroBannerSectionKey, HeroBannerConfig>> = {};
      for (const item of list) {
        map[item.sectionKey] = item;
      }
      setBannersBySection(map);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load hero banner configurations");
    } finally {
      setLoadingList(false);
    }
  }, [toast]);

  const loadSelectedSection = useCallback(
    async (key: HeroBannerSectionKey) => {
      const meta =
        HERO_SECTIONS.find((s) => s.key === key) || HERO_SECTIONS[0];
      setLoadingDetail(true);
      try {
        const record = await getHeroBannerBySection(key);
        if (record) {
          setBannersBySection((prev) => ({ ...prev, [key]: record }));
          setForm(mapConfigToForm(record, meta));
        } else {
          setBannersBySection((prev) => {
            const copy = { ...prev };
            delete copy[key];
            return copy;
          });
          setForm(buildDefaultForm(meta));
        }
      } catch (err: any) {
        toast.error(
          err?.message || `Failed to load banner for ${meta.label}`
        );
      } finally {
        setLoadingDetail(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    loadAllBanners();
  }, [loadAllBanners]);

  useEffect(() => {
    if (routeSectionKey) {
      const found = HERO_SECTIONS.find((s) => s.key === routeSectionKey);
      if (found && found.key !== selectedKey) {
        setSelectedKey(found.key);
      }
    }
  }, [routeSectionKey, selectedKey]);

  useEffect(() => {
    loadSelectedSection(selectedKey);
  }, [selectedKey, loadSelectedSection]);

  const handleSelectSection = (key: HeroBannerSectionKey) => {
    setSelectedKey(key);
    navigate(`/admin/hero-banners/${key}`, { replace: true });
  };

  const handleImageUpload = async (
    target: "desktop" | "mobile",
    file: File
  ) => {
    const setUploading =
      target === "desktop" ? setUploadingDesktop : setUploadingMobile;
    setUploading(true);
    try {
      const uploaded = await uploadImage(file, {
        folder: `hero-banners/${selectedKey}`,
      });
      setForm((prev) => ({
        ...prev,
        [target === "desktop" ? "desktopImage" : "mobileImage"]: uploaded.url,
      }));
      toast.success(
        `${target === "desktop" ? "Desktop" : "Mobile"} banner image uploaded`
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload banner image");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: HeroBannerUpsertPayload = {
        desktopImage: form.desktopImage || null,
        mobileImage: form.mobileImage || null,
        showTextContent: form.showTextContent,
        heading: form.heading.trim() || null,
        subheading: form.subheading.trim() || null,
        description: form.description.trim() || null,
        overlayTheme: form.overlayTheme,
        overlayIntensity: Number(form.overlayIntensity),
        imageFocalPosition: form.imageFocalPosition,
        showPrimaryCTA: form.showPrimaryCTA,
        primaryCTAText: form.primaryCTAText.trim() || null,
        primaryCTALink: form.primaryCTALink.trim() || null,
        showSecondaryCTA: form.showSecondaryCTA,
        secondaryCTAText: form.secondaryCTAText.trim() || null,
        secondaryCTALink: form.secondaryCTALink.trim() || null,
        isActive: form.isActive,
      };

      const saved = currentRecord
        ? await updateHeroBanner(selectedKey, payload)
        : await createHeroBanner({ ...payload, sectionKey: selectedKey });

      setBannersBySection((prev) => ({ ...prev, [selectedKey]: saved }));
      setForm(mapConfigToForm(saved, selectedMeta));
      toast.success(
        currentRecord
          ? `${selectedMeta.label} hero banner updated`
          : `${selectedMeta.label} hero banner initialized`
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to save hero banner");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async () => {
    if (!currentRecord) {
      setForm((prev) => ({ ...prev, isActive: !prev.isActive }));
      return;
    }

    setTogglingStatus(true);
    try {
      const nextStatus = !currentRecord.isActive;
      const updated = await updateHeroBannerStatus(selectedKey, nextStatus);
      setBannersBySection((prev) => ({ ...prev, [selectedKey]: updated }));
      setForm((prev) => ({ ...prev, isActive: updated.isActive }));
      toast.success(
        `${selectedMeta.label} hero banner ${
          updated.isActive ? "published (Active)" : "unpublished (Inactive)"
        }`
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to update banner status");
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleConfirmReset = () => {
    if (currentRecord) {
      setForm(mapConfigToForm(currentRecord, selectedMeta));
      toast.info("Discarded unsaved changes and restored last saved configuration");
    } else {
      setForm(buildDefaultForm(selectedMeta));
      toast.info("Discarded unsaved changes and restored section defaults");
    }
    setResetConfirmOpen(false);
  };

  const previewImageRaw =
    previewMode === "mobile"
      ? form.mobileImage || form.desktopImage
      : form.desktopImage || form.mobileImage;
  const previewImageUrl = previewImageRaw
    ? resolveMediaUrl(previewImageRaw)
    : "";

  const overlayAlpha = Math.max(0, Math.min(100, form.overlayIntensity)) / 100;
  const previewOverlayStyle = useMemo(() => {
    if (form.overlayTheme === "none" || overlayAlpha === 0) {
      return undefined;
    }
    if (form.overlayTheme === "dark") {
      return {
        background: `linear-gradient(90deg, rgba(23,14,6,${overlayAlpha}) 0%, rgba(23,14,6,${(
          overlayAlpha * 0.78
        ).toFixed(2)}) 55%, rgba(23,14,6,${(overlayAlpha * 0.25).toFixed(
          2
        )}) 100%)`,
      };
    }
    return {
      background: `linear-gradient(90deg, rgba(255,250,240,${overlayAlpha}) 0%, rgba(255,250,240,${(
        overlayAlpha * 0.8
      ).toFixed(2)}) 55%, rgba(255,250,240,${(overlayAlpha * 0.2).toFixed(
        2
      )}) 100%)`,
    };
  }, [form.overlayTheme, overlayAlpha]);

  const isDarkText = form.overlayTheme !== "dark";

  return (
    <div className="space-y-5">
      {/* Top Page Header */}
      <div className="rounded-2xl border border-[#eadbc5] bg-gradient-to-r from-[#fffaf0] via-white to-[#fffaf0] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-saffron-100 border border-[#eadbc5] text-saffron-700 flex items-center justify-center shrink-0">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
              Hero Banner Management
            </h1>
            <p className="text-xs text-charcoal-500 mt-0.5">
              Customize desktop &amp; mobile banners, editorial copy, CTAs, and
              overlays across all 7 Yagya &amp; Puja sections.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadAllBanners}
          disabled={loadingList}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#dcc5a7] bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-700 hover:bg-[#faf4e8] transition disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-saffron-600 ${
              loadingList ? "animate-spin" : ""
            }`}
          />
          Refresh Status
        </button>
      </div>

      {/* 7-Section Selector Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
        {HERO_SECTIONS.map((section) => {
          const record = bannersBySection[section.key];
          const isSelected = section.key === selectedKey;

          return (
            <button
              key={section.key}
              type="button"
              onClick={() => handleSelectSection(section.key)}
              className={`text-left rounded-xl border px-3.5 py-2.5 transition cursor-pointer ${
                isSelected
                  ? "border-saffron-500 bg-[#fff8eb] ring-1 ring-saffron-500/25"
                  : "border-[#eadbc5] bg-white hover:border-[#d5b58a] hover:bg-[#fffcf7]"
              }`}
            >
              <div className="text-xs font-bold truncate text-charcoal-900">
                {section.label}
              </div>
              <div className="mt-1.5">
                {record ? (
                  record.isActive ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Inactive
                    </span>
                  )
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#faf4e8] px-2 py-0.5 text-[10px] font-medium text-charcoal-500 border border-[#eadbc5]">
                    Not Configured
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Section Context & Action Bar */}
      <div className="rounded-xl border border-[#eadbc5] bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-bold text-charcoal-900">
            {selectedMeta.label} Hero
          </h2>
          {isInitialized ? (
            currentRecord?.isActive ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                Published (Active)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                Unpublished (Inactive)
              </span>
            )
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
              <AlertCircle className="w-3 h-3" />
              Not Yet Initialized
            </span>
          )}
          <span className="hidden md:inline text-[#d8c19e]">|</span>
          <code className="rounded bg-[#faf4e8] border border-[#eadbc5] px-2 py-0.5 text-[11px] text-charcoal-700">
            {selectedMeta.publicRoute}
          </code>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isInitialized && (
            <button
              type="button"
              onClick={handleTogglePublish}
              disabled={togglingStatus}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                currentRecord?.isActive
                  ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {togglingStatus
                ? "Updating..."
                : currentRecord?.isActive
                ? "Unpublish"
                : "Publish"}
            </button>
          )}

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dcc5a7] bg-white px-3 py-1.5 text-xs font-semibold text-charcoal-700 hover:bg-[#faf4e8] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-charcoal-500" />
            Discard Changes
          </button>
        </div>
      </div>

      {/* Balanced Two-Column Layout */}
      {loadingDetail ? (
        <div className="rounded-xl border border-[#eadbc5] bg-white p-10 text-center text-sm text-charcoal-500">
          Loading {selectedMeta.label} configuration...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* Left Column: Configuration Forms */}
          <div className="lg:col-span-7 space-y-4">
            {/* 1. Banner Images */}
            <section className="rounded-xl border border-[#eadbc5] bg-white p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center gap-2.5 border-b border-[#f2e8d7] pb-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#fff5e4] text-saffron-700 flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal-900">
                    Banner Images
                  </h3>
                  <p className="text-[11px] text-charcoal-500">
                    Desktop and responsive mobile images via the central uploader.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <BannerImageUploader
                  label="Desktop Image"
                  hint="1920×700px recommended"
                  value={form.desktopImage}
                  uploading={uploadingDesktop}
                  onUpload={(file) => handleImageUpload("desktop", file)}
                  onRemove={() =>
                    setForm((prev) => ({ ...prev, desktopImage: null }))
                  }
                />
                <BannerImageUploader
                  label="Mobile Image"
                  hint="800×900px recommended"
                  value={form.mobileImage}
                  uploading={uploadingMobile}
                  onUpload={(file) => handleImageUpload("mobile", file)}
                  onRemove={() =>
                    setForm((prev) => ({ ...prev, mobileImage: null }))
                  }
                />
              </div>
            </section>

            {/* 2. Text Content */}
            <section className="rounded-xl border border-[#eadbc5] bg-white p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-3 border-b border-[#f2e8d7] pb-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#fff5e4] text-saffron-700 flex items-center justify-center">
                    <Type className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-charcoal-900">
                      Text Content
                    </h3>
                    <p className="text-[11px] text-charcoal-500">
                      Toggle off for an image-only promotional banner.
                    </p>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 rounded-lg border border-[#eadbc5] bg-[#fffcf7] px-2.5 py-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.showTextContent}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        showTextContent: e.target.checked,
                      }))
                    }
                    className="h-3.5 w-3.5 rounded border-cream-300 text-saffron-600 focus:ring-saffron-500"
                  />
                  <span className="text-xs font-semibold text-charcoal-700 inline-flex items-center gap-1">
                    {form.showTextContent ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-600" /> Shown
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-charcoal-400" /> Hidden
                      </>
                    )}
                  </span>
                </label>
              </div>

              <div
                className={`space-y-3 transition-opacity ${
                  form.showTextContent ? "opacity-100" : "opacity-55"
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Subheading / Eyebrow
                    </label>
                    <input
                      type="text"
                      value={form.subheading}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          subheading: e.target.value,
                        }))
                      }
                      maxLength={255}
                      placeholder="VEDIC PUJA • SANKALPA • VIDHI"
                      className="w-full rounded-lg border border-[#dcc5a7] bg-white px-3 py-2 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none focus:ring-1 focus:ring-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Heading
                    </label>
                    <input
                      type="text"
                      value={form.heading}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          heading: e.target.value,
                        }))
                      }
                      maxLength={255}
                      placeholder="Main hero headline"
                      className="w-full rounded-lg border border-[#dcc5a7] bg-white px-3 py-2 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none focus:ring-1 focus:ring-saffron-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Supporting hero description"
                    className="w-full rounded-lg border border-[#dcc5a7] bg-white px-3 py-2 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none focus:ring-1 focus:ring-saffron-500"
                  />
                </div>
              </div>
            </section>

            {/* 3. CTA Buttons */}
            <section className="rounded-xl border border-[#eadbc5] bg-white p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center gap-2.5 border-b border-[#f2e8d7] pb-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#fff5e4] text-saffron-700 flex items-center justify-center">
                  <MousePointerClick className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal-900">
                    CTA Buttons
                  </h3>
                  <p className="text-[11px] text-charcoal-500">
                    Configure Primary and Secondary actions independently.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Primary CTA */}
                <div className="rounded-xl border border-[#eadbc5] bg-[#fffcf7] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal-700">
                      Primary CTA
                    </span>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-charcoal-700">
                      <input
                        type="checkbox"
                        checked={form.showPrimaryCTA}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            showPrimaryCTA: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 rounded border-cream-300 text-saffron-600 focus:ring-saffron-500"
                      />
                      Show
                    </label>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-charcoal-600 mb-1">
                      Button Text
                    </label>
                    <input
                      type="text"
                      value={form.primaryCTAText}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          primaryCTAText: e.target.value,
                        }))
                      }
                      maxLength={120}
                      placeholder="Explore Rituals"
                      className="w-full rounded-lg border border-[#dcc5a7] bg-white px-2.5 py-1.5 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-charcoal-600 mb-1">
                      Destination URL / Anchor
                    </label>
                    <input
                      type="text"
                      value={form.primaryCTALink}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          primaryCTALink: e.target.value,
                        }))
                      }
                      maxLength={500}
                      placeholder="#puja-catalogue"
                      className="w-full rounded-lg border border-[#dcc5a7] bg-white px-2.5 py-1.5 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Secondary CTA */}
                <div className="rounded-xl border border-[#eadbc5] bg-[#fffcf7] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal-700">
                      Secondary CTA
                    </span>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-charcoal-700">
                      <input
                        type="checkbox"
                        checked={form.showSecondaryCTA}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            showSecondaryCTA: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 rounded border-cream-300 text-saffron-600 focus:ring-saffron-500"
                      />
                      Show
                    </label>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-charcoal-600 mb-1">
                      Button Text
                    </label>
                    <input
                      type="text"
                      value={form.secondaryCTAText}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          secondaryCTAText: e.target.value,
                        }))
                      }
                      maxLength={120}
                      placeholder="Talk to a Vedic Expert"
                      className="w-full rounded-lg border border-[#dcc5a7] bg-white px-2.5 py-1.5 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-charcoal-600 mb-1">
                      Destination URL / Anchor
                    </label>
                    <input
                      type="text"
                      value={form.secondaryCTALink}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          secondaryCTALink: e.target.value,
                        }))
                      }
                      maxLength={500}
                      placeholder="/astrologers"
                      className="w-full rounded-lg border border-[#dcc5a7] bg-white px-2.5 py-1.5 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 4. Appearance & Save */}
            <section className="rounded-xl border border-[#eadbc5] bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#f2e8d7] pb-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#fff5e4] text-saffron-700 flex items-center justify-center">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal-900">
                    Appearance &amp; Visibility
                  </h3>
                  <p className="text-[11px] text-charcoal-500">
                    Overlay contrast, focal alignment, and publication status.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Overlay Theme
                  </label>
                  <select
                    value={form.overlayTheme}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        overlayTheme: e.target.value as HeroOverlayTheme,
                      }))
                    }
                    className="w-full rounded-lg border border-[#dcc5a7] bg-white px-3 py-2 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none"
                  >
                    <option value="light">Light (Cream)</option>
                    <option value="dark">Dark (Charcoal)</option>
                    <option value="none">None</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-charcoal-700">
                      Overlay Intensity
                    </label>
                    <span className="rounded bg-[#faf4e8] border border-[#eadbc5] px-1.5 py-0.5 text-[11px] font-bold text-charcoal-800">
                      {form.overlayIntensity}%
                    </span>
                  </div>
                  <div className="h-[38px] flex items-center rounded-lg border border-[#eadbc5] bg-[#fffcf7] px-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={form.overlayIntensity}
                      disabled={form.overlayTheme === "none"}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          overlayIntensity: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-saffron-600 disabled:opacity-40 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Focal Position
                  </label>
                  <select
                    value={form.imageFocalPosition}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        imageFocalPosition: e.target
                          .value as HeroImageFocalPosition,
                      }))
                    }
                    className="w-full rounded-lg border border-[#dcc5a7] bg-white px-3 py-2 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none"
                  >
                    {FOCAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-[#f2e8d7] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isActive: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-cream-300 text-saffron-600 focus:ring-saffron-500"
                  />
                  <span className="text-xs font-semibold text-charcoal-700">
                    Active (Published on Public Website)
                  </span>
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#dcc5a7] bg-white px-4 py-2 text-xs font-semibold text-charcoal-700 hover:bg-[#faf4e8] transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Discard Changes
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingDesktop || uploadingMobile}
                    className="inline-flex items-center gap-2 rounded-lg bg-saffron-600 px-5 py-2 text-sm font-semibold text-white hover:bg-saffron-700 transition disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {saving
                      ? "Saving..."
                      : isInitialized
                      ? "Save Changes"
                      : "Initialize & Save Banner"}
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Live Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-6">
            <div className="rounded-xl border border-[#eadbc5] bg-white p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2 border-b border-[#f2e8d7] pb-3">
                <div>
                  <h3 className="text-sm font-bold text-charcoal-900">
                    Live Preview
                  </h3>
                  <p className="text-[11px] text-charcoal-500">
                    {form.showTextContent
                      ? "Editorial Text + Overlay + CTA"
                      : "Image-Only Banner Mode"}
                  </p>
                </div>

                <div className="inline-flex rounded-lg border border-[#eadbc5] bg-[#faf4e8] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("desktop")}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                      previewMode === "desktop"
                        ? "bg-white text-saffron-700 border border-[#eadbc5]"
                        : "text-charcoal-500 hover:text-charcoal-800"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("mobile")}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                      previewMode === "mobile"
                        ? "bg-white text-saffron-700 border border-[#eadbc5]"
                        : "text-charcoal-500 hover:text-charcoal-800"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Mobile
                  </button>
                </div>
              </div>

              {/* Preview Viewport */}
              <div
                className={`relative mx-auto overflow-hidden rounded-xl border border-[#eadbc5] transition-all ${
                  previewMode === "mobile"
                    ? "max-w-[330px] min-h-[390px]"
                    : "w-full min-h-[310px]"
                } ${
                  form.overlayTheme === "dark"
                    ? "bg-[#170e06]"
                    : "bg-[#fffaf0]"
                }`}
              >
                {previewImageUrl ? (
                  <img
                    src={previewImageUrl}
                    alt={`${selectedMeta.label} preview`}
                    style={{ objectPosition: form.imageFocalPosition }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#faf4e8] to-[#f3e7d1] text-charcoal-400 p-4 text-center">
                    <ImageIcon className="w-7 h-7 mb-1.5 opacity-60" />
                    <span className="text-xs font-medium">
                      No {previewMode} image uploaded yet
                    </span>
                  </div>
                )}

                {previewOverlayStyle && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={previewOverlayStyle}
                  />
                )}

                {(form.showTextContent ||
                  form.showPrimaryCTA ||
                  form.showSecondaryCTA) && (
                  <div className="relative z-10 flex h-full min-h-[inherit] flex-col justify-center p-6">
                    {form.showTextContent && (
                      <>
                        {form.subheading && (
                          <span
                            className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] mb-2 ${
                              isDarkText ? "text-[#9E6524]" : "text-[#f5ce6f]"
                            }`}
                          >
                            <Sparkles className="w-3 h-3" />
                            {form.subheading}
                          </span>
                        )}

                        {form.heading && (
                          <h4
                            className={`font-serif text-xl sm:text-[22px] font-bold leading-snug ${
                              isDarkText ? "text-[#1c1308]" : "text-white"
                            }`}
                          >
                            {form.heading}
                          </h4>
                        )}

                        {form.description && (
                          <p
                            className={`mt-2 text-xs leading-relaxed line-clamp-3 max-w-[92%] ${
                              isDarkText ? "text-[#4a3e31]" : "text-[#E6DDD3]"
                            }`}
                          >
                            {form.description}
                          </p>
                        )}
                      </>
                    )}

                    {(form.showPrimaryCTA || form.showSecondaryCTA) && (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {form.showPrimaryCTA && form.primaryCTAText && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#eab12c] px-4 py-1.5 text-xs font-bold text-[#1c1308]">
                            {form.primaryCTAText}
                          </span>
                        )}
                        {form.showSecondaryCTA && form.secondaryCTAText && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-4 py-1.5 text-xs font-semibold ${
                              isDarkText
                                ? "border-[#dcc5a7] bg-white/90 text-[#2b241d]"
                                : "border-[#f5ce6f]/45 bg-[#1e140a]/80 text-[#fce8c8]"
                            }`}
                          >
                            {form.secondaryCTAText}
                            <ExternalLink className="w-3 h-3 opacity-70" />
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Compact Summary Strip */}
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#fffcf7] border border-[#eadbc5] p-2.5 text-[11px] text-charcoal-600">
                <div>
                  <span className="text-charcoal-400">Text:</span>{" "}
                  <strong className="text-charcoal-800">
                    {form.showTextContent ? "Visible" : "Hidden"}
                  </strong>
                </div>
                <div>
                  <span className="text-charcoal-400">Focal:</span>{" "}
                  <strong className="text-charcoal-800 capitalize">
                    {form.imageFocalPosition}
                  </strong>
                </div>
                <div className="truncate">
                  <span className="text-charcoal-400">Primary:</span>{" "}
                  <strong className="text-charcoal-800">
                    {form.showPrimaryCTA ? form.primaryCTAText || "On" : "Hidden"}
                  </strong>
                </div>
                <div className="truncate">
                  <span className="text-charcoal-400">Secondary:</span>{" "}
                  <strong className="text-charcoal-800">
                    {form.showSecondaryCTA
                      ? form.secondaryCTAText || "On"
                      : "Hidden"}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleConfirmReset}
        title="Discard Unsaved Changes?"
        message={
          currentRecord
            ? `Discard unsaved changes and restore ${selectedMeta.label} to its last saved configuration?`
            : `Discard unsaved changes and restore ${selectedMeta.label} form fields back to section defaults?`
        }
        confirmText="Discard Changes"
        cancelText="Cancel"
      />
    </div>
  );
}
