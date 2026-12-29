import PathDirectoryHero from "../components/PathDirectoryHero";
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  PATH_CATALOGUE_LIST,
  PATH_PURPOSE_CATEGORIES,
  RECITATION_FORMATS,
} from "../data/pathCatalogueData";
import pathCatalogueService, {
  mapApiPathServiceToUi,
  normalizePathPurpose,
} from "../services/pathCatalogueService";
import PathServiceCard from "../components/PathServiceCard";
import PathCategoryDiscovery from "../components/PathCategoryDiscovery";
import PathWhyVedaStructure from "../components/PathWhyVedaStructure";
import PathFaqSection from "../components/PathFaqSection";
import PathFinalCta from "../components/PathFinalCta";
import {
  PageFade,
  PATH_EASE,
  VIEWPORT_ONCE,
} from "../components/motion/PathMotion";
import { Search, X, RefreshCw, SlidersHorizontal } from "lucide-react";

import { useSearchParams } from "react-router-dom";
const PathAllServices = () => {
  useEffect(() => {
    document.title = "All Path Services | Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const [selectedPurpose, setSelectedPurpose] = useState("All");
  const [selectedFormat, setSelectedFormat] = useState("All");
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode");
  const selectedMode = mode === "kashi" || mode === "remote" ? mode : "All";
  const setSelectedMode = (value) => {
    const next = new URLSearchParams(params);
    if (value === "All") next.delete("mode");
    else next.set("mode", value);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [services, setServices] = useState([]);
  const [offline, setOffline] = useState(false);
  const [purposes, setPurposes] = useState(() =>
    PATH_PURPOSE_CATEGORIES.map(normalizePathPurpose),
  );
  const [loading, setLoading] = useState(true);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    let isCancelled = false;
    pathCatalogueService
      .getPathPurposes()
      .then((data) => {
        if (!isCancelled && Array.isArray(data) && data.length > 0) {
          setPurposes(data);
        }
      })
      .catch(() => {});
    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const filterParams = {
      search: searchQuery.trim(),
      purpose: selectedPurpose,
      format: selectedFormat,
      mode: selectedMode,
      sortBy: "featured",
      limit: 50,
    };

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = new Map();
        let page = 1;
        let pages = 1;
        do {
          const response = await pathCatalogueService.getPathServices({
            ...filterParams,
            page,
          });
          if (isCancelled) return;
          if (!response.success) throw Error("Invalid catalogue response");
          for (const item of response.services)
            if (item.active && item.slug) results.set(item.slug, item);
          pages = response.totalPages;
          page++;
        } while (page <= pages);
        if (!isCancelled) {
          setOffline(false);
          setServices([...results.values()]);
          setLoading(false);
        }
      } catch {
        if (!isCancelled) {
          setOffline(true);
          const localFallback = PATH_CATALOGUE_LIST.filter((path) => {
            if (path.active === false) return false;
            if (selectedPurpose !== "All") {
              const matchesCat = path.purposeCategory === selectedPurpose;
              const matchesList = (path.purposeCategories || []).includes(
                selectedPurpose,
              );
              if (!matchesCat && !matchesList) return false;
            }
            if (selectedFormat !== "All") {
              if (!(path.availableFormats || []).includes(selectedFormat))
                return false;
            }
            if (selectedMode === "kashi" && !path.kashiAvailable) return false;
            if (selectedMode === "remote" && !path.remoteAvailable)
              return false;
            if (searchQuery.trim() !== "") {
              const q = searchQuery.toLowerCase().trim();
              const matchesName = (path.name || "").toLowerCase().includes(q);
              const matchesDesc = (path.description || "")
                .toLowerCase()
                .includes(q);
              const matchesScripture = (path.scripture || "")
                .toLowerCase()
                .includes(q);
              const matchesPurpose = (path.purpose || "")
                .toLowerCase()
                .includes(q);
              if (
                !matchesName &&
                !matchesDesc &&
                !matchesScripture &&
                !matchesPurpose
              ) {
                return false;
              }
            }
            return true;
          });
          setServices(localFallback.map(mapApiPathServiceToUi));
          setLoading(false);
        }
      }
    }, 200);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedPurpose, selectedFormat, selectedMode]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedPurpose !== "All") count++;
    if (selectedFormat !== "All") count++;
    if (selectedMode !== "All") count++;
    if (searchQuery.trim() !== "") count++;
    return count;
  }, [selectedPurpose, selectedFormat, selectedMode, searchQuery]);

  const handleResetFilters = () => {
    setSelectedPurpose("All");
    setSelectedFormat("All");
    setSelectedMode("All");
    setSearchQuery("");
  };

  const scrollToCatalogue = () => {
    const el = document.getElementById("path-catalogue-heading");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <PageFade className="veda-path-scope min-h-screen bg-white text-veda-text">
      <PathDirectoryHero />
      <section
        id="path-catalogue-heading"
        className="scroll-mt-40 border-b border-veda-border bg-white px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
      >
        <div className="mx-auto w-full max-w-[1280px]">
          <div className="mx-auto mb-8 max-w-[760px] text-center">
            <h2 className="font-serif text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
              <span className="text-veda-text">Discover Every </span>
              <span className="text-veda-primary">Path Ceremony</span>
            </h2>
            <p className="mx-auto mt-3.5 max-w-[660px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
              Explore consecrated Vedic scripture, Stotra, and Parayan
              recitations performed in Kashi, with details on duration,
              scholars, and Sankalpa participation.
            </p>
            <div
              aria-hidden="true"
              className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary/70"
            >
              <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
              <span className="text-[12px]">✦</span>
              <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="mt-8 rounded-2xl border border-veda-border bg-veda-surface-tint p-3 sm:p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#685C4F]"
                />
                <input
                  type="search"
                  aria-label="Search Path services"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by scripture, Stotra, or purpose..."
                  className="w-full rounded-full border border-[#EAD8B8] bg-white py-2.5 pl-10 pr-9 text-[16px] text-[#2B241D] placeholder-[#685C4F]/70 focus:border-[#FCA312] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#685C4F] hover:text-[#2B241D] cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Mobile Filter Sheet Trigger */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EAD8B8] bg-[#FFF8EB] px-4 py-2.5 text-[14px] font-semibold text-[#2B241D] md:hidden cursor-pointer"
              >
                <SlidersHorizontal size={15} />
                <span>
                  Filters
                  {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </span>
              </button>

              {/* Desktop Selects */}
              <div className="hidden flex-wrap gap-3 md:flex md:items-center">
                <select
                  aria-label="Filter by Purpose"
                  value={selectedPurpose}
                  onChange={(e) => setSelectedPurpose(e.target.value)}
                  className="rounded-full border border-[#EAD8B8] bg-[#FFF8EB] px-4 py-2.5 text-[16px] font-medium text-[#2B241D] focus:border-[#FCA312] focus:outline-none"
                >
                  <option value="All">All Purposes</option>
                  {purposes.map((cat) => (
                    <option key={cat.id || cat.slug} value={cat.slug || cat.id}>
                      {cat.title || cat.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by Format"
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                  className="rounded-full border border-[#EAD8B8] bg-[#FFF8EB] px-4 py-2.5 text-[16px] font-medium text-[#2B241D] focus:border-[#FCA312] focus:outline-none"
                >
                  <option value="All">All Formats</option>
                  {RECITATION_FORMATS.map((fmt) => (
                    <option key={fmt.id} value={fmt.id}>
                      {fmt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Mode Chips (Animated sliding pill tab) */}
            <div className="mt-4 hidden flex-wrap items-center justify-between gap-3 border-t border-[#F1E4CC] pt-3.5 md:flex">
              <div className="inline-flex items-center gap-1 rounded-full border border-[#F1E4CC] bg-[#FFF8EB] p-1">
                {[
                  { id: "All", label: "All Modes" },
                  { id: "kashi", label: "Kashi" },
                  { id: "remote", label: "Remote" },
                ].map((m) => {
                  const isActive = selectedMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMode(m.id)}
                      className={`relative rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors duration-200 cursor-pointer ${
                        isActive
                          ? "text-[#2B241D]"
                          : "text-[#685C4F] hover:text-[#2B241D]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="path-main-mode-pill"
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

          {/* Mobile Filter Sheet */}
          {mobileFilterOpen && (
            <div className="fixed inset-0 z-50 flex justify-end bg-black/40 md:hidden">
              <div className="flex h-full w-full max-w-[340px] flex-col justify-between bg-white p-6 shadow-lg">
                <div>
                  <div className="flex items-center justify-between border-b border-[#F1E4CC] pb-4">
                    <h3 className="font-sans text-[18px] font-semibold text-[#2B241D]">
                      Filter Recitations
                    </h3>
                    <button
                      type="button"
                      onClick={() => setMobileFilterOpen(false)}
                      aria-label="Close filters"
                      className="rounded-full p-1.5 text-[#685C4F] hover:bg-[#FFF8EB] cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="mt-6 space-y-5">
                    <div>
                      <label className="block text-[14px] font-semibold uppercase tracking-wider text-[#685C4F]">
                        Purpose
                      </label>
                      <select
                        value={selectedPurpose}
                        onChange={(e) => setSelectedPurpose(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-[#EAD8B8] bg-[#FFF8EB] px-3.5 py-2.5 text-[16px] text-[#2B241D]"
                      >
                        <option value="All">All Purposes</option>
                        {purposes.map((cat) => (
                          <option
                            key={cat.id || cat.slug}
                            value={cat.slug || cat.id}
                          >
                            {cat.title || cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[14px] font-semibold uppercase tracking-wider text-[#685C4F]">
                        Format
                      </label>
                      <select
                        value={selectedFormat}
                        onChange={(e) => setSelectedFormat(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-[#EAD8B8] bg-[#FFF8EB] px-3.5 py-2.5 text-[16px] text-[#2B241D]"
                      >
                        <option value="All">All Formats</option>
                        {RECITATION_FORMATS.map((fmt) => (
                          <option key={fmt.id} value={fmt.id}>
                            {fmt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[14px] font-semibold uppercase tracking-wider text-[#685C4F]">
                        Mode
                      </label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {[
                          { id: "All", label: "All Modes" },
                          { id: "kashi", label: "Kashi" },
                          { id: "remote", label: "Remote" },
                        ].map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedMode(m.id)}
                            className={`rounded-full border px-4 py-1.5 text-[14px] font-semibold cursor-pointer ${
                              selectedMode === m.id
                                ? "border-[#FCA312] bg-[#FCA312] text-[#2B241D]"
                                : "border-[#EAD8B8] bg-white text-[#685C4F]"
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 border-t border-[#F1E4CC] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      handleResetFilters();
                      setMobileFilterOpen(false);
                    }}
                    className="flex-1 rounded-full border border-[#EAD8B8] py-2.5 text-[14px] font-semibold text-[#2B241D] cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="flex-1 rounded-full bg-[#FCA312] py-2.5 text-[14px] font-semibold text-[#2B241D] cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Catalogue Grid */}
          <div className="mt-8">
            {offline && !loading && (
              <p role="status" className="mb-4 text-center text-veda-warning">
                Showing the saved catalogue. Live listings are unavailable.
              </p>
            )}
            {loading ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[#F1E4CC] bg-white py-12 text-center">
                <RefreshCw size={24} className="animate-spin text-[#B45309]" />
                <p className="mt-3 text-[16px] font-medium text-[#2B241D]">
                  Loading sacred recitations...
                </p>
              </div>
            ) : services.length > 0 ? (
              <>
                <motion.div
                  layout={!shouldReduce}
                  className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
                >
                  <AnimatePresence mode="popLayout">
                    {services.map((path, idx) => (
                      <motion.div
                        key={path.id || path.slug}
                        layout={!shouldReduce}
                        initial={
                          shouldReduce
                            ? false
                            : { opacity: 0, y: 14, scale: 0.98 }
                        }
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                          shouldReduce
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.98 }
                        }
                        viewport={VIEWPORT_ONCE}
                        transition={{
                          duration: shouldReduce ? 0 : 0.4,
                          delay: shouldReduce ? 0 : Math.min(idx * 0.06, 0.35),
                          ease: PATH_EASE,
                        }}
                      >
                        <PathServiceCard service={path} showcase />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </>
            ) : (
              <div className="rounded-2xl border border-[#F1E4CC] bg-white py-12 text-center">
                <p className="text-[18px] font-semibold text-[#2B241D]">
                  No scripture recitations match your filters
                </p>
                <p className="mt-1 text-[14px] text-[#685C4F]">
                  Try adjusting your purpose, format, or search keywords.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 rounded-full bg-[#FCA312] px-6 py-2.5 text-[14px] font-semibold text-[#2B241D] transition-colors hover:bg-[#E9950B] cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <PathCategoryDiscovery showViewAll={false} />
      <PathWhyVedaStructure compact />
      <PathFaqSection landing />
      <PathFinalCta onExploreClick={scrollToCatalogue} />
    </PageFade>
  );
};
export default PathAllServices;
