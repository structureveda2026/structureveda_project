import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import yagyaCatalogueService from "../../../services/yagyaCatalogueService";
import YagyaServiceCard from "../components/YagyaServiceCard";
import YagyaSamagriSection from "../components/YagyaSamagriSection";
import YagyaPanditTeamSection from "../components/YagyaPanditTeamSection";
import YagyaKashiSection from "../components/YagyaKashiSection";
import YagyaFinalCta from "../components/YagyaFinalCta";
import {
  Sparkles,
  RefreshCw,
  ArrowRight,
  FolderX,
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Check,
  ChevronDown,
} from "lucide-react";

import mrityunjayaImg from "../../../assets/images/puja-mrityunjaya.jpg";
import ganeshImg from "../../../assets/images/puja-ganesh.jpg";
import lakshmiImg from "../../../assets/images/puja-lakshmi.jpg";
import rudrabhishekImg from "../../../assets/images/puja-rudrabhishek.jpg";
import navagrahaImg from "../../../assets/images/puja-navagraha.jpg";
import yagyaFireRitualImg from "../../../assets/images/yagya/yagya-fire-ritual.webp.png";

// Canonical fallback images per category slug if category.image is not provided
const CATEGORY_SLUG_IMAGES = {
  "shiva-healing-yagya": mrityunjayaImg,
  "ganapati-siddhi-yagya": ganeshImg,
  "lakshmi-prosperity-yagya": lakshmiImg,
  "durga-shakti-yagya": rudrabhishekImg,
  "navagraha-planetary-yagya": navagrahaImg,
};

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

const parseCsvParam = (rawValue) => {
  if (!rawValue || rawValue === "All" || rawValue === "All Purposes" || rawValue === "All Durations") {
    return [];
  }
  return String(rawValue)
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item && item !== "All" && item !== "All Purposes" && item !== "All Durations");
};

const serviceMatchesPurposes = (service, selectedPurposes) => {
  if (!selectedPurposes || selectedPurposes.length === 0) return true;
  const serviceKey = String(service.purposeKey || service.purposeDetails?.slug || "")
    .trim()
    .toLowerCase();
  const serviceName = String(service.purposeCategory || service.purposeDetails?.name || "")
    .trim()
    .toLowerCase();

  return selectedPurposes.some((selected) => {
    const normalized = String(selected).trim().toLowerCase();
    return (serviceKey && serviceKey === normalized) || (serviceName && serviceName === normalized);
  });
};

const serviceMatchesDurations = (service, selectedDurations) => {
  if (!selectedDurations || selectedDurations.length === 0) return true;
  const available = Array.isArray(service.availableDurations)
    ? service.availableDurations.map((n) => Number(n))
    : [];
  return selectedDurations.some((dur) => available.includes(Number(dur)));
};

/**
 * YagyaCategoryListing Page
 * Customer-Facing Dedicated Category Detail Page for Vedic Yagya traditions.
 * Route: /yagya-puja/yagya/category/:categorySlug
 */
const YagyaCategoryListing = () => {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Category state
  const [category, setCategory] = useState(null);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryNotFound, setCategoryNotFound] = useState(false);
  const [categoryError, setCategoryError] = useState(null);

  // Services state
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Purpose options loaded from backend
  const [purposes, setPurposes] = useState([]);

  // Retry trigger for reload actions
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // URL search parameter states
  const currentSearch = searchParams.get("search") || "";
  const currentPurpose = searchParams.get("purpose") || "All";
  const currentDuration = searchParams.get("duration") || "All";
  const currentSort = searchParams.get("sortBy") || "featured";
  const currentPage = parseInt(searchParams.get("page"), 10) || 1;

  // Multi-select filter arrays parsed cleanly from URL query params
  const selectedPurposes = useMemo(
    () => parseCsvParam(currentPurpose),
    [currentPurpose]
  );

  const selectedDurations = useMemo(
    () =>
      parseCsvParam(currentDuration)
        .map((v) => parseInt(v, 10))
        .filter((n) => !isNaN(n) && n > 0),
    [currentDuration]
  );

  // Local search input for responsive typing
  const [searchInput, setSearchInput] = useState(currentSearch);

  // Mobile filter drawer open state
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

  // Helper to highlight "Yagya" with gold accent in title
  const renderCategoryHeading = (name) => {
    if (!name) return "Vedic Yagya Category";
    const parts = name.split(/(Yagya)/i);
    return parts.map((part, i) =>
      part.toLowerCase() === "yagya" ? (
        <span key={i} className="text-veda-secondary">{part}</span>
      ) : (
        part
      )
    );
  };

  // Dynamic context-specific CTA label (single arrow icon provided by ArrowRight)
  const dynamicCtaText = (() => {
    if (!category?.name) return "Explore Yagyas";
    const name = category.name.trim();
    if (/yagya$/i.test(name)) {
      return `Explore ${name}s`;
    }
    return `Explore ${name} Yagyas`;
  })();

  // Catalogue Section Heading
  const catalogueHeading = (() => {
    if (!category?.name) return "Explore Category Yagyas";
    const trimmed = category.name.trim();
    if (/yagya$/i.test(trimmed)) {
      return `${trimmed}s`;
    }
    return `${trimmed} Yagyas`;
  })();

  // Dynamic category image source with fallback
  const categoryImageSrc =
    category?.image ||
    (category?.slug ? CATEGORY_SLUG_IMAGES[category.slug] : null) ||
    yagyaFireRitualImg;

  // Load available Yagya purposes for filter dropdown
  useEffect(() => {
    let isMounted = true;
    yagyaCatalogueService
      .getYagyaPurposes()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setPurposes(data);
        }
      })
      .catch((err) => {
        console.error("Could not load Yagya purposes:", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch Category info from API
  useEffect(() => {
    let isMounted = true;
    yagyaCatalogueService
      .getYagyaCategoryBySlug(categorySlug)
      .then((catData) => {
        if (!isMounted) return;
        if (!catData || catData.isActive === false) {
          setCategoryNotFound(true);
          setCategory(null);
        } else {
          setCategory(catData);
          setCategoryNotFound(false);
          setCategoryError(null);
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

    return () => {
      isMounted = false;
    };
  }, [categorySlug, reloadTrigger]);

  // Dynamic SEO metadata
  useEffect(() => {
    if (category?.name) {
      document.title = `${category.name} | Vedic Yagya in Kashi | Veda Structure`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && category.description) {
        metaDesc.setAttribute("content", category.description);
      }
    } else if (categoryNotFound) {
      document.title = "Yagya Category Not Found • Veda Structure";
    } else {
      document.title = "Vedic Yagya Category • Veda Structure";
    }
  }, [category, categoryNotFound]);

  // Helper to synchronize query params safely
  const updateParams = useCallback(
    (newParams) => {
      setServicesLoading(true);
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

  // Active filter count (counts individual multi-select items + search + sort)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (currentSearch.trim() !== "") count += 1;
    count += selectedPurposes.length;
    count += selectedDurations.length;
    if (currentSort !== "featured") count += 1;
    return count;
  }, [currentSearch, selectedPurposes, selectedDurations, currentSort]);

  // Multi-select Purpose checkbox handler (OR logic within group)
  const handleTogglePurpose = useCallback(
    (purposeObj) => {
      const targetVal = purposeObj.slug || purposeObj.name;
      const targetSlugLower = String(targetVal || "").trim().toLowerCase();
      const targetNameLower = String(purposeObj.name || "").trim().toLowerCase();

      const alreadySelected = selectedPurposes.some((sel) => {
        const selLower = sel.toLowerCase();
        return selLower === targetSlugLower || (targetNameLower && selLower === targetNameLower);
      });

      const next = alreadySelected
        ? selectedPurposes.filter((sel) => {
          const selLower = sel.toLowerCase();
          return selLower !== targetSlugLower && selLower !== targetNameLower;
        })
        : [...selectedPurposes, targetVal];

      updateParams({
        purpose: next.length > 0 ? next.join(",") : "All",
        page: 1,
      });
    },
    [selectedPurposes, updateParams]
  );

  // Multi-select Duration checkbox handler (OR logic within group)
  const handleToggleDuration = useCallback(
    (durationValue) => {
      if (durationValue === "All") {
        if (selectedDurations.length === 0) return;
        updateParams({ duration: "All", page: 1 });
        return;
      }

      const numVal = Number(durationValue);
      const alreadySelected = selectedDurations.includes(numVal);
      const next = alreadySelected
        ? selectedDurations.filter((d) => d !== numVal)
        : [...selectedDurations, numVal];

      updateParams({
        duration: next.length > 0 ? next.join(",") : "All",
        page: 1,
      });
    },
    [selectedDurations, updateParams]
  );

  // Resolve display label for active purpose chip
  const getPurposeDisplayName = useCallback(
    (val) => {
      const normalized = String(val).trim().toLowerCase();
      const match = purposes.find(
        (p) =>
          (p.slug && p.slug.toLowerCase() === normalized) ||
          (p.name && p.name.toLowerCase() === normalized)
      );
      return match?.name || val;
    },
    [purposes]
  );

  // Remove single active chip helpers
  const handleRemovePurposeChip = useCallback(
    (val) => {
      const next = selectedPurposes.filter((item) => item !== val);
      updateParams({
        purpose: next.length > 0 ? next.join(",") : "All",
        page: 1,
      });
    },
    [selectedPurposes, updateParams]
  );

  const handleRemoveDurationChip = useCallback(
    (dur) => {
      const next = selectedDurations.filter((d) => d !== dur);
      updateParams({
        duration: next.length > 0 ? next.join(",") : "All",
        page: 1,
      });
    },
    [selectedDurations, updateParams]
  );

  // Reset filters handler
  const handleResetFilters = useCallback(() => {
    setSearchInput("");
    updateParams({
      search: "",
      purpose: "All",
      duration: "All",
      sortBy: "featured",
      page: 1,
    });
  }, [updateParams]);

  // Page change handler
  const handlePageChange = useCallback(
    (newPage) => {
      if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
      updateParams({ page: newPage });
      const el = document.getElementById("category-catalogue");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    },
    [currentPage, totalPages, updateParams]
  );

  // Search submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim(), page: 1 });
  };

  // Fetch Services belonging strictly to this category (supports multi-select OR within groups & AND across groups)
  useEffect(() => {
    if (categoryNotFound) return;

    let isMounted = true;
    const hasMultiPurpose = selectedPurposes.length > 1;
    const hasMultiDuration = selectedDurations.length > 1;
    const needsClientMultiFilter = hasMultiPurpose || hasMultiDuration;

    const filterObj = {
      category: categorySlug,
      page: needsClientMultiFilter ? 1 : currentPage,
      limit: needsClientMultiFilter ? 100 : PAGE_SIZE,
      sortBy: currentSort,
    };

    if (currentSearch.trim()) filterObj.search = currentSearch.trim();
    if (selectedPurposes.length === 1) {
      filterObj.purpose = selectedPurposes[0];
    }
    if (selectedDurations.length === 1) {
      filterObj.duration = selectedDurations[0];
    }

    yagyaCatalogueService
      .getYagyaServices(filterObj)
      .then((res) => {
        if (!isMounted) return;
        const fetched = res.services || [];

        if (!needsClientMultiFilter) {
          setServices(fetched);
          setTotalCount(res.total || 0);
          setTotalPages(res.totalPages || 1);
        } else {
          const filtered = fetched.filter(
            (service) =>
              serviceMatchesPurposes(service, selectedPurposes) &&
              serviceMatchesDurations(service, selectedDurations)
          );
          const filteredTotal = filtered.length;
          const computedTotalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
          const safePage = Math.min(currentPage, computedTotalPages);
          const startIdx = (safePage - 1) * PAGE_SIZE;

          setServices(filtered.slice(startIdx, startIdx + PAGE_SIZE));
          setTotalCount(filteredTotal);
          setTotalPages(computedTotalPages);
        }

        setServicesLoading(false);
        setServicesError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Error fetching category yagya services:", err);
        setServicesError("Unable to load Vedic Yagya services in this category. Please try again.");
        setServicesLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [
    categorySlug,
    categoryNotFound,
    currentSearch,
    selectedPurposes,
    selectedDurations,
    currentSort,
    currentPage,
    reloadTrigger,
  ]);


  // Compact accordion filter sections for desktop sidebar and mobile drawer
  const renderFilterSections = (idPrefix = "sidebar") => {
    const searchInputId = `${idPrefix}-category-search`;
    const sortSelectId = `${idPrefix}-category-sort`;

    const accordionClass =
      "group border-b border-veda-border/80 last:border-b-0";

    const summaryClass =
      "flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-left [&::-webkit-details-marker]:hidden";

    const checkboxClass = (isSelected) =>
      `group flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[12.5px] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus/40 cursor-pointer ${isSelected
        ? "border-veda-primary/60 bg-veda-surface-tint font-semibold text-veda-text"
        : "border-transparent bg-transparent font-medium text-veda-muted hover:border-veda-border hover:bg-veda-surface-tint hover:text-veda-text"
      }`;

    const checkboxIconClass = (isSelected) =>
      `flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${isSelected
        ? "border-veda-primary bg-veda-primary text-veda-text"
        : "border-veda-border bg-white"
      }`;

    return (
      <div>
        {/* Search: Always visible */}
        <div className="pb-4">
          <label
            htmlFor={searchInputId}
            className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-veda-warning"
          >
            Search Yagyas
          </label>

          <form onSubmit={handleSearchSubmit} className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-veda-muted"
            />

            <input
              id={searchInputId}
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onBlur={() => {
                if (searchInput !== currentSearch) {
                  updateParams({
                    search: searchInput.trim(),
                    page: 1,
                  });
                }
              }}
              placeholder="Search deity or mantra..."
              aria-label="Search Yagya services"
              className="h-10 w-full rounded-xl border border-veda-border bg-white pl-9 pr-9 text-[12.5px] text-veda-text outline-none transition placeholder:text-veda-muted/65 hover:border-veda-primary/60 focus:border-veda-primary focus:ring-2 focus:ring-veda-focus/20"
            />

            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  updateParams({ search: "", page: 1 });
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-veda-muted transition hover:bg-veda-surface-tint hover:text-veda-text"
              >
                <X size={13} />
              </button>
            )}
          </form>
        </div>

        {/* Purpose & Intention Accordion */}
        {purposes.length > 0 && (
          <details className={accordionClass}>
            <summary className={summaryClass}>
              <span className="flex min-w-0 items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-veda-text">
                  Purpose &amp; Intention
                </span>

                {selectedPurposes.length > 0 && (
                  <span className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-veda-primary/15 px-1.5 text-[10px] font-bold text-veda-warning">
                    {selectedPurposes.length}
                  </span>
                )}
              </span>

              <ChevronDown
                size={16}
                className="shrink-0 text-veda-muted transition-transform duration-200 group-open:rotate-180"
              />
            </summary>

            <div
              className="space-y-1 pb-4"
              role="group"
              aria-label="Purpose and intention filters"
            >
              {purposes.map((p) => {
                const targetSlugLower = String(p.slug || p.name || "")
                  .trim()
                  .toLowerCase();

                const targetNameLower = String(p.name || "")
                  .trim()
                  .toLowerCase();

                const isSelected = selectedPurposes.some((sel) => {
                  const selLower = sel.toLowerCase();

                  return (
                    selLower === targetSlugLower ||
                    (targetNameLower && selLower === targetNameLower)
                  );
                });

                return (
                  <button
                    key={p.slug || p.id || p.name}
                    type="button"
                    role="checkbox"
                    aria-checked={isSelected}
                    onClick={() => handleTogglePurpose(p)}
                    className={checkboxClass(isSelected)}
                  >
                    <span className={checkboxIconClass(isSelected)}>
                      {isSelected && <Check size={11} strokeWidth={3} />}
                    </span>

                    <span className="min-w-0 flex-1 leading-snug">
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </details>
        )}

        {/* Duration Accordion */}
        <details className={accordionClass}>
          <summary className={summaryClass}>
            <span className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-veda-text">
                Duration
              </span>

              {selectedDurations.length > 0 && (
                <span className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-veda-primary/15 px-1.5 text-[10px] font-bold text-veda-warning">
                  {selectedDurations.length}
                </span>
              )}
            </span>

            <ChevronDown
              size={16}
              className="shrink-0 text-veda-muted transition-transform duration-200 group-open:rotate-180"
            />
          </summary>

          <div
            className="space-y-1 pb-4"
            role="group"
            aria-label="Duration filters"
          >
            {DURATION_FILTER_OPTIONS.map((opt) => {
              const isAll = opt.value === "All";

              const isSelected = isAll
                ? selectedDurations.length === 0
                : selectedDurations.includes(Number(opt.value));

              return (
                <button
                  key={opt.label}
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  onClick={() => handleToggleDuration(opt.value)}
                  className={checkboxClass(isSelected)}
                >
                  <span className={checkboxIconClass(isSelected)}>
                    {isSelected && <Check size={11} strokeWidth={3} />}
                  </span>

                  <span className="flex-1">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </details>

        {/* Sort By Accordion */}
        <details className={accordionClass}>
          <summary className={summaryClass}>
            <span className="flex min-w-0 items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-veda-text">
                Sort By
              </span>

              {currentSort !== "featured" && (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-veda-primary" />
              )}
            </span>

            <ChevronDown
              size={16}
              className="shrink-0 text-veda-muted transition-transform duration-200 group-open:rotate-180"
            />
          </summary>

          <div className="pb-4">
            <label htmlFor={sortSelectId} className="sr-only">
              Sort Yagya services
            </label>

            <select
              id={sortSelectId}
              value={currentSort}
              onChange={(e) =>
                updateParams({
                  sortBy: e.target.value,
                  page: 1,
                })
              }
              aria-label="Sort Yagya services"
              className="h-10 w-full cursor-pointer rounded-xl border border-veda-border bg-white px-3 text-[12.5px] font-medium text-veda-text outline-none transition hover:border-veda-primary/60 focus:border-veda-primary focus:ring-2 focus:ring-veda-focus/20"
            >
              {SORT_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </details>
      </div>
    );
  };


  // 1. NOT FOUND / INACTIVE CATEGORY STATE
  if (!categoryLoading && categoryNotFound) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-veda-background px-4 py-20 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary-hover shadow-sm">
          <FolderX size={36} />
        </div>
        <h1 className="mt-6 font-serif text-[28px] font-bold text-veda-text sm:text-[34px]">
          Yagya Category Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-[500px] text-[15px] leading-relaxed text-veda-muted">
          The category you&apos;re looking for is unavailable or no longer active.
        </p>
        <Link
          to="/yagya-puja/yagya"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover"
        >
          <span>Back to All Yagyas</span>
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
            onClick={() => {
              setCategoryLoading(true);
              setReloadTrigger((prev) => prev + 1);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover"
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
          <Link
            to="/yagya-puja/yagya"
            className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-6 py-3 text-[13px] font-bold text-veda-muted transition hover:border-veda-primary hover:text-veda-primary-hover"
          >
            <span>Back to All Yagyas</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-veda-background text-veda-text">
      {/* ── 1. IMMERSIVE EDITORIAL CATEGORY HERO ── */}

      <header className="group relative isolate w-full overflow-hidden border-y border-veda-border bg-[#140c06]">

        {/* Background Image */}
        <div className="absolute inset-0 -z-20">
          <img
            src={categoryImageSrc}
            alt={
              category?.name
                ? `${category.name} sacred Vedic Yagya ritual`
                : "Sacred Vedic Yagya ritual"
            }
            className="h-full w-full object-cover object-center transition-transform duration-[1800ms] ease-out group-hover:scale-[1.025] motion-reduce:transform-none"
            loading="eager"
          />
        </div>

        {/* Cinematic Gradient Overlays */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#120a04]/95 via-[#180e06]/80 via-55% to-[#180e06]/35"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#140b05]/75 via-transparent to-[#140b05]/30"
        />

        {/* Ambient Golden Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-1/2 -z-10 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-veda-primary/15 blur-[130px]"
        />

        {/* Content */}
        <div className="mx-auto flex min-h-[440px] w-full max-w-[1400px] items-center px-5 py-16 sm:min-h-[500px] sm:px-8 sm:py-20 lg:min-h-[540px] lg:px-14 lg:py-24">

          <div className="w-full max-w-[680px]">
            {/* Heading */}
            <h1 className="font-serif text-[36px] font-semibold leading-[1.12] tracking-tight text-[#FFF8E9] sm:text-[48px] sm:leading-[1.12] lg:text-[60px] xl:text-[66px]">
              {categoryLoading ? (
                <span className="inline-block h-16 w-full max-w-[480px] animate-pulse rounded-lg bg-white/15" />
              ) : (
                renderCategoryHeading(category?.name)
              )}
            </h1>

            {/* Decorative Divider */}
            <div className="my-6 flex items-center gap-3">
              <span className="h-[2px] w-14 rounded-full bg-veda-primary" />
              <span className="h-2 w-2 rotate-45 border border-[#E8AD48] bg-[#E8AD48]/30" />
              <span className="h-px w-10 bg-[#E8AD48]/40" />
            </div>

            {/* Description */}
            <p className="max-w-[590px] text-[14.5px] leading-[1.85] text-[#F5EBDD]/90 sm:text-[16px] sm:leading-[1.9] lg:text-[17px]">
              {categoryLoading ? (
                <span className="inline-block h-5 w-full max-w-xl animate-pulse rounded bg-white/15" />
              ) : (
                category?.description
              )}
            </p>

            {/* Trust Indicators */}
            <div className="mt-7 flex flex-wrap gap-3">
              {[
                "Sacred Vedic Tradition",
                "Experienced Acharyas",
                "Kashi & Beyond",
              ].map((item) => (
                <div
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-2 backdrop-blur-sm"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-veda-primary" />
                  <span className="text-[11px] font-medium text-[#F8E8CC]/90 sm:text-[12px]">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="mt-9">
              <a
                href="#category-catalogue"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("category-catalogue")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="group/cta inline-flex items-center justify-center gap-3 rounded-full border border-[#F8D58D]/70 bg-gradient-to-r from-[#F7C66D] to-[#EAA83F] px-7 py-3.5 text-[13px] font-bold text-[#281606] shadow-[0_8px_26px_rgba(232,173,72,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(232,173,72,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8D58D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#140c06] sm:px-8 sm:py-4 sm:text-[14px]"
              >
                <span>{dynamicCtaText}</span>
                <ArrowRight
                  size={17}
                  className="transition-transform duration-300 group-hover/cta:translate-x-1"
                />
              </a>
            </div>

          </div>
        </div>

        {/* Bottom Gold Accent */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-[#D9A64E]/70 to-transparent"
        />

      </header>

      {/* ── 2. CATEGORY SERVICE CATALOGUE SECTION (TWO-COLUMN LAYOUT, PAGE_SIZE = 6) ── */}
      <section
        id="category-catalogue"
        className="scroll-mt-24 border-b border-veda-border bg-veda-background px-4 py-12 sm:scroll-mt-28 sm:px-6 sm:py-16 lg:px-8 xl:px-10"
      >
        <div className="mx-auto max-w-[1400px]">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[260px_minmax(0,1fr)] md:items-start lg:grid-cols-[276px_minmax(0,1fr)] lg:gap-8 xl:gap-10">
            <aside
              aria-label="Filter Yagyas"
              className="hidden md:block md:sticky md:top-[142px] xl:top-[150px]"
            >
              <div className="overflow-hidden rounded-2xl border border-veda-border bg-white p-4 shadow-[0_6px_20px_rgba(43,36,29,0.05)] sm:p-5">
                <div className="mb-2 flex items-center justify-between gap-2 border-b border-veda-border pb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-veda-surface-tint">
                      <SlidersHorizontal size={15} className="text-veda-primary-hover" />
                    </div>

                    <h3 className="font-serif text-[19px] font-semibold text-veda-text">
                      Filter Yagyas
                    </h3>

                    {activeFilterCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-veda-primary px-1.5 text-[10px] font-bold text-veda-text">
                        {activeFilterCount}
                      </span>
                    )}
                  </div>

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-veda-warning transition hover:text-veda-primary-hover"
                    >
                      <RotateCcw size={11} />
                      Clear
                    </button>
                  )}
                </div>

                {renderFilterSections("sidebar")}
              </div>
            </aside>

            {/* Right Content Area */}
            <div className="min-w-0">

              {/* Category Header */}
              <div className="mb-8 text-center">
                <h2 className="font-serif text-[29px] font-semibold leading-tight tracking-tight text-veda-text sm:text-[36px] lg:text-[40px]">
                  Explore{" "}
                  <span className="text-veda-primary-hover">
                    {catalogueHeading}
                  </span>
                </h2>

                <p className="mx-auto mt-3 max-w-[620px] text-[14px] leading-relaxed text-veda-muted sm:text-[15px]">
                  Explore authentic multi-day Vedic Yagyas arranged according to
                  sacred traditions, devotional purposes and traditional Vedic
                  practices in Kashi.
                </p>


                {/* Mobile Filters Trigger */}
                <div className="mt-5 flex items-center justify-center gap-2 md:hidden">
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-white px-4 py-2 text-[12px] font-semibold text-veda-warning transition hover:border-veda-primary"
                    >
                      <RotateCcw size={13} />
                      Clear All
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-veda-primary/50 bg-white px-5 py-2 text-[12px] font-bold text-veda-text shadow-sm transition hover:bg-veda-surface-tint"
                  >
                    <SlidersHorizontal size={14} className="text-veda-primary-hover" />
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
                  {currentSearch.trim() !== "" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput("");
                        updateParams({ search: "", page: 1 });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B85C] bg-[#FFF8EB] px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label={`Remove search filter ${currentSearch.trim()}`}
                    >
                      Search: &ldquo;{currentSearch.trim()}&rdquo;
                      <X size={12} className="text-veda-warning" />
                    </button>
                  )}

                  {selectedPurposes.map((purposeVal) => {
                    const label = getPurposeDisplayName(purposeVal);
                    return (
                      <button
                        key={`chip-purpose-${purposeVal}`}
                        type="button"
                        onClick={() => handleRemovePurposeChip(purposeVal)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B85C] bg-[#FFF8EB] px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                        aria-label={`Remove ${label} filter`}
                      >
                        {label}
                        <X size={12} className="text-veda-warning" />
                      </button>
                    );
                  })}

                  {selectedDurations.map((dur) => (
                    <button
                      key={`chip-duration-${dur}`}
                      type="button"
                      onClick={() => handleRemoveDurationChip(dur)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B85C] bg-[#FFF8EB] px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label={`Remove ${dur} Days filter`}
                    >
                      {dur} Days
                      <X size={12} className="text-veda-warning" />
                    </button>
                  ))}

                  {currentSort !== "featured" && (
                    <button
                      type="button"
                      onClick={() => updateParams({ sortBy: "featured", page: 1 })}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B85C] bg-[#FFF8EB] px-3 py-1.5 text-[12px] font-semibold text-veda-text transition hover:border-veda-primary"
                      aria-label="Reset sort order"
                    >
                      Sort:{" "}
                      {SORT_FILTER_OPTIONS.find((o) => o.value === currentSort)?.label ||
                        currentSort}
                      <X size={12} className="text-veda-warning" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="rounded-full px-3 py-1.5 text-[12px] font-bold text-veda-warning transition hover:text-veda-primary-hover"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Catalogue Body States */}
              {servicesLoading ? (
                <div className="grid grid-cols-1 justify-items-start gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div
                      key={n}
                      className="w-full max-w-[340px] animate-pulse overflow-hidden rounded-[24px] border border-veda-border bg-white"
                    >
                      <div className="h-[220px] w-full bg-veda-surface-tint" />
                      <div className="space-y-4 p-6">
                        <div className="h-4 w-1/3 rounded bg-veda-border/60" />
                        <div className="h-6 w-3/4 rounded bg-veda-border/80" />
                        <div className="h-4 w-full rounded bg-veda-surface-tint" />
                        <div className="h-4 w-4/5 rounded bg-veda-surface-tint" />
                        <div className="flex items-center justify-between border-t border-veda-border/60 pt-4">
                          <div className="h-6 w-20 rounded bg-veda-border/60" />
                          <div className="h-9 w-28 rounded-full bg-veda-border/70" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : servicesError ? (
                <div className="rounded-[24px] border border-veda-error/30 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-error/10 text-veda-error">
                    <RefreshCw size={24} />
                  </div>

                  <h3 className="mt-4 font-serif text-[23px] font-bold text-veda-text">
                    Unable to Load Yagyas
                  </h3>

                  <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
                    {servicesError}
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setServicesLoading(true);
                        setReloadTrigger((prev) => prev + 1);
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13px] font-bold text-veda-text shadow-sm transition hover:bg-veda-primary-hover"
                    >
                      <RefreshCw size={14} />
                      Retry
                    </button>

                    <Link
                      to="/yagya-puja/yagya"
                      className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-white px-6 py-3 text-[13px] font-bold text-veda-muted transition hover:border-veda-primary hover:text-veda-primary-hover"
                    >
                      Explore All Yagyas
                    </Link>
                  </div>
                </div>
              ) : services.length > 0 ? (
                <>
                  {/* Left-Aligned Service Cards */}
                  <div className="grid grid-cols-1 justify-items-start gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {services.map((service) => (
                      <div
                        key={service.id || service.slug}
                        className="w-full max-w-[340px]"
                      >
                        <YagyaServiceCard service={service} />
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-12 flex items-center justify-center gap-2 border-t border-veda-border pt-8">
                      <button
                        type="button"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-veda-border bg-white text-veda-muted transition hover:border-veda-primary hover:text-veda-text disabled:pointer-events-none disabled:opacity-30"
                        aria-label="Previous Page"
                      >
                        <ChevronLeft size={16} />
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
                        const isCurrent = pg === currentPage;
                        return (
                          <button
                            key={pg}
                            type="button"
                            onClick={() => handlePageChange(pg)}
                            aria-current={isCurrent ? "page" : undefined}
                            className={`h-10 w-10 rounded-full text-[13px] font-semibold transition ${isCurrent
                              ? "bg-veda-primary text-veda-text shadow-sm"
                              : "border border-veda-border bg-white text-veda-muted hover:border-veda-primary hover:text-veda-text"
                              }`}
                          >
                            {pg}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-veda-border bg-white text-veda-muted transition hover:border-veda-primary hover:text-veda-text disabled:pointer-events-none disabled:opacity-30"
                        aria-label="Next Page"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}

                  {/* Bottom Navigation */}
                  {/* <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-veda-border pt-8 sm:flex-row">
                    <Link
                      to="/yagya-puja/yagya"
                      className="group inline-flex items-center gap-2 rounded-full border border-veda-primary bg-white px-6 py-3 text-[13px] font-bold text-veda-warning shadow-sm transition-all duration-300 hover:bg-veda-primary hover:text-veda-text hover:shadow-md"
                    >
                      Explore All Yagya Traditions
                      <ArrowRight
                        size={14}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </Link>

                    <Link
                      to="/yagya-puja"
                      className="text-[13px] font-semibold text-veda-muted transition-colors hover:text-veda-primary-hover"
                    >
                      Return to Yagya &amp; Puja Overview
                    </Link>
                  </div> */}
                </>
              ) : (
                /* Empty State */
                <div className="rounded-[24px] border border-veda-border bg-white px-6 py-12 text-center shadow-sm sm:px-10">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary-hover">
                    <Sparkles size={24} />
                  </div>

                  <h3 className="mt-4 font-serif text-[23px] font-bold text-veda-text">
                    {activeFilterCount > 0
                      ? "No Yagyas Found"
                      : "No Yagyas Currently Available"}
                  </h3>

                  <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
                    {activeFilterCount > 0
                      ? "Try adjusting your search or filter options to discover available Yagyas."
                      : "We are currently curating more consecrated multi-day Yagyas for this tradition. Explore all Vedic Yagyas in the meantime."}
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="rounded-full bg-veda-primary px-7 py-3 text-[13px] font-bold text-veda-text shadow-sm transition hover:bg-veda-primary-hover"
                      >
                        Clear Filters
                      </button>
                    )}

                    <Link
                      to="/yagya-puja/yagya"
                      className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary bg-white px-6 py-3 text-[13px] font-bold text-veda-warning transition hover:bg-veda-primary hover:text-veda-text"
                    >
                      Explore All Yagyas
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
            aria-label="Filter Yagyas"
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
                  <SlidersHorizontal size={16} className="text-veda-primary-hover" />
                  <h3 className="font-serif text-[21px] font-semibold text-veda-text">
                    Filter Yagyas
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint/60 text-veda-text hover:border-veda-primary cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4">
                {renderFilterSections("drawer")}
              </div>

              <div className="flex items-center gap-3 border-t border-veda-border bg-veda-surface-tint/50 px-5 py-4">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  disabled={activeFilterCount === 0}
                  className="flex-1 rounded-full border border-veda-border bg-veda-surface px-4 py-2.5 text-[13px] font-semibold text-veda-muted transition hover:border-veda-primary hover:text-veda-text disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 rounded-full bg-veda-primary px-4 py-2.5 text-[13px] font-bold text-veda-text shadow-xs transition hover:bg-veda-primary-hover cursor-pointer"
                >
                  Show Results ({servicesLoading ? "..." : totalCount})
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ── 3. SACRED REUSABLE VEDIC SECTIONS ── */}
      <YagyaSamagriSection />
      <YagyaPanditTeamSection />
      <YagyaKashiSection />
      <YagyaFinalCta
        onExploreClick={() => {
          const el = document.getElementById("category-catalogue");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
      />
    </div>
  );
};

export default YagyaCategoryListing;
