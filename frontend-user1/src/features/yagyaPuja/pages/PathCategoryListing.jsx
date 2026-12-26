import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import pathCatalogueService, {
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
import {
  PageFade,
  Reveal,
  CountUp,
  PathImage,
  PATH_EASE,
  VIEWPORT_ONCE,
} from "../components/motion/PathMotion";
import {
  RefreshCw,
  ChevronRight,
  Search,
  X,
  FolderX,
  ArrowLeft,
  ArrowRight,
  Clock,
  Users,
  MapPin,
} from "lucide-react";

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
  const normalizedSlug = String(catSlug || "").trim().toLowerCase();
  return PATH_CATALOGUE_LIST.filter((item) => {
    if (item.active === false) return false;
    const itemCat =
      item.categorySlug ||
      item.category?.slug ||
      PATH_SERVICE_CATEGORY_MAPPINGS[item.slug];
    if (itemCat !== normalizedSlug) return false;

    if (params.purpose && params.purpose !== "All") {
      const matchesCat = item.purposeCategory === params.purpose;
      const matchesList = (item.purposeCategories || []).includes(params.purpose);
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
      if (params.sortBy === "price-asc") return (a.startingPrice || 0) - (b.startingPrice || 0);
      if (params.sortBy === "price-desc") return (b.startingPrice || 0) - (a.startingPrice || 0);
      if (params.sortBy === "name-asc") return (a.name || "").localeCompare(b.name || "");
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    })
    .map(mapApiPathServiceToUi);
}

const PathCategoryListing = () => {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState(null);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryNotFound, setCategoryNotFound] = useState(false);

  const [services, setServices] = useState([]);
  const [totalCategoryCount, setTotalCategoryCount] = useState(0);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [purposes, setPurposes] = useState([]);

  const currentSearch = searchParams.get("search") || "";
  const currentPurpose = searchParams.get("purpose") || "All";
  const currentFormat = searchParams.get("format") || "All";
  const currentMode = searchParams.get("mode") || "All";
  const currentSort = searchParams.get("sortBy") || "featured";

  const [searchInput, setSearchInput] = useState(currentSearch);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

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
    setCategoryLoading(true);
    pathCatalogueService
      .getPathCategoryBySlug(categorySlug)
      .then((catData) => {
        if (!isMounted) return;
        const staticCat = PATH_CATEGORIES_DATA.find(
          (c) => c.slug === String(categorySlug || "").toLowerCase()
        );
        const resolved = catData && catData.isActive !== false ? catData : staticCat;
        if (!resolved) {
          setCategoryNotFound(true);
          setCategory(null);
        } else {
          setCategory(resolved);
          setCategoryNotFound(false);
        }
        setCategoryLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        const staticCat = PATH_CATEGORIES_DATA.find(
          (c) => c.slug === String(categorySlug || "").toLowerCase()
        );
        if (staticCat) {
          setCategory(staticCat);
          setCategoryNotFound(false);
        } else {
          setCategoryNotFound(true);
        }
        setCategoryLoading(false);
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
      setSearchParams(merged, { replace: true });
    },
    [searchParams, setSearchParams]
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
    setSearchInput("");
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
    setServicesLoading(true);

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
        const apiServices = res && res.success && Array.isArray(res.services) ? res.services : [];
        if (apiServices.length > 0) {
          setServices(apiServices);
          if (activeFilterCount === 0) {
            setTotalCategoryCount(apiServices.length);
          }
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
          if (activeFilterCount === 0) {
            setTotalCategoryCount(fallbackList.length);
          }
        }
        setServicesLoading(false);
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
        if (activeFilterCount === 0) {
          setTotalCategoryCount(fallbackList.length);
        }
        setServicesLoading(false);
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

  const showFilterBar = totalCategoryCount >= 6 || activeFilterCount > 0;

  return (
    <PageFade className="veda-path-scope min-h-screen bg-white text-[#2B241D]">
      {/* 1. SLIM HEADER (never reuses card image as hero) */}
      <section className="border-b border-[#F1E4CC] bg-gradient-to-b from-[#FFF8EB] to-white px-5 pt-5 pb-8 sm:px-8 lg:px-12 lg:pt-7 lg:pb-10">
        <div className="mx-auto max-w-[1280px]">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex flex-wrap items-center gap-2 text-[14px] text-[#685C4F]"
          >
            <Link to="/" className="hover:text-[#2B241D]">
              Home
            </Link>
            <ChevronRight size={14} />
            <Link to="/yagya-puja/path" className="hover:text-[#2B241D]">
              Path
            </Link>
            <ChevronRight size={14} />
            <Link to="/yagya-puja/path/all" className="hover:text-[#2B241D]">
              Categories
            </Link>
            <ChevronRight size={14} />
            <span className="font-semibold text-[#2B241D]">{category.name}</span>
          </nav>

          <Reveal immediate direction="up" distance={12}>
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
              PATH CATEGORY
            </p>
            <h1 className="mt-2 font-serif text-[32px] font-semibold leading-[1.15] text-[#2B241D] lg:text-[42px]">
              {category.name}
            </h1>
            {category.description && (
              <p className="mt-3 max-w-[700px] text-[16px] leading-relaxed text-[#685C4F]">
                {category.description}
              </p>
            )}
          </Reveal>
        </div>
      </section>

      {/* 2. FILTERS + 3. SERVICE CARDS */}
      <section className="border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
                Choose Your Path
              </h2>
            </div>
            <p className="text-[14px] font-medium text-[#685C4F]">
              Showing <CountUp value={services.length} />{" "}
              {services.length === 1 ? "recitation" : "recitations"}
            </p>
          </div>

          {/* Filter Bar (hidden when category has fewer than 6 items) */}
          {showFilterBar && (
          <div className="mt-8 rounded-2xl border border-[#F1E4CC] bg-white p-4 shadow-sm sm:p-5">
            <div className="grid gap-3 md:grid-cols-12 md:items-center">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateParams({ search: searchInput.trim() });
                }}
                className="relative md:col-span-5"
              >
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#685C4F]"
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    updateParams({ search: e.target.value.trim() });
                  }}
                  placeholder="Search within this category..."
                  className="w-full rounded-full border border-[#EAD8B8] bg-[#FFF8EB] py-2.5 pl-10 pr-9 text-[16px] text-[#2B241D] placeholder-[#685C4F]/70 focus:border-[#FCA312] focus:outline-none"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      updateParams({ search: "" });
                    }}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#685C4F] cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
              </form>

              <div className="md:col-span-3">
                <select
                  aria-label="Purpose"
                  value={currentPurpose}
                  onChange={(e) => updateParams({ purpose: e.target.value })}
                  className="w-full rounded-full border border-[#EAD8B8] bg-[#FFF8EB] px-4 py-2.5 text-[16px] font-medium text-[#2B241D] focus:border-[#FCA312] focus:outline-none"
                >
                  <option value="All">All Purposes</option>
                  {purposes.map((p) => (
                    <option key={p.id || p.slug} value={p.slug || p.id}>
                      {p.title || p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="Format"
                  value={currentFormat}
                  onChange={(e) => updateParams({ format: e.target.value })}
                  className="w-full rounded-full border border-[#EAD8B8] bg-[#FFF8EB] px-4 py-2.5 text-[16px] font-medium text-[#2B241D] focus:border-[#FCA312] focus:outline-none"
                >
                  {FORMAT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="Sort by"
                  value={currentSort}
                  onChange={(e) => updateParams({ sortBy: e.target.value })}
                  className="w-full rounded-full border border-[#EAD8B8] bg-[#FFF8EB] px-4 py-2.5 text-[16px] font-medium text-[#2B241D] focus:border-[#FCA312] focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E4CC] pt-3.5">
              <div className="inline-flex items-center gap-1 rounded-full border border-[#F1E4CC] bg-[#FFF8EB] p-1">
                {MODE_OPTIONS.map((m) => {
                  const isActive = currentMode === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => updateParams({ mode: m.value })}
                      className={`relative rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? "text-[#2B241D]"
                          : "text-[#685C4F] hover:text-[#2B241D]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="path-cat-mode-pill"
                          transition={{
                            duration: shouldReduce ? 0 : 0.25,
                            ease: PATH_EASE,
                          }}
                          className="absolute inset-0 rounded-full bg-[#FCA312]"
                        />
                      )}
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#B45309] hover:text-[#2B241D] cursor-pointer"
                >
                  <X size={14} />
                  <span>Reset filters ({activeFilterCount})</span>
                </button>
              )}
            </div>
          </div>
          )}

          {/* Service Cards */}
          <div className="mt-8">
            {servicesLoading ? (
              <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#F1E4CC] bg-white">
                <RefreshCw size={24} className="animate-spin text-[#B45309]" />
              </div>
            ) : services.length === 1 ? (
              /* Single recitation: wide horizontal card */
              (() => {
                const single = services[0];
                const scholarCount =
                  Number(single.recommendedPandits) ||
                  Number(single.minimumPandits) ||
                  2;
                return (
                  <Link
                    to={`/yagya-puja/path/${single.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#F1E4CC] bg-white shadow-sm transition-all duration-200 hover:border-[#FCA312]/50 hover:shadow-md md:flex-row"
                  >
                    <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#FFF8EB] md:w-[42%]">
                      <PathImage
                        src={single.image}
                        alt={single.imageAlt || single.name}
                        loading="eager"
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6 lg:p-8">
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-[13px] font-semibold text-[#B45309]">
                          <span>{single.pathType}</span>
                          <span className="inline-flex items-center gap-1 text-[#685C4F]">
                            <Clock size={14} className="text-[#B45309]" />
                            About {single.estimatedRecitationHours} hrs
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#685C4F]">
                            <Users size={14} className="text-[#B45309]" />
                            {scholarCount} Vedic scholars
                          </span>
                          {single.kashiAvailable && (
                            <span className="inline-flex items-center gap-1 text-[#685C4F]">
                              <MapPin size={14} className="text-[#B45309]" />
                              Kashi
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 font-serif text-[26px] font-semibold leading-snug text-[#2B241D] group-hover:text-[#B45309] lg:text-[32px]">
                          {single.name}
                        </h3>
                        <p className="mt-2 text-[16px] leading-relaxed text-[#685C4F]">
                          {single.shortDescription || single.description}
                        </p>
                      </div>
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F1E4CC] pt-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[13px] font-medium text-[#685C4F]">
                            From
                          </span>
                          <span className="font-sans text-[24px] font-bold text-[#2B241D]">
                            ₹{single.startingPrice?.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#FCA312] px-6 py-3 text-[15px] font-semibold text-[#2B241D] transition-colors group-hover:bg-[#E9950B]">
                          <span>View Path</span>
                          <ArrowRight size={16} />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })()
            ) : services.length > 0 ? (
              <motion.div
                layout={!shouldReduce}
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {services.map((path, idx) => (
                    <motion.div
                      key={path.id || path.slug}
                      layout={!shouldReduce}
                      initial={shouldReduce ? false : { opacity: 0, y: 14, scale: 0.98 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      exit={shouldReduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                      viewport={VIEWPORT_ONCE}
                      transition={{
                        duration: shouldReduce ? 0 : 0.4,
                        delay: shouldReduce ? 0 : Math.min(idx * 0.06, 0.3),
                        ease: PATH_EASE,
                      }}
                    >
                      <PathServiceCard service={path} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <Reveal immediate>
                <div className="rounded-2xl border border-[#F1E4CC] bg-white py-12 text-center">
                  <p className="text-[18px] font-semibold text-[#2B241D]">
                    No recitations match your current filters
                  </p>
                  <p className="mt-1 text-[14px] text-[#685C4F]">
                    Try clearing your filters to see all recitations in {category.name}.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-5 rounded-full bg-[#FCA312] px-6 py-2.5 text-[14px] font-semibold text-[#2B241D] hover:bg-[#E9950B] cursor-pointer"
                  >
                    Clear Filters
                  </button>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* 4. 4 FAQs */}
      <PathFaqSection faqs={CATEGORY_FAQS} showCustomStrip={false} />

      {/* 5. CTA */}
      <PathFinalCta />
    </PageFade>
  );
};

export default PathCategoryListing;
