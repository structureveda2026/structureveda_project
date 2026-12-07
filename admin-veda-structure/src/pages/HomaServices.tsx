import { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  Sparkles,
  X,
  ShieldAlert,
  LogIn,
  Flame,
  MapPin,
  Globe,
  Users,
  Calendar,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchBar from "@/components/SearchBar";
import FilterDropdown from "@/components/FilterDropdown";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import Pagination from "@/components/Pagination";
import HomaCategoryIcon from "@/components/HomaCategoryIcon";
import TrashTableView, { TrashTableItem } from "@/components/TrashTableView";
import { useToast } from "@/context/ToastContext";
import homaServiceCatalogueService, {
  AdminHomaServiceListingItem,
  HomaPurpose,
  HomaServiceFilters,
} from "@/services/homaServiceCatalogueService";
import homaCategoryAdminService, {
  AdminHomaCategory,
} from "@/services/homaCategoryAdminService";

const STATUS_FILTER_OPTIONS = [
  { label: "All Statuses", value: "" },
  { label: "Active Only", value: "true" },
  { label: "Inactive Only", value: "false" },
];

const FEATURED_FILTER_OPTIONS = [
  { label: "All Visibility", value: "" },
  { label: "Featured Only", value: "true" },
  { label: "Not Featured", value: "false" },
];

const SORT_OPTIONS: { label: string; value: HomaServiceFilters["sortBy"] }[] = [
  { label: "Newest Created", value: "created-newest" },
  { label: "Oldest Created", value: "created-oldest" },
  { label: "Name (A to Z)", value: "name-asc" },
  { label: "Name (Z to A)", value: "name-desc" },
  { label: "Price (Low to High)", value: "price-asc" },
  { label: "Price (High to Low)", value: "price-desc" },
];

function ServiceThumbnail({
  src,
  alt,
  fallbackLetter,
  icon: Icon,
}: {
  src?: string | null;
  alt: string;
  fallbackLetter?: string;
  icon?: React.ElementType;
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-12 h-12 rounded-lg bg-saffron-50 border border-saffron-200 flex items-center justify-center text-saffron-600 font-serif font-bold text-base flex-shrink-0">
        {Icon ? <Icon className="w-5 h-5 text-saffron-500" /> : (fallbackLetter || alt.charAt(0) || "H")}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="w-12 h-12 rounded-lg object-cover border border-cream-200 flex-shrink-0"
      onError={() => setHasError(true)}
    />
  );
}

export default function HomaServices() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [services, setServices] = useState<AdminHomaServiceListingItem[]>([]);
  const [purposes, setPurposes] = useState<HomaPurpose[]>([]);
  const [categories, setCategories] = useState<AdminHomaCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAdminAccessError, setIsAdminAccessError] = useState(false);

  // Filters state
  const [search, setSearch] = useState("");
  const [categorySlug, setCategorySlug] = useState<string>(
    searchParams.get("category") || ""
  );
  const [purposeSlug, setPurposeSlug] = useState("");
  const [status, setStatus] = useState("");
  const [featured, setFeatured] = useState("");
  const [sortBy, setSortBy] = useState<HomaServiceFilters["sortBy"]>("created-newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Delete & Trash state
  const [deleteTarget, setDeleteTarget] = useState<AdminHomaServiceListingItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [viewMode, setViewMode] = useState<"active" | "trash">("active");
  const [trashItems, setTrashItems] = useState<TrashTableItem[]>([]);
  const [trashCount, setTrashCount] = useState(0);
  const [trashLoading, setTrashLoading] = useState(false);
  const [trashError, setTrashError] = useState<string | null>(null);

  const mapServiceToTrashItem = (s: AdminHomaServiceListingItem): TrashTableItem => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    typeLabel: "Homa Service",
    infoText: `${s.category?.name || s.purpose || "Uncategorized"} • ${
      s.formattedPrice || `₹${s.startingPrice.toLocaleString("en-IN")}`
    }`,
    isActive: s.isActive,
    deletedAt: s.deletedAt,
  });

  const loadTrash = useCallback(async () => {
    setTrashLoading(true);
    try {
      const res = await homaServiceCatalogueService.getHomaServices({
        trash: true,
        limit: 100,
      });
      setTrashItems((res.data || []).map(mapServiceToTrashItem));
      setTrashCount(res.trashCount ?? (res.data || []).length);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load Homa trash.");
    } finally {
      setTrashLoading(false);
    }
  }, [toast]);

  // Sync category state if URL parameter changes externally
  useEffect(() => {
    const urlCategory = searchParams.get("category") || "";
    if (urlCategory !== categorySlug) {
      setCategorySlug(urlCategory);
      setPage(1);
    }
  }, [searchParams, categorySlug]);

  // Load dynamic purpose categories and homa categories from API
  useEffect(() => {
    let isMounted = true;
    const fetchPurposes = async () => {
      try {
        const data = await homaServiceCatalogueService.getHomaPurposes();
        if (isMounted) {
          setPurposes(data);
        }
      } catch (err) {
        console.warn("Could not load Homa purposes:", err);
      }
    };
    const fetchCategories = async () => {
      try {
        const res: any = await homaCategoryAdminService.getCategories({ isActive: "true" });
        if (isMounted) {
          const list = Array.isArray(res) ? res : (res?.data || []);
          setCategories(list);
        }
      } catch (err) {
        console.warn("Could not load Homa categories:", err);
      }
    };
    fetchPurposes();
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");
    setIsAdminAccessError(false);
    try {
      const filters: HomaServiceFilters = { page, limit: 15, sortBy };
      if (search.trim()) filters.search = search.trim();
      if (categorySlug) filters.category = categorySlug;
      if (purposeSlug) filters.purpose = purposeSlug;
      if (status !== "") filters.isActive = status;
      if (featured !== "") filters.isFeatured = featured;

      const res = await homaServiceCatalogueService.getHomaServices(filters);
      setServices(res.data || []);
      setTotalCount(res.total || 0);
      setTotalPages(res.totalPages || 1);
      setTrashCount(res.trashCount ?? 0);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to load Homa services.";
      if (
        msg.toLowerCase().includes("admin access required") ||
        msg.toLowerCase().includes("unauthorized") ||
        msg.toLowerCase().includes("forbidden")
      ) {
        setIsAdminAccessError(true);
      }
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [search, categorySlug, purposeSlug, status, featured, sortBy, page, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadServices();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadServices]);

  const handleCategoryChange = (val: string) => {
    setCategorySlug(val);
    setPage(1);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) {
        next.set("category", val);
      } else {
        next.delete("category");
      }
      return next;
    });
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategorySlug("");
    setPurposeSlug("");
    setStatus("");
    setFeatured("");
    setSortBy("created-newest");
    setPage(1);
    setSearchParams({});
  };

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(categorySlug) ||
    Boolean(purposeSlug) ||
    status !== "" ||
    featured !== "" ||
    sortBy !== "created-newest";

  const handleDeleteConfirm = async () => {
    const target = deleteTarget;
    if (!target) return;
    setDeleting(true);
    try {
      await homaServiceCatalogueService.deleteHomaService(target.id);
      toast.success(`"${target.name}" moved to Trash.`);
      setDeleteTarget(null);
      await loadServices();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Unable to move Homa service to Trash.";
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  const handleRestoreFromTrash = async (item: TrashTableItem) => {
    setTrashError(null);
    try {
      const res = await homaServiceCatalogueService.restoreHomaService(item.id);
      toast.success(res.message || `"${item.name}" restored successfully.`);
      await Promise.all([loadTrash(), loadServices()]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to restore Homa service.";
      setTrashError(msg);
      toast.error(msg);
    }
  };

  const handlePermanentDeleteFromTrash = async (item: TrashTableItem) => {
    setTrashError(null);
    try {
      const res = await homaServiceCatalogueService.permanentDeleteHomaService(item.id);
      toast.success(res.message || `"${item.name}" permanently deleted.`);
      await Promise.all([loadTrash(), loadServices()]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to permanently delete Homa service.";
      setTrashError(msg);
      toast.error(msg);
    }
  };

  const handleToggleTrashView = () => {
    setTrashError(null);
    if (viewMode === "active") {
      setViewMode("trash");
      loadTrash();
    } else {
      setViewMode("active");
      loadServices();
    }
  };

  const activeCount = useMemo(() => services.filter((s) => s.isActive).length, [services]);
  const featuredCount = useMemo(() => services.filter((s) => s.isFeatured).length, [services]);
  const kashiCount = useMemo(() => services.filter((s) => s.isKashiAvailable).length, [services]);

  // Purpose options dynamically built from API
  const purposeOptions = useMemo(
    () => [
      { label: "All Purposes", value: "" },
      ...purposes.map((p) => ({ label: p.name, value: p.slug })),
    ],
    [purposes],
  );

  // Category options dynamically built from API
  const categoryOptions = useMemo(
    () => [
      { label: "All Categories", value: "" },
      ...categories.map((c) => ({ label: c.name, value: c.slug })),
    ],
    [categories],
  );

  // Category map for fast lookup by ID
  const categoryMap = useMemo(() => {
    const map = new Map<string, AdminHomaCategory>();
    for (const c of categories) {
      map.set(c.id, c);
      map.set(c.slug, c);
    }
    return map;
  }, [categories]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Homa Services"
        subtitle="Manage Vedic Homa and Havan rituals, havan counts, multi-day durations, pricing, pandit requirements, and public catalogue visibility."
        actions={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleTrashView}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border transition cursor-pointer ${
                viewMode === "trash"
                  ? "bg-amber-50 text-amber-900 border-amber-300"
                  : "bg-white text-charcoal-700 border-charcoal-200 hover:bg-cream-50"
              }`}
            >
              <Trash2 className="w-4 h-4" />
              <span>{viewMode === "trash" ? "Back to Catalogue" : "View Trash"}</span>
              {trashCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                  {trashCount}
                </span>
              )}
            </button>
            <Link to="/admin/homa-services/new" className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Homa Service
            </Link>
          </div>
        }
      />

      {viewMode === "trash" ? (
        <TrashTableView
          items={trashItems}
          loading={trashLoading}
          entityPluralLabel="Homa Services"
          dependencyError={trashError}
          onDismissError={() => setTrashError(null)}
          onBackToCatalogue={() => {
            setViewMode("active");
            loadServices();
          }}
          onRestore={handleRestoreFromTrash}
          onPermanentDelete={handlePermanentDeleteFromTrash}
        />
      ) : (
        <>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs font-medium text-charcoal-400 uppercase tracking-wider mb-1">
            Total Services
          </p>
          <p className="text-2xl font-bold text-charcoal-800">
            {loading ? "..." : totalCount}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-charcoal-400 uppercase tracking-wider mb-1">
            Active in Public
          </p>
          <p className="text-2xl font-bold text-green-600">
            {loading ? "..." : activeCount}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-charcoal-400 uppercase tracking-wider mb-1">
            Featured Homas
          </p>
          <p className="text-2xl font-bold text-amber-600">
            {loading ? "..." : featuredCount}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-charcoal-400 uppercase tracking-wider mb-1">
            Kashi Available
          </p>
          <p className="text-2xl font-bold text-saffron-600">
            {loading ? "..." : kashiCount}
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex-1 min-w-[200px]">
            <SearchBar
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search by name, homa type, slug, or purpose..."
            />
          </div>
          <FilterDropdown
            value={categorySlug}
            onChange={handleCategoryChange}
            options={categoryOptions}
            label="Category"
          />
          <FilterDropdown
            value={purposeSlug}
            onChange={(v) => {
              setPurposeSlug(v);
              setPage(1);
            }}
            options={purposeOptions}
            label="Purpose"
          />
          <FilterDropdown
            value={status}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            options={STATUS_FILTER_OPTIONS}
            label="Status"
          />
          <FilterDropdown
            value={featured}
            onChange={(v) => {
              setFeatured(v);
              setPage(1);
            }}
            options={FEATURED_FILTER_OPTIONS}
            label="Featured"
          />
          <FilterDropdown
            value={sortBy || ""}
            onChange={(v) => {
              setSortBy(v as HomaServiceFilters["sortBy"]);
              setPage(1);
            }}
            options={SORT_OPTIONS as { label: string; value: string }[]}
            label="Sort"
            hasAllOption={false}
          />
          <button
            type="button"
            onClick={loadServices}
            className="p-2.5 rounded-lg border border-cream-200 text-charcoal-500 hover:bg-cream-100 transition"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex items-center gap-1 text-xs text-charcoal-500 hover:text-charcoal-700 border border-cream-200 rounded-lg px-2.5 py-2 hover:bg-cream-50 transition"
            >
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Table Card */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-saffron-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm font-medium text-charcoal-500">
              Loading Homa services...
            </p>
          </div>
        ) : isAdminAccessError ? (
          <EmptyState
            icon={<ShieldAlert className="w-10 h-10 text-red-400" />}
            title="Admin Access Required"
            message="Your account does not have administrator privileges to view Homa services."
            action={
              <Link to="/admin/login" className="btn-primary flex items-center gap-2">
                <LogIn className="w-4 h-4" /> Go to Login
              </Link>
            }
          />
        ) : error && services.length === 0 ? (
          <EmptyState
            title="Unable to Load Services"
            message={error}
            action={
              <button
                type="button"
                onClick={loadServices}
                className="btn-secondary flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Retry
              </button>
            }
          />
        ) : services.length === 0 ? (
          <EmptyState
            icon={<Flame className="w-10 h-10 text-saffron-300" />}
            title="No Homa Services Found"
            message={
              hasActiveFilters
                ? "No services match the selected filters. Try resetting your filters."
                : "The Homa service catalogue is currently empty."
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="btn-secondary"
                >
                  Reset Filters
                </button>
              ) : (
                <Link
                  to="/admin/homa-services/new"
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Homa Service
                </Link>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-cream-50 text-charcoal-400 text-xs uppercase tracking-wider border-b border-cream-200">
                  <th className="text-left px-5 py-3.5 font-semibold">Image</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Service</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Category</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Homa Type</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Purpose</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Havan Counts</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Duration</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Pandits</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Starting Price</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Location</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Featured</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Status</th>
                  <th className="text-right px-5 py-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {services.map((s) => {
                  const assignedCat = s.category || (s.categoryId ? categoryMap.get(s.categoryId) : null);
                  const iconName = (s.categoryId ? categoryMap.get(s.categoryId)?.iconName : null) || s.category?.iconName || "Flame";
                  return (
                  <tr key={s.id} className="hover:bg-cream-50/50 transition-colors">
                    {/* 1. Image */}
                    <td className="px-5 py-3.5">
                      <ServiceThumbnail
                        src={s.bannerImage}
                        alt={s.name}
                        fallbackLetter={s.name.charAt(0) || "H"}
                        icon={Flame}
                      />
                    </td>

                    {/* 2. Service (Name & Slug) */}
                    <td className="px-5 py-3.5 max-w-xs">
                      <Link
                        to={`/admin/homa-services/${s.id}`}
                        className="font-semibold text-charcoal-800 hover:text-saffron-600 transition block truncate"
                        title={s.name}
                      >
                        {s.name}
                      </Link>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] font-mono text-charcoal-400 truncate block max-w-[180px]">
                          /{s.slug}
                        </span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {assignedCat ? (
                        <div className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-md bg-saffron-50 border border-saffron-100 flex items-center justify-center text-saffron-600 flex-shrink-0">
                            <HomaCategoryIcon iconName={iconName} className="w-3 h-3 text-saffron-600" />
                          </span>
                          <span className="font-medium text-xs text-charcoal-800">
                            {assignedCat.name}
                          </span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-charcoal-100 text-charcoal-500">
                          Uncategorized
                        </span>
                      )}
                    </td>

                    {/* 2. Homa Type */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs text-charcoal-600 font-medium">
                        <Flame className="w-3.5 h-3.5 text-saffron-500" />
                        {s.homaType || "Vedic Homa"}
                      </span>
                    </td>


                    {/* 3. Purpose */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                        {s.purpose || s.purposeSummary || "Vedic Homa"}
                      </span>
                    </td>

                    {/* 4. Havan Counts */}
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-[180px]">
                        {Array.isArray(s.availableHavanCounts) && s.availableHavanCounts.length > 0 ? (
                          s.availableHavanCounts.map((count) => (
                            <span
                              key={count}
                              className="text-[11px] font-mono bg-cream-100 text-charcoal-700 px-1.5 py-0.5 rounded"
                            >
                              {count}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-charcoal-400">—</span>
                        )}
                      </div>
                    </td>

                    {/* 5. Duration (availableDays) */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-xs text-charcoal-600">
                        <Calendar className="w-3.5 h-3.5 text-charcoal-400" />
                        <span>
                          {Array.isArray(s.availableDays) && s.availableDays.length > 0
                            ? s.availableDays.join(", ") + (s.availableDays.length === 1 && s.availableDays[0] === 1 ? " Day" : " Days")
                            : "—"}
                        </span>
                      </div>
                    </td>

                    {/* 6. Pandits */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1 text-xs text-charcoal-600">
                        <Users className="w-3.5 h-3.5 text-charcoal-400" />
                        <span>
                          {s.minimumPandits} - {s.maximumPandits} (rec: {s.recommendedPandits})
                        </span>
                      </div>
                    </td>

                    {/* 7. Starting Price */}
                    <td className="px-5 py-3.5 whitespace-nowrap font-semibold text-charcoal-800">
                      {s.formattedPrice || `₹${Number(s.startingPrice).toLocaleString("en-IN")}`}
                    </td>

                    {/* 8. Location */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        {s.isKashiAvailable && (
                          <span
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-saffron-700 bg-saffron-50 px-1.5 py-0.5 rounded"
                            title="Available in Kashi (Varanasi)"
                          >
                            <MapPin className="w-3 h-3 text-saffron-500" /> Kashi
                          </span>
                        )}
                        {s.isRemoteAvailable && (
                          <span
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded"
                            title="Available Remotely"
                          >
                            <Globe className="w-3 h-3 text-blue-500" /> Remote
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 9. Featured Status */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {s.isFeatured ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                          <Sparkles className="w-3 h-3 text-amber-500" /> Featured
                        </span>
                      ) : (
                        <span className="text-xs text-charcoal-400">Regular</span>
                      )}
                    </td>

                    {/* 10. Active/Inactive Status Badge */}
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={s.isActive ? "Active" : "Inactive"} />
                    </td>

                    {/* 11. Actions */}
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Action (navigates to /admin/homa-services/:id) */}
                        <Link
                          to={`/admin/homa-services/${s.id}`}
                          className="p-1.5 rounded-lg text-charcoal-400 hover:bg-cream-100 hover:text-charcoal-700 transition"
                          title="View service details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>

                        {/* Edit Action (navigates to /admin/homa-services/:id/edit) */}
                        <Link
                          to={`/admin/homa-services/${s.id}/edit`}
                          className="p-1.5 rounded-lg text-charcoal-400 hover:bg-cream-100 hover:text-charcoal-700 transition"
                          title="Edit service"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>

                        {/* Delete Action (move to Trash) */}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="p-1.5 rounded-lg text-charcoal-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                          title="Delete Service (Move to Trash)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && services.length > 0 && (
          <div className="p-4 border-t border-cream-100">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </div>
        )}
      </div>

        </>
      )}

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title={`Move "${deleteTarget?.name || ""}" to Trash?`}
        message={`Are you sure you want to delete "${deleteTarget?.name || ""}"? It will be moved to Trash and immediately hidden from the public website while preserving all existing database relationships and bookings.`}
        confirmText={deleting ? "Moving to Trash..." : "Move to Trash"}
        danger
        loading={deleting}
      />
    </div>
  );
}
