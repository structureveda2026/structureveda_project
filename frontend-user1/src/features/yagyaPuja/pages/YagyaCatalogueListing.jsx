import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import yagyaCatalogueService from "../../../services/yagyaCatalogueService";
import YagyaServiceListingHero from "../components/YagyaServiceListingHero";
import YagyaConceptSection from "../components/YagyaConceptSection";
import YagyaPurposeSection from "../components/YagyaPurposeSection";
import YagyaCategoryDiscovery from "../components/YagyaCategoryDiscovery";
import YagyaServiceCard from "../components/YagyaServiceCard";
import YagyaDurationSection from "../components/YagyaDurationSection";
import YagyaDailyTimelineSection from "../components/YagyaDailyTimelineSection";
import YagyaPanditTeamSection from "../components/YagyaPanditTeamSection";
import YagyaSamagriSection from "../components/YagyaSamagriSection";
import YagyaConfigurationPreview from "../components/YagyaConfigurationPreview";
import YagyaWorkflowSection from "../components/YagyaWorkflowSection";
import YagyaKashiSection from "../components/YagyaKashiSection";
import YagyaKashiMultiDayPlanning from "../components/YagyaKashiMultiDayPlanning";
import YagyaArrangementModes from "../components/YagyaArrangementModes";
import YagyaWhyVedaStructure from "../components/YagyaWhyVedaStructure";
import YagyaPopularSection from "../components/YagyaPopularSection";
import YagyaFaqSection from "../components/YagyaFaqSection";
import YagyaFinalCta from "../components/YagyaFinalCta";
import {
  Search,
  SlidersHorizontal,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FolderX,
} from "lucide-react";

const DURATION_FILTER_OPTIONS = [
  { label: "All Durations", value: "All" },
  { label: "3 Days", value: 3 },
  { label: "5 Days", value: 5 },
  { label: "7 Days", value: 7 },
  { label: "9 Days", value: 9 },
  { label: "11 Days", value: 11 },
];

const SORT_FILTER_OPTIONS = [
  { label: "Featured First", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
];

const PAGE_SIZE = 6;

const YagyaCatalogueListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categorySlug } = useParams();

  // Set SEO Title
  useEffect(() => {
    document.title = "Vedic Yagya Services in Kashi | Multi-Day Yagya | Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Filter & Pagination state synchronized with URL search params
  const currentCategory = categorySlug || searchParams.get("category") || "All";
  const currentPurpose = searchParams.get("purpose") || "All Purposes";
  const currentDuration = searchParams.get("duration") || "All";
  const currentMode = searchParams.get("mode") || "All";
  const currentSearch = searchParams.get("search") || "";
  const currentSort = searchParams.get("sortBy") || "featured";
  const currentPage = parseInt(searchParams.get("page"), 10) || 1;

  // Local Search Input state for responsive typing
  const [searchInput, setSearchInput] = useState(currentSearch);

  // Data states
  const [services, setServices] = useState([]);
  const [totalServices, setTotalServices] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTrigger, setRetryTrigger] = useState(0);

  // Auxiliary data: Categories
  const [categories, setCategories] = useState([]);

  // Load Categories for filter pills
  useEffect(() => {
    let isMounted = true;
    yagyaCatalogueService
      .getYagyaCategories()
      .then((catData) => {
        if (isMounted && Array.isArray(catData)) {
          setCategories(catData);
        }
      })
      .catch((err) => {
        console.error("Failed to load category filter pills:", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Helper to update query params
  const updateParams = useCallback(
    (newParams) => {
      setLoading(true);
      const merged = new URLSearchParams(searchParams);
      Object.entries(newParams).forEach(([k, v]) => {
        if (
          v === null ||
          v === undefined ||
          v === "" ||
          v === "All" ||
          v === "All Purposes" ||
          (k === "page" && v === 1) ||
          (k === "sortBy" && v === "featured")
        ) {
          merged.delete(k);
        } else {
          merged.set(k, String(v));
        }
      });
      setSearchParams(merged, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Fetch Services from API based on active query params
  useEffect(() => {
    let isMounted = true;

    const filterObj = {
      page: currentPage,
      limit: PAGE_SIZE,
      sortBy: currentSort,
    };

    if (currentSearch.trim()) filterObj.search = currentSearch.trim();
    if (currentCategory && currentCategory !== "All" && currentCategory !== "All Categories") {
      filterObj.category = currentCategory;
    }
    if (currentPurpose && currentPurpose !== "All Purposes") {
      filterObj.purpose = currentPurpose;
    }
    if (currentDuration && currentDuration !== "All") {
      filterObj.duration = currentDuration;
    }
    if (currentMode && currentMode !== "All") {
      filterObj.mode = currentMode;
    }

    yagyaCatalogueService
      .getYagyaServices(filterObj)
      .then((res) => {
        if (!isMounted) return;
        setServices(res.services || []);
        setTotalServices(res.total || 0);
        setTotalPages(res.totalPages || 1);
        setLoading(false);
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Yagya API catalogue fetch error:", err);
        setError(
          "Unable to load Vedic Yagya ceremonies. Please check your connection and try again."
        );
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [
    currentPage,
    currentSearch,
    currentCategory,
    currentPurpose,
    currentDuration,
    currentMode,
    currentSort,
    retryTrigger,
  ]);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (currentCategory !== "All" && currentCategory !== "All Categories") count++;
    if (currentPurpose !== "All Purposes") count++;
    if (currentDuration !== "All") count++;
    if (currentMode !== "All") count++;
    if (currentSearch.trim() !== "") count++;
    return count;
  }, [currentCategory, currentPurpose, currentDuration, currentMode, currentSearch]);

  const handleResetFilters = () => {
    setLoading(true);
    setSearchInput("");
    const cleared = new URLSearchParams();
    setSearchParams(cleared, { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim(), page: 1 });
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    updateParams({ page: newPage });
    const el = document.getElementById("yagya-catalogue");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-veda-background text-veda-text">
      {/* 1. HERO SECTION */}
      <YagyaServiceListingHero />

      {/* 2. DYNAMIC CATEGORY DISCOVERY SECTION */}
      <YagyaCategoryDiscovery limit={6} showViewAll={true} />

      {/* 3. WHAT IS A YAGYA? */}
      <YagyaConceptSection />

      {/* 4. POPULAR YAGYA (MAX 6 PREVIEW CARDS) */}
      <YagyaPopularSection />

      {/* 5. WHY CHOOSE A MULTI-DAY YAGYA? (PURPOSE CARDS) */}
      <YagyaPurposeSection
        selectedPurpose={currentPurpose}
        onSelectPurpose={(purposeTitle) => {
          updateParams({ purpose: purposeTitle, page: 1 });
          const el = document.getElementById("yagya-catalogue");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* 5. EXPLORE VEDIC YAGYA (API-FIRST PRIMARY CATALOGUE WITH SERVER PAGINATION) */}
      {/* <section
        id="yagya-catalogue"
        className="border-b border-veda-border bg-veda-surface-tint px-4 py-14 sm:px-6 sm:py-20 lg:px-8 xl:px-10"
      >
        <div className="mx-auto max-w-[1400px]">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
              PRIMARY CATALOGUE
            </p>
            <h2 className="mt-2.5 font-serif text-[30px] font-semibold text-veda-text sm:text-[38px] lg:text-[42px]">
              Explore Vedic Yagya
            </h2>
            <p className="mx-auto mt-2.5 max-w-[640px] text-[15px] leading-relaxed text-veda-muted">
              Choose a multi-day Yagya according to your Sankalpa and ritual requirement.
            </p>
          </div>

          <div className="mt-10 mb-8 space-y-4">
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-[420px]">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-veda-muted"
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onBlur={() => {
                    if (searchInput !== currentSearch) {
                      updateParams({ search: searchInput.trim(), page: 1 });
                    }
                  }}
                  placeholder="Search by deity, mantra, or intention..."
                  className="h-[44px] w-full rounded-full border border-veda-border bg-veda-surface pl-11 pr-10 text-[13.5px] text-veda-text shadow-2xs outline-none transition placeholder:text-veda-muted/70 hover:border-veda-primary/60 focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/15"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      updateParams({ search: "", page: 1 });
                    }}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-veda-muted hover:bg-veda-surface-tint"
                  >
                    <X size={14} />
                  </button>
                )}
              </form>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={() => updateParams({ category: "All", page: 1 })}
                  className={`rounded-full px-4 py-2 text-[12.5px] font-semibold transition cursor-pointer whitespace-nowrap ${currentCategory === "All" || currentCategory === "All Categories"
                    ? "bg-veda-primary text-veda-text shadow-xs"
                    : "border border-veda-border bg-veda-surface text-veda-muted hover:border-veda-primary hover:text-veda-text"
                    }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => {
                  const isSelected = currentCategory === cat.slug;
                  return (
                    <button
                      key={cat.id || cat.slug}
                      type="button"
                      onClick={() => updateParams({ category: cat.slug, page: 1 })}
                      className={`rounded-full px-4 py-2 text-[12.5px] font-semibold transition cursor-pointer whitespace-nowrap ${isSelected
                        ? "bg-veda-primary text-veda-text shadow-xs"
                        : "border border-veda-border bg-veda-surface text-veda-muted hover:border-veda-primary hover:text-veda-text"
                        }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              <div>
                <select
                  value={currentSort}
                  onChange={(e) => updateParams({ sortBy: e.target.value, page: 1 })}
                  className="h-[44px] rounded-full border border-veda-border bg-veda-surface px-4 text-[13px] font-medium text-veda-text outline-none transition focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/15"
                >
                  {SORT_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-veda-border/70">
              <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-veda-warning">
                <SlidersHorizontal size={13} />
                Duration:
              </span>
              {DURATION_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => updateParams({ duration: opt.value, page: 1 })}
                  className={`rounded-full px-3 py-1 text-[12px] font-medium transition cursor-pointer ${String(currentDuration) === String(opt.value)
                    ? "bg-veda-text text-veda-surface shadow-xs"
                    : "border border-veda-border bg-veda-surface text-veda-muted hover:border-veda-primary hover:text-veda-text"
                    }`}
                >
                  {opt.label}
                </button>
              ))}

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="ml-auto text-[12px] font-semibold text-veda-primary-hover hover:underline cursor-pointer"
                >
                  Clear all filters ({activeFilterCount})
                </button>
              )}
            </div>
          </div>

          <div className="mb-6 flex flex-col gap-2 text-[13.5px] text-veda-muted sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing{" "}
              <strong className="text-veda-text">
                {loading
                  ? "..."
                  : totalServices > 0
                    ? `${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(
                      currentPage * PAGE_SIZE,
                      totalServices
                    )}`
                    : "0"}
              </strong>{" "}
              of <strong className="text-veda-text">{totalServices}</strong> Multi-Day Vedic Yagya Ceremonies
              {currentCategory !== "All" && currentCategory !== "All Categories" && (
                <span className="ml-2 font-medium text-veda-warning">
                  in {categories.find((c) => c.slug === currentCategory)?.name || currentCategory}
                </span>
              )}
            </span>

            {totalPages > 1 && (
              <span className="text-[12.5px] font-medium text-veda-muted">
                Page {currentPage} of {totalPages}
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-7">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="flex flex-col overflow-hidden rounded-[24px] border border-veda-border bg-veda-surface animate-pulse"
                >
                  <div className="h-[230px] w-full bg-veda-surface-tint" />
                  <div className="p-6 space-y-4">
                    <div className="h-4 w-1/3 rounded bg-veda-border/60" />
                    <div className="h-6 w-3/4 rounded bg-veda-border/80" />
                    <div className="h-4 w-full rounded bg-veda-surface-tint" />
                    <div className="h-4 w-4/5 rounded bg-veda-surface-tint" />
                    <div className="pt-4 border-t border-veda-border/60 flex justify-between items-center">
                      <div className="h-6 w-20 rounded bg-veda-border/60" />
                      <div className="h-9 w-28 rounded-full bg-veda-border/70" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-[28px] border border-veda-border bg-veda-surface p-12 text-center shadow-xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-error/10 text-veda-error">
                <FolderX size={26} />
              </div>
              <h3 className="mt-4 font-serif text-[22px] font-bold text-veda-text">
                Unable to Load Yagya Catalogue
              </h3>
              <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
                {error}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    setRetryTrigger((r) => r + 1);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text shadow-xs hover:bg-veda-primary-hover cursor-pointer"
                >
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[13px] font-semibold text-veda-muted hover:border-veda-primary hover:text-veda-text cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          ) : services.length > 0 ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-7 items-stretch">
                {services.map((yagya) => (
                  <YagyaServiceCard key={yagya.id || yagya.slug} service={yagya} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-veda-border pt-8 sm:flex-row">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[13px] font-semibold text-veda-muted shadow-2xs transition hover:border-veda-primary hover:text-veda-text disabled:opacity-40 disabled:hover:border-veda-border cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                      <button
                        key={pg}
                        type="button"
                        onClick={() => handlePageChange(pg)}
                        className={`h-9 w-9 rounded-full text-[13px] font-bold transition cursor-pointer ${pg === currentPage
                          ? "bg-veda-primary text-veda-text shadow-xs"
                          : "border border-veda-border bg-veda-surface text-veda-muted hover:border-veda-primary hover:text-veda-text"
                          }`}
                      >
                        {pg}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[13px] font-semibold text-veda-muted shadow-2xs transition hover:border-veda-primary hover:text-veda-text disabled:opacity-40 disabled:hover:border-veda-border cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-[28px] border border-veda-border bg-veda-surface p-12 text-center shadow-xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary-hover">
                <FolderX size={26} />
              </div>
              <h3 className="mt-4 font-serif text-[22px] font-bold text-veda-text">
                No Yagya Ceremonies Found
              </h3>
              <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
                We could not find any Vedic Yagya matching your selected filters. Try broadening your criteria or reset filters to browse the complete catalogue.
              </p>
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text shadow-xs hover:bg-veda-primary-hover cursor-pointer"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          )}
        </div>
      </section> */}

      {/* 6. DURATION DETAILS */}
      {/* <YagyaDurationSection /> */}

      {/* 7. DAILY TIMELINE */}
      <YagyaDailyTimelineSection />

      {/* 8. PANDIT TEAM */}
      {/* <YagyaPanditTeamSection /> */}

      {/* 8. SAMAGRI */}
      <YagyaSamagriSection />

      {/* 10. CONFIGURATION PREVIEW */}
      {/* <YagyaConfigurationPreview /> */}

      {/* 11. WORKFLOW */}
      {/* <YagyaWorkflowSection /> */}

      {/* 12. KASHI SECTION */}
      {/* <YagyaKashiSection /> */}

      {/* 13. KASHI MULTI-DAY PLANNING */}
      {/* <YagyaKashiMultiDayPlanning /> */}

      {/* 9. ARRANGEMENT MODES */}
      <YagyaArrangementModes />



      {/* 15. WHY VEDA STRUCTURE */}
      <YagyaWhyVedaStructure />



      {/* 17. FAQ */}
      <YagyaFaqSection />

      {/* 18. FINAL CTA */}
      <YagyaFinalCta />
    </div>
  );
};

export default YagyaCatalogueListing;
