import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import pujaCatalogueService from "../../../services/pujaCatalogueService";
import PujaServiceCard from "../components/PujaServiceCard";
import PujaServiceFilters, {
  PUJA_MODES,
  PUJA_SORT_OPTIONS,
} from "../components/PujaServiceFilters";
import PujaSankalpaProcess from "../components/PujaSankalpaProcess";
import PujaWorkflowSection from "../components/PujaWorkflowSection";
import PujaFinalCta from "../components/PujaFinalCta";
import {
  Sparkles,
  RefreshCw,
  ChevronRight as BreadcrumbChevron,
  ArrowRight,
  FolderX,
  SlidersHorizontal,
  RotateCcw,
  X,
} from "lucide-react";
import { ChevronDown } from "lucide-react";

import defaultPujaImg from "../../../assets/images/puja-kashi.jpg";
import ganeshImg from "../../../assets/images/puja-ganesh.jpg";
import lakshmiImg from "../../../assets/images/puja-lakshmi.jpg";
import shivaImg from "../../../assets/images/puja-rudrabhishek.jpg";
import vishnuImg from "../../../assets/images/puja-vishnu.jpg";
import navagrahaImg from "../../../assets/images/puja-navagraha.jpg";
import specialImg from "../../../assets/images/puja-ganga.jpg";
import durgaImg from "../../../assets/images/devi_durga_card.jpg";
import familyImg from "../../../assets/images/puja/puja-family.webp.png";

// Fallback images per category slug if category.image is not provided
const CATEGORY_SLUG_IMAGES = {
  "shiva-puja": shivaImg,
  "durga-shakti-puja": durgaImg,
  "vishnu-narayan-puja": vishnuImg,
  "navagraha-planetary-puja": navagrahaImg,
  "marriage-family-puja": familyImg,
  "special-occasion-puja": specialImg,
  "ganesh-puja": ganeshImg,
  "lakshmi-prosperity-puja": lakshmiImg,
};

const PujaCategoryListing = () => {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Category state
  const [category, setCategory] = useState(null);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryNotFound, setCategoryNotFound] = useState(false);
  const [categoryError, setCategoryError] = useState(null);

  // Helper to highlight "Puja" with gold accent in title
  const renderCategoryHeading = (name) => {
    if (!name) return "Vedic Puja Category";
    const parts = name.split(/(Puja)/i);
    return parts.map((part, i) =>
      part.toLowerCase() === "puja" ? (
        <span key={i} className="text-veda-primary">
          {part}
        </span>
      ) : (
        part
      ),
    );
  };

  // Dynamic context-specific CTA label (single arrow in icon, no duplicate in text)
  const dynamicCtaText = (() => {
    if (!category?.name) return "Explore Pujas";
    const name = category.name.trim();
    if (name.toLowerCase().endsWith("puja")) {
      return `Explore ${name}s`;
    }
    return `Explore ${name} Pujas`;
  })();

  // Catalogue Section Heading
  const catalogueHeading = (() => {
    if (!category?.name) return "Category Pujas";
    const trimmed = category.name.trim();
    if (/puja$/i.test(trimmed)) {
      return `${trimmed}s`;
    }
    return `${trimmed} Pujas`;
  })();

  // Dynamic category image source with deity fallback
  const categoryImageSrc =
    category?.image ||
    (category?.slug ? CATEGORY_SLUG_IMAGES[category.slug] : null) ||
    defaultPujaImg;

  // Services & filters state
  const [services, setServices] = useState([]);
  const [purposes, setPurposes] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Pagination state initialized from URL searchParams
  const initialPage = parseInt(searchParams.get("page"), 10) || 1;
  const [currentPage, setCurrentPage] = useState(
    initialPage > 0 ? initialPage : 1,
  );

  const [selectedPurpose, setSelectedPurpose] = useState("All Purposes");
  const [selectedDuration, setSelectedDuration] = useState("All Durations");
  const [selectedMode, setSelectedMode] = useState("All Modes");
  const [isFeaturedOnly, setIsFeaturedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedSort, setSelectedSort] = useState("featured");
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Close mobile filter drawer on Escape & lock background scroll while open
  useEffect(() => {
    if (!mobileFiltersOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileFiltersOpen(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileFiltersOpen]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Load purpose metadata for the filters
  useEffect(() => {
    let isMounted = true;
    pujaCatalogueService
      .getPujaPurposes()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setPurposes(data);
        }
      })
      .catch((err) => {
        console.error("Could not load Puja purposes:", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch Category info from API
  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(() => {
      setCategoryLoading(true);
      setCategoryError(null);
      setCategoryNotFound(false);

      pujaCatalogueService
        .getPujaCategoryBySlug(categorySlug)
        .then((catData) => {
          if (!isMounted) return;
          if (!catData) {
            setCategoryNotFound(true);
            setCategory(null);
          } else {
            setCategory(catData);
            setCategoryNotFound(false);
          }
          setCategoryLoading(false);
        })
        .catch((err) => {
          if (!isMounted) return;
          console.error(`Error loading category ${categorySlug}:`, err);
          if (err.response?.status === 404) {
            setCategoryNotFound(true);
          } else {
            setCategoryError("Unable to load category information.");
          }
          setCategoryLoading(false);
        });
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [categorySlug, reloadTrigger]);

  // Dynamic SEO metadata
  useEffect(() => {
    if (category?.name) {
      document.title = `${category.name} | Veda Structure`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && category.description) {
        metaDesc.setAttribute("content", category.description);
      }
    } else if (categoryNotFound) {
      document.title = "Puja Category Not Found • Veda Structure";
    } else {
      document.title = "Puja Category • Veda Structure";
    }
  }, [category, categoryNotFound]);

  // Sync currentPage with URL searchParams
  useEffect(() => {
    const currentParamPage = parseInt(searchParams.get("page"), 10) || 1;
    if (currentPage !== currentParamPage) {
      const nextParams = new URLSearchParams(searchParams);
      if (currentPage === 1) {
        nextParams.delete("page");
      } else {
        nextParams.set("page", String(currentPage));
      }
      setSearchParams(nextParams, { replace: true });
    }
  }, [currentPage, searchParams, setSearchParams]);

  // Filter setters that reset currentPage to 1
  const handlePurposeChange = useCallback((pur) => {
    setSelectedPurpose(pur);
    setCurrentPage(1);
  }, []);

  const handleDurationChange = useCallback((dur) => {
    setSelectedDuration(dur);
    setCurrentPage(1);
  }, []);

  const handleModeChange = useCallback((m) => {
    setSelectedMode(m);
    setCurrentPage(1);
  }, []);

  const handleFeaturedChange = useCallback((f) => {
    setIsFeaturedOnly(f);
    setCurrentPage(1);
  }, []);

  const handleSearchChange = useCallback((q) => {
    setSearchQuery(q);
    setCurrentPage(1);
  }, []);

  const handleSortChange = useCallback((s) => {
    setSelectedSort(s);
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedPurpose("All Purposes");
    setSelectedDuration("All Durations");
    setSelectedMode("All Modes");
    setIsFeaturedOnly(false);
    setSearchQuery("");
    setSelectedSort("featured");
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const handlePageChange = useCallback(
    (newPage) => {
      if (newPage < 1 || newPage > totalPages || newPage === currentPage)
        return;
      setCurrentPage(newPage);
    },
    [currentPage, totalPages],
  );
  void handlePageChange;

  // Resolve purpose slug
  const resolvedPurposeSlug = useMemo(() => {
    if (!selectedPurpose || selectedPurpose === "All Purposes")
      return undefined;
    const found = (purposes || []).find(
      (p) =>
        p.slug === selectedPurpose ||
        p.name.toLowerCase() === selectedPurpose.toLowerCase(),
    );
    return found ? found.slug : selectedPurpose;
  }, [selectedPurpose, purposes]);

  const selectedPurposeDisplayName = useMemo(() => {
    if (!selectedPurpose || selectedPurpose === "All Purposes") return "";
    const found = (purposes || []).find(
      (p) =>
        p.slug === selectedPurpose ||
        p.name.toLowerCase() === selectedPurpose.toLowerCase(),
    );
    return found ? found.name : selectedPurpose;
  }, [selectedPurpose, purposes]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedPurpose !== "All Purposes") count++;
    if (selectedDuration !== "All Durations") count++;
    if (selectedMode !== "All Modes") count++;
    if (isFeaturedOnly) count++;
    if (searchQuery.trim() !== "") count++;
    if (selectedSort !== "featured") count++;
    return count;
  }, [
    selectedPurpose,
    selectedDuration,
    selectedMode,
    isFeaturedOnly,
    searchQuery,
    selectedSort,
  ]);

  // Fetch Services belonging strictly to this category from backend
  useEffect(() => {
    if (categoryNotFound) return;

    let isMounted = true;
    const timer = setTimeout(async () => {
      try {
        setServicesLoading(true);
        const res = await pujaCatalogueService.getPujaServices({
          category: categorySlug,
          search: debouncedSearch,
          purpose: resolvedPurposeSlug,
          duration: selectedDuration,
          mode: selectedMode,
          isFeatured: isFeaturedOnly,
          sortBy: selectedSort,
          page: 1,
          limit: 100, // Show all active services in this category without pagination
        });

        if (isMounted) {
          setServices(res.services || []);
          setTotalCount(res.total ?? (res.services ? res.services.length : 0));
          setTotalPages(1);
          setServicesLoading(false);
          setServicesError(null);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Error fetching category puja services:", err);
          setServicesError(
            "Unable to load Vedic Puja services in this category. Please try again.",
          );
          setServicesLoading(false);
        }
      }
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [
    categorySlug,
    categoryNotFound,
    debouncedSearch,
    resolvedPurposeSlug,
    selectedDuration,
    selectedMode,
    isFeaturedOnly,
    selectedSort,
    currentPage,
    reloadTrigger,
  ]);

  // 1. NOT FOUND STATE
  if (!categoryLoading && categoryNotFound) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-veda-background px-4 py-20 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary shadow-sm">
          <FolderX size={36} />
        </div>
        <h1 className="mt-6 font-serif text-[28px] font-bold text-veda-text sm:text-[34px]">
          Puja Category Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-[500px] text-[15px] leading-relaxed text-veda-muted">
          The category you&apos;re looking for is unavailable or no longer
          active.
        </p>
        <Link
          to="/yagya-puja/puja"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
        >
          <span>View All Puja</span>
          <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  // 2. CATEGORY FETCH ERROR STATE
  if (!categoryLoading && categoryError) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-veda-background px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-veda-error/10 text-veda-error shadow-sm">
          <RefreshCw size={28} />
        </div>
        <h1 className="mt-5 font-serif text-[26px] font-bold text-veda-text sm:text-[32px]">
          Unable to Load Category
        </h1>
        <p className="mx-auto mt-2.5 max-w-[460px] text-[14.5px] leading-relaxed text-veda-muted">
          {categoryError} Please check your connection and try again.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setReloadTrigger((prev) => prev + 1)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
          <Link
            to="/yagya-puja/puja"
            className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-6 py-3 text-[13px] font-bold text-veda-muted transition hover:border-veda-primary hover:text-veda-primary-hover"
          >
            <span>View All Puja</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-veda-background text-veda-text">
      <header className="group relative w-full overflow-hidden border-y border-veda-border bg-[#140c06]">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={categoryImageSrc}
            alt={
              category?.name
                ? `${category.name} sacred Vedic tradition`
                : "Sacred Vedic Puja category ritual"
            }
            className="h-full w-full object-cover object-center sm:object-[center_38%] transition-transform duration-1000 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
            loading="eager"
          />

          {/* Balanced Left-to-Right Overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[rgba(20,12,5,0.72)] via-[rgba(20,12,5,0.78)] to-[rgba(20,12,5,0.88)] sm:bg-gradient-to-r sm:from-[rgba(20,12,5,0.94)] sm:via-[rgba(20,12,5,0.78)] sm:via-55% sm:to-[rgba(20,12,5,0.25)]"
          />

          {/* Bottom Vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent"
          />

          {/* Subtle Ambient Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-veda-primary/10 blur-[100px]"
          />
        </div>

        {/* Compact Content Container */}
        <div className="relative z-10 mx-auto flex min-h-[390px] w-full max-w-[1400px] items-center px-5 py-10 sm:min-h-[410px] sm:px-8 sm:py-12 lg:min-h-[440px] lg:px-10 lg:py-14 xl:px-12">
          <div className="w-full max-w-[700px] text-left">
            {/* Category Heading */}
            <h1 className="font-serif text-[32px] font-bold leading-[1.15] tracking-tight text-veda-surface sm:text-[42px] lg:text-[50px] xl:text-[54px]">
              {categoryLoading ? (
                <span className="inline-block h-10 w-64 animate-pulse rounded bg-white/20 sm:h-12" />
              ) : (
                renderCategoryHeading(category?.name)
              )}
            </h1>

            {/* Category Description */}
            <p className="mt-4 max-w-[620px] text-[14px] leading-relaxed text-white/85 sm:text-[16px] lg:text-[17px]">
              {categoryLoading ? (
                <span className="inline-block h-5 w-full max-w-xl animate-pulse rounded bg-white/15" />
              ) : (
                category?.description
              )}
            </p>

            {/* Trust Indicators */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[12px] font-medium text-white/80 sm:mt-6 sm:text-[13px]">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
                <span>Sacred Vedic Tradition</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
                <span>Experienced Acharyas</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
                <span>Kashi &amp; Beyond</span>
              </div>
            </div>

            {/* Category CTA */}
            <div className="mt-6 sm:mt-7">
              <Link
                to={`/yagya-puja/puja/category/${categorySlug}#category-catalogue`}
                onClick={(e) => {
                  const el = document.getElementById("category-catalogue");

                  if (el) {
                    e.preventDefault();
                    el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
                className="group/cta inline-flex items-center gap-2.5 rounded-full border border-veda-secondary bg-veda-primary px-6 py-3 text-[13px] font-bold text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-veda-primary-hover hover:shadow-[0_6px_22px_rgba(252,163,18,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:px-7 sm:py-3.5 sm:text-[14px]"
              >
                <span>{dynamicCtaText}</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover/cta:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. CATEGORY CATALOGUE SECTION (TWO-COLUMN SIDEBAR + CONTENT) ── */}
      <section
        id="category-catalogue"
        className="scroll-mt-24 border-b border-veda-border bg-veda-background px-4 py-12 sm:scroll-mt-28 sm:px-6 sm:py-16 lg:px-8 xl:px-10"
      >
        <div className="mx-auto max-w-[1400px]">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[260px_minmax(0,1fr)] md:items-start lg:grid-cols-[276px_minmax(0,1fr)] lg:gap-8 xl:gap-10">
            {/* Left Filter Sidebar (Desktop Collapsible) */}
            <aside
              aria-label="Filter Pujas"
              className="hidden md:block md:sticky md:top-[142px] xl:top-[150px]"
            >
              <div className="overflow-hidden rounded-2xl border border-veda-border bg-veda-surface shadow-[0_6px_20px_rgba(43,36,29,0.05)]">
                {/* Collapsible Filter Header */}
                <div className="flex items-center justify-between gap-2 px-4 py-4 sm:px-5">
                  <details className="group min-w-0 flex-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-veda-surface-tint">
                          <SlidersHorizontal
                            size={15}
                            className="text-veda-primary"
                          />
                        </div>

                        <h3 className="font-serif text-[18px] font-semibold text-veda-text">
                          Filter Pujas
                        </h3>

                        {activeFilterCount > 0 && (
                          <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-veda-primary px-1.5 text-[10px] font-bold text-veda-text">
                            {activeFilterCount}
                          </span>
                        )}
                      </div>

                      <ChevronDown
                        size={18}
                        className="shrink-0 text-veda-muted transition-transform duration-300 group-open:rotate-180"
                      />
                    </summary>

                    {/* Expandable Filter Content */}
                    <div className="mt-4 border-t border-veda-border pt-4">
                      <PujaServiceFilters
                        selectedPurpose={selectedPurpose}
                        setSelectedPurpose={handlePurposeChange}
                        selectedDuration={selectedDuration}
                        setSelectedDuration={handleDurationChange}
                        selectedMode={selectedMode}
                        setSelectedMode={handleModeChange}
                        isFeaturedOnly={isFeaturedOnly}
                        setIsFeaturedOnly={handleFeaturedChange}
                        searchQuery={searchQuery}
                        setSearchQuery={handleSearchChange}
                        selectedSort={selectedSort}
                        setSelectedSort={handleSortChange}
                        purposes={purposes}
                        idPrefix="sidebar"
                      />
                    </div>
                  </details>

                  {/* Clear Filters */}
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[11px] font-semibold text-veda-primary transition-colors hover:text-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                    >
                      <RotateCcw size={11} />
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* Right Content Area */}
            <div className="min-w-0">
              {/* Category Header */}
              <div className="mb-8 text-center">
                <h2 className="font-serif text-[29px] font-semibold leading-tight tracking-tight text-veda-text sm:text-[36px] lg:text-[40px]">
                  Explore{" "}
                  <span className="text-veda-primary">{catalogueHeading}</span>
                </h2>

                <p className="mx-auto mt-3 max-w-[660px] text-[14px] leading-relaxed text-veda-muted sm:text-[15px]">
                  {category?.description ||
                    "Explore authentic Vedic Pujas arranged according to sacred traditions, devotional purposes, and Shastric practices in Kashi."}
                </p>

                {/* Mobile Filters Trigger */}
                <div className="mt-5 flex items-center justify-center gap-2 md:hidden">
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-4 py-2 text-[12px] font-semibold text-veda-primary transition hover:border-veda-primary"
                    >
                      <RotateCcw size={13} />
                      Clear All
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-veda-primary/50 bg-veda-surface px-5 py-2 text-[12px] font-bold text-veda-text shadow-sm transition hover:bg-veda-surface-tint"
                  >
                    <SlidersHorizontal
                      size={14}
                      className="text-veda-primary"
                    />
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-veda-primary px-1.5 text-[11px] font-bold text-veda-text">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Active Filter Chips */}
              {activeFilterCount > 0 && (
                <div
                  className="mb-7 flex flex-wrap items-center justify-center gap-2"
                  aria-label="Active filters"
                >
                  {searchQuery.trim() !== "" && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange("")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-veda-primary/60 bg-veda-surface-tint px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label={`Remove search filter ${searchQuery.trim()}`}
                    >
                      Search: &ldquo;{searchQuery.trim()}&rdquo;
                      <X size={12} className="text-veda-primary" />
                    </button>
                  )}

                  {selectedPurpose !== "All Purposes" && (
                    <button
                      type="button"
                      onClick={() => handlePurposeChange("All Purposes")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-veda-primary/60 bg-veda-surface-tint px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label={`Remove ${selectedPurposeDisplayName} filter`}
                    >
                      {selectedPurposeDisplayName}
                      <X size={12} className="text-veda-primary" />
                    </button>
                  )}

                  {selectedDuration !== "All Durations" && (
                    <button
                      type="button"
                      onClick={() => handleDurationChange("All Durations")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-veda-primary/60 bg-veda-surface-tint px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label={`Remove ${selectedDuration} filter`}
                    >
                      {selectedDuration}
                      <X size={12} className="text-veda-primary" />
                    </button>
                  )}

                  {selectedMode !== "All Modes" && (
                    <button
                      type="button"
                      onClick={() => handleModeChange("All Modes")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-veda-primary/60 bg-veda-surface-tint px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label="Remove participation mode filter"
                    >
                      {PUJA_MODES.find((m) => m.value === selectedMode)
                        ?.label || selectedMode}
                      <X size={12} className="text-veda-primary" />
                    </button>
                  )}

                  {isFeaturedOnly && (
                    <button
                      type="button"
                      onClick={() => handleFeaturedChange(false)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-veda-primary/60 bg-veda-surface-tint px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label="Remove Featured filter"
                    >
                      Featured Only
                      <X size={12} className="text-veda-primary" />
                    </button>
                  )}

                  {selectedSort !== "featured" && (
                    <button
                      type="button"
                      onClick={() => handleSortChange("featured")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-veda-primary/60 bg-veda-surface-tint px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label="Reset sort order"
                    >
                      Sort:{" "}
                      {PUJA_SORT_OPTIONS.find((o) => o.value === selectedSort)
                        ?.label || selectedSort}
                      <X size={12} className="text-veda-primary" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-bold text-veda-primary transition hover:text-veda-primary-hover"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Service Cards Grid / State Handling */}
              {servicesLoading ? (
                /* Loading Skeleton (6 cards) */
                <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div
                      key={n}
                      className="flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-xs animate-pulse"
                    >
                      <div
                        className="w-full bg-veda-border/60"
                        style={{ aspectRatio: "4/3" }}
                      />
                      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-20 rounded-full bg-veda-border/70" />
                            <div className="h-4 w-24 rounded-full bg-veda-border/50" />
                          </div>
                          <div className="h-6 w-3/4 rounded-md bg-veda-border/70" />
                          <div className="h-3.5 w-full rounded bg-veda-border/40" />
                          <div className="h-3.5 w-4/5 rounded bg-veda-border/40" />
                        </div>
                        <div className="flex items-end justify-between border-t border-veda-border/60 pt-4">
                          <div className="space-y-1">
                            <div className="h-3 w-16 rounded bg-veda-border/50" />
                            <div className="h-5 w-20 rounded bg-veda-border/70" />
                          </div>
                          <div className="h-8 w-24 rounded-full bg-veda-border/70" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : servicesError ? (
                /* Service Error State */
                <div className="rounded-[24px] border border-veda-error/30 bg-veda-surface px-6 py-12 text-center shadow-sm sm:px-10">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-error/10 text-veda-error">
                    <RefreshCw size={24} />
                  </div>
                  <h3 className="mt-4 font-serif text-[22px] font-bold text-veda-text">
                    Unable to load Pujas
                  </h3>
                  <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
                    Please try again or view all available Puja rituals.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setServicesError(null);
                        setReloadTrigger((prev) => prev + 1);
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                    >
                      <RefreshCw size={14} />
                      <span>Retry</span>
                    </button>
                    <Link
                      to="/yagya-puja/puja/all"
                      className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-6 py-3 text-[13px] font-bold text-veda-muted transition hover:border-veda-primary hover:text-veda-primary"
                    >
                      <span>View All Puja</span>
                    </Link>
                  </div>
                </div>
              ) : services.length > 0 ? (
                /* Service Cards Grid */
                <>
                  <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {services.map((service) => (
                      <PujaServiceCard
                        key={service.id || service.slug}
                        service={service}
                      />
                    ))}
                  </div>
                </>
              ) : (
                /* Category Empty State */
                <div className="rounded-[24px] border border-veda-border bg-veda-surface px-6 py-12 text-center shadow-sm sm:px-10">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary">
                    <Sparkles size={24} />
                  </div>
                  <h3 className="mt-4 font-serif text-[22px] font-bold text-veda-text">
                    {activeFilterCount > 0
                      ? "No Pujas Found"
                      : "No Puja services are currently available in this category."}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
                    {activeFilterCount > 0
                      ? "Try clearing your search or filters to see all rituals in this category."
                      : "We are currently curating more consecrated Pujas for this tradition. Explore all Puja categories in the meantime."}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="cursor-pointer rounded-full bg-veda-primary px-7 py-3 text-[13px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                      >
                        Clear Filters
                      </button>
                    )}
                    <Link
                      to="/yagya-puja/puja/all"
                      className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary bg-veda-surface px-6 py-3 text-[13px] font-bold text-veda-text transition hover:bg-veda-primary"
                    >
                      <span>Browse All Puja Categories</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Slide-Over Filter Drawer */}
        {mobileFiltersOpen && (
          <div
            className="fixed inset-0 z-50 flex md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filter Pujas"
          >
            {/* Backdrop */}
            <button
              type="button"
              aria-label="Close filters overlay"
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-[#1B1209]/55 backdrop-blur-[2px]"
            />

            {/* Slide-over Panel */}
            <div className="relative z-10 flex h-full w-full max-w-[320px] flex-col border-r border-veda-border bg-veda-surface shadow-2xl">
              <div className="flex items-center justify-between border-b border-veda-border px-5 py-4">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={16} className="text-veda-primary" />
                  <h3 className="font-serif text-[21px] font-semibold text-veda-text">
                    Filter Pujas
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint/60 text-veda-text hover:border-veda-primary"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4">
                <PujaServiceFilters
                  selectedPurpose={selectedPurpose}
                  setSelectedPurpose={handlePurposeChange}
                  selectedDuration={selectedDuration}
                  setSelectedDuration={handleDurationChange}
                  selectedMode={selectedMode}
                  setSelectedMode={handleModeChange}
                  isFeaturedOnly={isFeaturedOnly}
                  setIsFeaturedOnly={handleFeaturedChange}
                  searchQuery={searchQuery}
                  setSearchQuery={handleSearchChange}
                  selectedSort={selectedSort}
                  setSelectedSort={handleSortChange}
                  purposes={purposes}
                  idPrefix="drawer"
                />
              </div>

              <div className="flex items-center gap-3 border-t border-veda-border bg-veda-surface-tint/50 px-5 py-4">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  disabled={activeFilterCount === 0}
                  className="flex-1 cursor-pointer rounded-full border border-veda-border bg-veda-surface px-4 py-2.5 text-[13px] font-semibold text-veda-muted transition hover:border-veda-primary hover:text-veda-text disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 cursor-pointer rounded-full bg-veda-primary px-4 py-2.5 text-[13px] font-bold text-veda-text shadow-xs transition hover:bg-veda-primary-hover"
                >
                  Show Results ({servicesLoading ? "..." : totalCount})
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ── 3. RELEVANT REUSABLE SECTIONS ── */}
      <PujaSankalpaProcess />
      <PujaWorkflowSection surface="white" />
      <PujaFinalCta />
    </div>
  );
};

export default PujaCategoryListing;
