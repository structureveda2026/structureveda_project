import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import pathCatalogueService, {
  getPathFallbackImage,
  mapApiPathServiceToUi,
  PATH_SERVICE_CATEGORY_MAPPINGS,
} from "../services/pathCatalogueService";
import {
  PATH_CATALOGUE_LIST,
  PATH_CATEGORIES_DATA,
} from "../data/pathCatalogueData";
import PathServiceCard from "../components/PathServiceCard";
import PathFaqSection from "../components/PathFaqSection";
import PathFinalCta from "../components/PathFinalCta";
import { PageFade } from "../components/motion/PathMotion";
import {
  RefreshCw,
  ChevronRight,
  Search,
  X,
  FolderX,
  ArrowLeft,
  ArrowRight,
  SlidersHorizontal,
  MapPin,
  Globe,
  ChevronDown,
  ArrowDown,
} from "lucide-react";

import remoteImage from "../../../assets/images/path/participate-online.webp";
import ghat from "../../../assets/images/path/why-kashi-ghat.webp";
const FORMAT_OPTIONS = [
  { label: "All Formats", value: "All" },
  { label: "Single Session", value: "single_session" },
  { label: "Same-Day", value: "same_day" },
  { label: "Multi-Day", value: "multi_day" },
  { label: "Custom Request", value: "custom_request" },
];

const MODE_OPTIONS = [
  { label: "All Modes", value: "All" },
  { label: "Kashi", value: "kashi" },
  { label: "Remote", value: "remote" },
];

const SORT_OPTIONS = [
  { label: "Featured First", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
];

const CATEGORY_FAQS = [
  {
    q: "How is this Path performed in Kashi?",
    a: "Trained Vedic scholars in Kashi begin with your formal Sankalpa (name, Gotra, and intention) and recite the complete scripture according to traditional Swara and meter.",
  },
  {
    q: "Can I participate remotely from outside Kashi?",
    a: "Yes. Your Sankalpa is consecrated on your behalf in Kashi, and you do not need to travel to participate.",
  },
  {
    q: "What is included in the Dakshina?",
    a: "Essential recitation Samagri including the sacred Granth, ghee lamp, sandalwood, akshat, flowers, and Aarti are included.",
  },
  {
    q: "Can family members be included in the Sankalpa?",
    a: "Yes. Names and Gotras of family members can be added during booking when supported by the selected Path.",
  },
];

function filterStaticByCategory(catSlug, params) {
  const normalizedSlug = String(catSlug || "")
    .trim()
    .toLowerCase();
  return PATH_CATALOGUE_LIST.filter((item) => {
    if (item.active === false) return false;
    const itemCat =
      item.categorySlug ||
      item.category?.slug ||
      PATH_SERVICE_CATEGORY_MAPPINGS[item.slug];
    if (itemCat !== normalizedSlug) return false;

    if (params.purpose && params.purpose !== "All") {
      const matchesCat = item.purposeCategory === params.purpose;
      const matchesList = (item.purposeCategories || []).includes(
        params.purpose,
      );
      if (!matchesCat && !matchesList) return false;
    }
    if (params.format && params.format !== "All") {
      if (!(item.availableFormats || []).includes(params.format)) return false;
    }
    if (params.mode === "kashi" && !item.kashiAvailable) return false;
    if (params.mode === "remote" && !item.remoteAvailable) return false;
    if (params.search && params.search.trim()) {
      const q = params.search.toLowerCase().trim();
      const hit =
        (item.name || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        (item.scripture || "").toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  })
    .sort((a, b) => {
      if (params.sortBy === "price-asc")
        return (a.startingPrice || 0) - (b.startingPrice || 0);
      if (params.sortBy === "price-desc")
        return (b.startingPrice || 0) - (a.startingPrice || 0);
      if (params.sortBy === "name-asc")
        return (a.name || "").localeCompare(b.name || "");
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    })
    .map(mapApiPathServiceToUi);
}

const PathCategoryListing = () => {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState(null);
  const [loadedSlug, setLoadedSlug] = useState(null);
  const categoryLoading = loadedSlug !== categorySlug;
  const [categoryNotFound, setCategoryNotFound] = useState(false);

  const [services, setServices] = useState([]);
  const [loadedQuery, setLoadedQuery] = useState(null);
  const [purposes, setPurposes] = useState([]);

  const currentSearch = searchParams.get("search") || "";
  const currentPurpose = searchParams.get("purpose") || "All";
  const currentFormat = searchParams.get("format") || "All";
  const currentMode = searchParams.get("mode") || "All";
  const currentSort = searchParams.get("sortBy") || "featured";

  const queryKey = JSON.stringify([
    categorySlug,
    currentSearch,
    currentPurpose,
    currentFormat,
    currentMode,
    currentSort,
  ]);
  const servicesLoading = loadedQuery !== queryKey;
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [categorySlug]);

  useEffect(() => {
    let isMounted = true;
    pathCatalogueService
      .getPathPurposes()
      .then((data) => {
        if (isMounted && Array.isArray(data)) setPurposes(data);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    pathCatalogueService
      .getPathCategoryBySlug(categorySlug)
      .then((catData) => {
        if (!isMounted) return;
        const staticCat = PATH_CATEGORIES_DATA.find(
          (c) => c.slug === String(categorySlug || "").toLowerCase(),
        );
        const resolved =
          catData && catData.isActive !== false ? catData : staticCat;
        if (!resolved) {
          setCategoryNotFound(true);
          setCategory(null);
        } else {
          setCategory(resolved);
          setCategoryNotFound(false);
        }
        setLoadedSlug(categorySlug);
      })
      .catch(() => {
        if (!isMounted) return;
        const staticCat = PATH_CATEGORIES_DATA.find(
          (c) => c.slug === String(categorySlug || "").toLowerCase(),
        );
        if (staticCat) {
          setCategory(staticCat);
          setCategoryNotFound(false);
        } else {
          setCategoryNotFound(true);
        }
        setLoadedSlug(categorySlug);
      });

    return () => {
      isMounted = false;
    };
  }, [categorySlug]);

  useEffect(() => {
    if (category?.name) {
      document.title = `${category.name} | Path & Recitations | Veda Structure`;
    } else if (categoryNotFound) {
      document.title = "Category Not Found | Veda Structure";
    }
  }, [category, categoryNotFound]);

  const updateParams = useCallback(
    (newParams) => {
      const merged = new URLSearchParams(searchParams);
      Object.entries(newParams).forEach(([k, v]) => {
        if (
          v === null ||
          v === undefined ||
          v === "" ||
          v === "All" ||
          (k === "sortBy" && v === "featured")
        ) {
          merged.delete(k);
        } else {
          merged.set(k, String(v));
        }
      });
      setSearchParams(merged, { replace: true, preventScrollReset: true });
    },
    [searchParams, setSearchParams],
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (currentSearch.trim() !== "") count++;
    if (currentPurpose !== "All") count++;
    if (currentFormat !== "All") count++;
    if (currentMode !== "All") count++;
    if (currentSort !== "featured") count++;
    return count;
  }, [currentSearch, currentPurpose, currentFormat, currentMode, currentSort]);

  const handleResetFilters = useCallback(() => {
    updateParams({
      search: "",
      purpose: "All",
      format: "All",
      mode: "All",
      sortBy: "featured",
    });
  }, [updateParams]);

  useEffect(() => {
    let isMounted = true;
    if (!categorySlug) return;

    const filterParams = {
      category: categorySlug,
      search: currentSearch.trim() || undefined,
      purpose: currentPurpose !== "All" ? currentPurpose : undefined,
      format: currentFormat !== "All" ? currentFormat : undefined,
      mode: currentMode !== "All" ? currentMode : undefined,
      sortBy: currentSort,
      limit: 50,
    };

    pathCatalogueService
      .getPathServices(filterParams)
      .then((res) => {
        if (!isMounted) return;
        const apiServices =
          res && res.success && Array.isArray(res.services) ? res.services : [];
        if (
          apiServices.length > 0 ||
          currentSearch ||
          currentFormat !== "All" ||
          currentMode !== "All" ||
          currentPurpose !== "All"
        ) {
          setServices(apiServices);
        } else {
          // Deterministic category fallback when backend categoryId mapping is empty
          const fallbackList = filterStaticByCategory(categorySlug, {
            search: currentSearch,
            purpose: currentPurpose,
            format: currentFormat,
            mode: currentMode,
            sortBy: currentSort,
          });
          setServices(fallbackList);
        }
        setLoadedQuery(queryKey);
      })
      .catch(() => {
        if (!isMounted) return;
        const fallbackList = filterStaticByCategory(categorySlug, {
          search: currentSearch,
          purpose: currentPurpose,
          format: currentFormat,
          mode: currentMode,
          sortBy: currentSort,
        });
        setServices(fallbackList);
        setLoadedQuery(queryKey);
      });

    return () => {
      isMounted = false;
    };
  }, [
    categorySlug,
    currentSearch,
    currentPurpose,
    currentFormat,
    currentMode,
    currentSort,
    queryKey,
  ]);

  if (categoryLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white">
        <RefreshCw size={28} className="animate-spin text-[#B45309]" />
      </div>
    );
  }

  if (categoryNotFound || !category) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white px-5 py-16 text-center">
        <div className="max-w-[460px] rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB] p-8 shadow-sm">
          <FolderX size={32} className="mx-auto text-[#B45309]" />
          <h1 className="mt-4 font-serif text-[34px] font-semibold text-[#2B241D]">
            Category Not Found
          </h1>
          <p className="mt-2 text-[16px] text-[#685C4F]">
            The requested Path category could not be located.
          </p>
          <Link
            to="/yagya-puja/path/all"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FCA312] px-6 py-3 text-[14px] font-semibold text-[#2B241D] hover:bg-[#E9950B]"
          >
            <ArrowLeft size={15} />
            <span>View All Categories</span>
          </Link>
        </div>
      </div>
    );
  }

  const fallbackSlug = Object.keys(PATH_SERVICE_CATEGORY_MAPPINGS).find(
    (slug) => PATH_SERVICE_CATEGORY_MAPPINGS[slug] === category.slug,
  );
  const fallbackImage = fallbackSlug
    ? getPathFallbackImage(fallbackSlug)
    : ghat;
  const groups = [
    {
      title: "Purpose",
      key: "purpose",
      value: currentPurpose,
      options: [
        { value: "All", label: "All Purposes" },
        ...purposes.map((p) => ({
          value: String(p.slug || p.id),
          label: p.title || p.name,
        })),
      ],
    },
    {
      title: "Recitation format",
      key: "format",
      value: currentFormat,
      options: FORMAT_OPTIONS,
    },
    {
      title: "Participation",
      key: "mode",
      value: currentMode,
      options: MODE_OPTIONS,
    },
    {
      title: "Sort by",
      key: "sortBy",
      value: currentSort,
      options: SORT_OPTIONS,
    },
  ];
  const scrollToResults = () =>
    document
      .getElementById("category-recitations")
      ?.scrollIntoView({ behavior: shouldReduce ? "instant" : "smooth" });
  const filters = (
    <div className="grid min-w-0 items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1.35fr_repeat(4,minmax(0,1fr))]">
      <label className="block min-w-0 sm:col-span-2 lg:col-span-1">
        <span className="mb-1.5 block text-sm font-semibold">Search Paths</span>
        <span className="relative block">
          <Search
            size={16}
            aria-hidden="true"
            className="absolute left-3 top-3.5 text-veda-muted"
          />
          <input
            type="search"
            className="min-h-11 w-full rounded-xl border border-veda-border bg-white pl-9 pr-2 text-base outline-none focus:ring-2 focus:ring-veda-focus lg:text-sm"
            placeholder="Search recitations"
            value={currentSearch}
            onChange={(e) => updateParams({ search: e.target.value })}
          />
        </span>
      </label>
      {groups.map((group) => (
        <label key={group.key} className="block min-w-0">
          <span className="mb-1.5 block text-sm font-semibold">
            {group.title}
          </span>
          <span className="relative block">
            <select
              className="min-h-11 w-full min-w-0 cursor-pointer appearance-none truncate rounded-xl border border-veda-border bg-white pl-3 pr-9 text-base lg:text-sm text-veda-muted focus:ring-2 focus:ring-veda-focus"
              value={group.value}
              onChange={(e) => updateParams({ [group.key]: e.target.value })}
            >
              {group.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              size={16}
              className="pointer-events-none absolute right-3 top-3.5 text-veda-warning"
            />
          </span>
        </label>
      ))}
      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={handleResetFilters}
          className="col-span-full inline-flex w-fit items-center gap-2 text-sm font-bold text-veda-warning hover:underline"
        >
          <X size={15} />
          Reset filters ({activeFilterCount})
        </button>
      )}
    </div>
  );
  return (
    <PageFade className="veda-path-scope bg-veda-background text-veda-text">
      <section className="relative isolate overflow-hidden bg-[#20150c] text-white">
        <img
          key={category.slug}
          src={category.bannerImage || category.image || fallbackImage}
          onError={(e) => {
            if (e.currentTarget.getAttribute("src") !== fallbackImage)
              e.currentTarget.src = fallbackImage;
          }}
          alt=""
          className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[center_32%] lg:w-[62%]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#180e07ed,#180e0790)] lg:bg-[linear-gradient(90deg,#180e07_38%,rgba(24,14,7,.78)_49%,rgba(24,14,7,.06)_85%)]" />
        <div className="mx-auto flex min-h-[350px] max-w-[1376px] flex-col justify-center px-5 py-10 sm:px-8 lg:min-h-[408px] lg:px-12 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-7 flex flex-wrap items-center gap-2 text-sm text-white/85"
          >
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <ChevronRight size={14} />
            <Link to="/yagya-puja/path" className="hover:underline">
              Path
            </Link>
            <ChevronRight size={14} />
            <Link to="/yagya-puja/path/all" className="hover:underline">
              Categories
            </Link>
            <ChevronRight size={14} />
            <span className="text-veda-secondary" aria-current="page">
              {category.name}
            </span>
          </nav>
          <div className="max-w-[640px] lg:w-1/2">
            <h1 className="text-balance font-serif text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-[56px]">
              {category.name}
            </h1>
            <div
              aria-hidden="true"
              className="my-5 h-px w-28 bg-veda-secondary/60"
            >
              <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-veda-primary" />
            </div>
            {category.description && (
              <p className="max-w-xl text-base leading-relaxed text-white/90">
                {category.description}
              </p>
            )}
            <a
              href="#category-recitations"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-sm font-bold text-veda-text shadow-md hover:bg-veda-secondary"
            >
              Explore Recitations <ArrowDown size={17} />
            </a>
          </div>
        </div>
      </section>

      <section
        id="category-recitations"
        className="scroll-mt-44 border-b border-veda-border px-5 py-10 sm:px-8 lg:px-12 lg:pb-16"
      >
        <div className="mx-auto max-w-[1280px]">
          <aside
            aria-label="Filter Paths"
            className="mb-10 rounded-2xl border border-veda-border bg-veda-surface-tint p-4 shadow-[0_6px_24px_#44200808] sm:p-5"
          >
            <details className="lg:hidden group">
              <summary className="flex cursor-pointer list-none items-center gap-3 font-serif text-xl font-semibold [&::-webkit-details-marker]:hidden">
                <SlidersHorizontal size={18} className="text-veda-warning" />
                Filter Paths{" "}
                {activeFilterCount > 0 && "(" + activeFilterCount + ")"}
                <ChevronDown
                  size={18}
                  className="ml-auto group-open:rotate-180"
                />
              </summary>
              <div className="mt-4">{filters}</div>
            </details>
            <div className="hidden lg:block">{filters}</div>
          </aside>
          <div className="min-w-0">
            <header className="mb-8 text-center">
              <h2 className="text-balance font-serif text-[30px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
                Explore{" "}
                <span className="text-veda-primary">{category.name}</span>
              </h2>
              <p role="status" className="mt-2 text-sm text-veda-muted">
                {servicesLoading
                  ? "Loading recitations..."
                  : services.length +
                    " " +
                    (services.length === 1 ? "recitation" : "recitations") +
                    (activeFilterCount
                      ? " matching your filters"
                      : " available")}
              </p>
            </header>
            {servicesLoading ? (
              <div className="h-80 animate-pulse rounded-3xl bg-veda-surface-tint" />
            ) : services.length ? (
              <div
                className={
                  services.length === 1
                    ? "mx-auto max-w-[1040px] md:[&_article]:grid md:[&_article]:grid-cols-[44%_minmax(0,1fr)] md:[&_article>div:first-child]:h-full md:[&_article>div:first-child]:min-h-[340px] md:[&_article_h3]:text-[28px] [&_article_h3]:line-clamp-none md:[&_article_p]:line-clamp-3 md:[&_article_p]:text-base"
                    : services.length === 2
                      ? "mx-auto grid max-w-[960px] gap-6 sm:grid-cols-2"
                      : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                }
              >
                {services.map((service) => (
                  <PathServiceCard
                    showcase
                    key={service.slug}
                    service={service}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-8 text-center">
                <p>No recitations found for this selection.</p>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    className="mt-4 rounded-full bg-veda-primary px-5 py-3 text-sm font-bold"
                    onClick={handleResetFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
            <div className="mt-8 text-center">
              <Link
                to="/yagya-puja/path/all-services"
                className="inline-flex items-center gap-2 rounded-full border border-veda-primary px-6 py-3 text-sm font-bold text-veda-warning hover:bg-veda-surface-tint"
              >
                View All Path Services <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <PathFaqSection landing faqs={CATEGORY_FAQS} />
      <section className="px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-[1280px]">
          <h2 className="text-center font-serif text-[30px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
            Ways to <span className="text-veda-primary">Participate</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-veda-muted">
            Choose a mode to see matching recitations in this category.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {MODE_OPTIONS.slice(1).map(({ value, label }) => {
              const local = value === "kashi";
              const Icon = local ? MapPin : Globe;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    updateParams({
                      mode: value,
                      search: "",
                      purpose: "All",
                      format: "All",
                    });
                    scrollToResults();
                  }}
                  className="group grid overflow-hidden rounded-2xl border border-veda-border bg-white text-left shadow-sm transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-veda-focus lg:grid-cols-[40%_1fr]"
                >
                  <span className="relative block h-44 overflow-hidden lg:h-full">
                    <img
                      loading="lazy"
                      alt=""
                      src={local ? ghat : remoteImage}
                      className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                    />
                  </span>
                  <span className="flex flex-col items-start p-6">
                    <Icon className="mb-3 size-10 rounded-full bg-veda-surface-tint p-2.5 text-veda-warning" />
                    <span className="font-serif text-2xl font-semibold">
                      {local ? "In person in Kashi" : "Join from home"}
                    </span>
                    <span className="mb-5 mt-2 text-sm leading-relaxed text-veda-muted">
                      {local
                        ? "Find a Path you can attend in Varanasi and check the ceremony schedule."
                        : "Explore recitations that allow a Sankalpa on your behalf while you are away."}
                    </span>
                    <span className="mt-auto inline-flex items-center gap-2 text-sm font-bold text-veda-warning">
                      Explore {label} Paths <ArrowRight size={16} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
      <PathFinalCta onExploreClick={scrollToResults} />
    </PageFade>
  );
};
export default PathCategoryListing;
