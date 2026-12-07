import { useState, useMemo, useEffect } from "react";
import {
  PATH_CATALOGUE_LIST,
  PATH_PURPOSE_CATEGORIES,
  RECITATION_FORMATS,
} from "../data/pathCatalogueData";
import pathCatalogueService, {
  mapApiPathServiceToUi,
  normalizePathPurpose,
} from "../services/pathCatalogueService";
import PathListingHero from "../components/PathListingHero";
import PathConceptSection from "../components/PathConceptSection";
import PathCategoryDiscovery from "../components/PathCategoryDiscovery";
import PathPurposeSection from "../components/PathPurposeSection";
import PathServiceCard from "../components/PathServiceCard";
import PathPopularSection from "../components/PathPopularSection";
import PathFormatSection from "../components/PathFormatSection";
import PathCustomSection from "../components/PathCustomSection";
import PathPanditTeamSection from "../components/PathPanditTeamSection";
import PathChapterStructureSection from "../components/PathChapterStructureSection";
import PathConfigurationPreview from "../components/PathConfigurationPreview";
import PathSankalpaSection from "../components/PathSankalpaSection";
import PathKashiSection from "../components/PathKashiSection";
import PathArrangementModes from "../components/PathArrangementModes";
import PathInclusionsSection from "../components/PathInclusionsSection";
import PathWorkflowSection from "../components/PathWorkflowSection";
import PathWhyVedaStructure from "../components/PathWhyVedaStructure";
import PathFaqSection from "../components/PathFaqSection";
import PathFinalCta from "../components/PathFinalCta";
import { Sparkles, Search, X, RefreshCw } from "lucide-react";

const PATH_SORT_OPTIONS = [
  { label: "Featured First", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
];

const PathCatalogueListing = () => {
  // Set SEO Title
  useEffect(() => {
    document.title = "Vedic Path & Scripture Recitation Services | Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const [selectedPurpose, setSelectedPurpose] = useState("All");
  const [selectedFormat, setSelectedFormat] = useState("All");
  const [selectedMode, setSelectedMode] = useState("All");
  const [isFeaturedOnly, setIsFeaturedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSort, setSelectedSort] = useState("featured");

  // Dynamic API state
  const [services, setServices] = useState(() =>
    PATH_CATALOGUE_LIST.map(mapApiPathServiceToUi)
  );
  const [purposes, setPurposes] = useState(() =>
    PATH_PURPOSE_CATEGORIES.map(normalizePathPurpose)
  );
  const [loading, setLoading] = useState(false);
  const [isFallback, setIsFallback] = useState(false);

  // Load purpose categories from API on mount
  useEffect(() => {
    let isCancelled = false;
    pathCatalogueService
      .getPathPurposes()
      .then((data) => {
        if (!isCancelled && Array.isArray(data) && data.length > 0) {
          setPurposes(data);
        }
      })
      .catch((err) => {
        console.warn(
          "Failed to load dynamic Path purposes, using fallback:",
          err?.message || err
        );
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  // Fetch Path services with API-first pattern and static fallback on failure
  useEffect(() => {
    let isCancelled = false;

    const filterParams = {
      search: searchQuery.trim(),
      purpose: selectedPurpose,
      format: selectedFormat,
      mode: selectedMode,
      isFeatured: isFeaturedOnly ? "true" : undefined,
      sortBy: selectedSort,
      limit: 50,
    };

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await pathCatalogueService.getPathServices(filterParams);
        if (!isCancelled) {
          if (response && response.success && Array.isArray(response.services)) {
            setServices(response.services);
            setIsFallback(false);
          } else {
            throw new Error("Invalid API response format");
          }
          setLoading(false);
        }
      } catch (err) {
        if (!isCancelled) {
          console.warn(
            "Path catalogue API failed, engaging static fallback:",
            err?.message || err
          );

          // Apply faithful local filtering to static PATH_CATALOGUE_LIST
          const localFallback = PATH_CATALOGUE_LIST.filter((path) => {
            if (path.active === false) return false;

            // Purpose Filter
            if (selectedPurpose !== "All") {
              const matchesCat = path.purposeCategory === selectedPurpose;
              const matchesList = (path.purposeCategories || []).includes(selectedPurpose);
              if (!matchesCat && !matchesList) return false;
            }

            // Format Filter
            if (selectedFormat !== "All") {
              const supportsFormat = (path.availableFormats || []).includes(selectedFormat);
              if (!supportsFormat) return false;
            }

            // Mode / Location Filter
            if (selectedMode === "kashi" && !path.kashiAvailable) return false;
            if (selectedMode === "remote" && !path.remoteAvailable) return false;

            // Featured Filter
            if (isFeaturedOnly && !path.featured) return false;

            // Search Query
            if (searchQuery.trim() !== "") {
              const q = searchQuery.toLowerCase().trim();
              const matchesName = (path.name || "").toLowerCase().includes(q);
              const matchesDesc = (path.description || "").toLowerCase().includes(q);
              const matchesScripture = (path.scripture || "").toLowerCase().includes(q);
              const matchesPurpose = (path.purpose || "").toLowerCase().includes(q);
              if (!matchesName && !matchesDesc && !matchesScripture && !matchesPurpose) {
                return false;
              }
            }

            return true;
          }).sort((a, b) => {
            if (selectedSort === "price-asc") {
              return (a.startingPrice || 0) - (b.startingPrice || 0);
            }
            if (selectedSort === "price-desc") {
              return (b.startingPrice || 0) - (a.startingPrice || 0);
            }
            if (selectedSort === "name-asc") {
              return (a.name || "").localeCompare(b.name || "");
            }
            if (a.featured && !b.featured) return -1;
            if (!a.featured && b.featured) return 1;
            return 0;
          });

          setServices(localFallback.map(mapApiPathServiceToUi));
          setIsFallback(true);
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [
    searchQuery,
    selectedPurpose,
    selectedFormat,
    selectedMode,
    isFeaturedOnly,
    selectedSort,
  ]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedPurpose !== "All") count++;
    if (selectedFormat !== "All") count++;
    if (selectedMode !== "All") count++;
    if (isFeaturedOnly) count++;
    if (searchQuery.trim() !== "") count++;
    return count;
  }, [selectedPurpose, selectedFormat, selectedMode, isFeaturedOnly, searchQuery]);

  const handleResetFilters = () => {
    setSelectedPurpose("All");
    setSelectedFormat("All");
    setSelectedMode("All");
    setIsFeaturedOnly(false);
    setSearchQuery("");
    setSelectedSort("featured");
  };

  const scrollToCatalogue = () => {
    const el = document.getElementById("path-catalogue-heading");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToCustomSection = () => {
    const el = document.getElementById("custom-path-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-veda-background text-veda-text">
      {/* 1. HERO */}
      <PathListingHero
        onExploreClick={scrollToCatalogue}
        onRequestCustomClick={scrollToCustomSection}
      />

      {/* 2. WHAT IS PATH / RECITATION? */}
      <PathConceptSection />

      {/* PATH CATEGORY DISCOVERY */}
      <PathCategoryDiscovery limit={6} showViewAll={true} />

      {/* 3. EXPLORE SACRED PATH & RECITATION (Primary Catalogue) */}
      <section
        id="path-catalogue-heading"
        className="scroll-mt-16 border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-20 lg:px-12"
      >
        <div className="mx-auto max-w-[1280px]">
          {/* Section Header */}
          <div className="mx-auto max-w-[760px] text-center">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
              <Sparkles size={13} className="text-veda-primary-hover" />
              <span>DISCOVERY & RECITATION</span>
            </div>
            <h2 className="mt-2 font-serif text-[28px] font-semibold text-veda-text sm:text-[36px] lg:text-[40px]">
              Explore Sacred Path & Recitation
            </h2>
            <p className="mx-auto mt-2.5 max-w-[620px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
              Choose from available traditional texts, Stotras and recitation services.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="mt-10 rounded-[24px] border border-veda-border bg-veda-surface p-5 shadow-xs">
            <div className="grid gap-4 md:grid-cols-12 md:items-center">
              {/* Search Bar */}
              <div className="relative md:col-span-5">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-veda-muted"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by scripture, Stotra, or intention..."
                  className="w-full rounded-full border border-veda-border bg-veda-surface-tint py-2.5 pl-10 pr-4 text-[13.5px] text-veda-text placeholder-veda-muted/70 transition focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/20 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-veda-muted hover:text-veda-text cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Purpose Category Select */}
              <div className="md:col-span-3">
                <select
                  value={selectedPurpose}
                  onChange={(e) => setSelectedPurpose(e.target.value)}
                  className="w-full rounded-full border border-veda-border bg-veda-surface-tint px-4 py-2.5 text-[13px] font-medium text-veda-text transition focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/20 focus:outline-none"
                >
                  <option value="All">All Purposes</option>
                  {purposes.map((cat) => (
                    <option key={cat.id || cat.slug} value={cat.slug || cat.id}>
                      {cat.title || cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recitation Format Filter (Strictly matches service availableFormats) */}
              <div className="md:col-span-2">
                <select
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                  className="w-full rounded-full border border-veda-border bg-veda-surface-tint px-3 py-2.5 text-[13px] font-medium text-veda-text transition focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/20 focus:outline-none"
                >
                  <option value="All">All Formats</option>
                  {RECITATION_FORMATS.map((fmt) => (
                    <option key={fmt.id} value={fmt.id}>
                      {fmt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort Dropdown */}
              <div className="md:col-span-2">
                <select
                  value={selectedSort}
                  onChange={(e) => setSelectedSort(e.target.value)}
                  className="w-full rounded-full border border-veda-border bg-veda-surface-tint px-3 py-2.5 text-[13px] font-medium text-veda-text transition focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/20 focus:outline-none"
                >
                  {PATH_SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Pills Row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-veda-border pt-3 text-[12px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-veda-warning">Mode:</span>
                {["All", "kashi", "remote"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMode(m)}
                    className={`rounded-full border px-3 py-1 font-semibold transition cursor-pointer ${
                      selectedMode === m
                        ? "border-veda-primary-hover bg-veda-primary text-veda-text"
                        : "border-veda-border bg-veda-surface-tint text-veda-muted hover:border-veda-primary/60 hover:text-veda-text"
                    }`}
                  >
                    {m === "All"
                      ? "All Modes"
                      : m === "kashi"
                      ? "Kashi Shrines"
                      : "Remote Recitation"}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
                  className={`ml-1 rounded-full border px-3 py-1 font-semibold transition cursor-pointer ${
                    isFeaturedOnly
                      ? "border-veda-primary-hover bg-veda-primary text-veda-text"
                      : "border-veda-border bg-veda-surface-tint text-veda-muted hover:border-veda-primary/60 hover:text-veda-text"
                  }`}
                >
                  Featured Only
                </button>
              </div>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex items-center gap-1 font-bold text-veda-warning hover:text-veda-primary-hover hover:underline cursor-pointer"
                >
                  <X size={13} />
                  <span>Reset All Filters ({activeFilterCount})</span>
                </button>
              )}
            </div>
          </div>

          {/* Catalogue Services Grid */}
          <div className="mt-10">
            {loading ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[24px] border border-veda-border bg-veda-surface py-16 text-center">
                <RefreshCw size={28} className="animate-spin text-veda-warning" />
                <h3 className="mt-4 font-serif text-[18px] font-bold text-veda-text">
                  Loading Sacred Scripture Recitations...
                </h3>
                <p className="mt-1 text-[13px] text-veda-muted">
                  Fetching authoritative Vedic Path services from registry.
                </p>
              </div>
            ) : services.length > 0 ? (
              <div>
                {isFallback && (
                  <div className="mb-4 rounded-xl border border-veda-warning/30 bg-veda-surface px-4 py-2 text-xs text-veda-warning">
                    Offline catalogue view active
                  </div>
                )}
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {services.map((path) => (
                    <PathServiceCard key={path.id || path.slug} service={path} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-[24px] border border-veda-border bg-veda-surface py-16 text-center">
                <Sparkles size={28} className="mx-auto text-veda-warning" />
                <h3 className="mt-3 font-serif text-[20px] font-bold text-veda-text">
                  No Scripture Recitations Match Your Filters
                </h3>
                <p className="mt-1 text-[13.5px] text-veda-muted">
                  Try adjusting your format selection, purpose category, or search keywords.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text transition hover:bg-veda-primary-hover cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. PATH BY PURPOSE */}
      <PathPurposeSection
        selectedPurpose={selectedPurpose}
        onSelectPurpose={(p) => {
          setSelectedPurpose(p);
          scrollToCatalogue();
        }}
      />

      {/* 5. POPULAR PATHS */}
      <PathPopularSection />

      {/* 6. CHOOSE YOUR RECITATION FORMAT (Critical Core Business Rule) */}
      <PathFormatSection
        selectedFormatFilter={selectedFormat === "All" ? null : selectedFormat}
        onSelectFormatFilter={(fmt) => {
          setSelectedFormat(fmt);
          scrollToCatalogue();
        }}
      />

      {/* 7. CUSTOM PATH (Required) */}
      <div id="custom-path-section">
        <PathCustomSection />
      </div>

      {/* 8. PANDIT REQUIREMENT */}
      <PathPanditTeamSection />

      {/* 9. CHAPTERS / TEXT STRUCTURE */}
      <PathChapterStructureSection />

      {/* 10. YOUR PATH PLAN (Configuration Preview) */}
      <PathConfigurationPreview />

      {/* 11. SANKALPA */}
      <PathSankalpaSection />

      {/* 12. PATH IN KASHI */}
      <PathKashiSection
        onSelectMode={(mode) => {
          setSelectedMode(mode);
          scrollToCatalogue();
        }}
      />

      {/* 13. PATH FOR INDIVIDUAL & FAMILY */}
      <PathArrangementModes />

      {/* 14. WHAT CAN BE ARRANGED? */}
      <PathInclusionsSection />

      {/* 15. HOW IT WORKS */}
      <PathWorkflowSection />

      {/* 16. WHY VEDA STRUCTURE? */}
      <PathWhyVedaStructure />

      {/* 17. FAQ */}
      <PathFaqSection />

      {/* 18. FINAL CTA */}
      <PathFinalCta
        onExploreClick={scrollToCatalogue}
        onRequestCustomClick={scrollToCustomSection}
      />
    </div>
  );
};

export default PathCatalogueListing;
