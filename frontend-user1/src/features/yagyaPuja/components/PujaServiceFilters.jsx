import { useState } from "react";
import { SlidersHorizontal, ArrowUpDown, X, Search, Check, Filter } from "lucide-react";

const PURPOSES = [
  "All Purposes",
  "Health & Wellbeing",
  "Marriage & Relationships",
  "Prosperity & Wealth",
  "Career & Success",
  "Protection & Peace",
  "Family & Home",
  "ग्रह / ज्योतिष आधारित",
];

const DURATIONS = [
  "All Durations",
  "2 Hours",
  "3 Hours",
  "5 Hours",
];

const SORT_OPTIONS = [
  { label: "Featured First", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
];

const MODES = [
  { label: "All Modes", value: "All Modes" },
  { label: "In Person", value: "in_person" },
  { label: "Remote", value: "remote" },
  { label: "Hybrid", value: "hybrid" },
];

const PujaServiceFilters = ({
  selectedPurpose,
  setSelectedPurpose,
  selectedDuration,
  setSelectedDuration,
  selectedMode = "All Modes",
  setSelectedMode,
  isFeaturedOnly,
  setIsFeaturedOnly,
  searchQuery,
  setSearchQuery,
  selectedSort,
  setSelectedSort,
  activeFilterCount,
  onResetFilters,
  purposes = [],
}) => {
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Normalize purpose options: accept API purposes array [{ name, slug }] or fallback to static array
  const purposeOptions = purposes && purposes.length > 0
    ? [{ slug: "All Purposes", name: "All Purposes" }, ...purposes.map((p) => ({ slug: p.slug, name: p.name }))]
    : PURPOSES.map((p) => ({ slug: p === "All Purposes" ? "All Purposes" : p.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: p }));

  return (
    <div className="space-y-3">
      {/* Search and Quick Filters Row */}
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        {/* Search Input */}
        <div className="relative w-full sm:flex-1 sm:max-w-[440px]">
          <Search
            size={15}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-veda-muted/70"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Pujas, deities or purpose..."
            aria-label="Search Puja services"
            className="h-[42px] w-full rounded-full border border-veda-border bg-veda-surface pl-10 pr-10 text-[13px] text-veda-text outline-none transition placeholder:text-veda-muted/65 hover:border-veda-primary/60 focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-veda-muted hover:text-veda-text"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Featured toggle */}
          <button
            type="button"
            onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
            className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
              isFeaturedOnly
                ? "border-veda-primary bg-veda-primary text-veda-text shadow-xs"
                : "border-veda-border bg-veda-surface text-veda-muted hover:border-veda-primary/60 hover:text-veda-text"
            }`}
          >
            {isFeaturedOnly && <Check size={11} />}
            <span>Featured</span>
          </button>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-3 py-1.5">
            <ArrowUpDown size={13} className="text-veda-muted/70" />
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="bg-transparent text-[12px] font-medium text-veda-text outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Mobile Filter Button */}
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            aria-label="Open filter drawer"
            className="flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1.5 text-[12px] font-semibold text-veda-text hover:border-veda-primary/60 lg:hidden"
          >
            <Filter size={13} className="text-veda-primary" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-veda-primary text-[10px] font-bold text-veda-text">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Detailed Filters */}
      <div className="hidden lg:flex flex-wrap items-center gap-3 pt-0.5">
        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-veda-primary-hover">
          <SlidersHorizontal size={12} />
          Filter:
        </span>

        {/* Purpose Select */}
        <select
          value={selectedPurpose}
          onChange={(e) => setSelectedPurpose(e.target.value)}
          aria-label="Filter by purpose"
          className="rounded-full border border-veda-border bg-veda-surface px-3.5 py-1.5 text-[12.5px] font-medium text-veda-text outline-none transition focus:border-veda-focus cursor-pointer"
        >
          {purposeOptions.map((opt) => (
            <option key={opt.slug} value={opt.slug}>
              {opt.name}
            </option>
          ))}
        </select>

        {/* Duration Select */}
        <select
          value={selectedDuration}
          onChange={(e) => setSelectedDuration(e.target.value)}
          aria-label="Filter by duration"
          className="rounded-full border border-veda-border bg-veda-surface px-3.5 py-1.5 text-[12.5px] font-medium text-veda-text outline-none transition focus:border-veda-focus cursor-pointer"
        >
          {DURATIONS.map((dur) => (
            <option key={dur} value={dur}>
              {dur}
            </option>
          ))}
        </select>

        {/* Mode Select */}
        {setSelectedMode && (
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            aria-label="Filter by arrangement mode"
            className="rounded-full border border-veda-border bg-veda-surface px-3.5 py-1.5 text-[12.5px] font-medium text-veda-text outline-none transition focus:border-veda-focus cursor-pointer"
          >
            {MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        )}

        {/* Reset link */}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="ml-1 inline-flex items-center gap-1 text-[12px] font-semibold text-veda-primary-hover hover:underline"
          >
            <X size={12} />
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Mobile Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs lg:hidden">
          <div className="ml-auto flex h-full w-full max-w-[340px] flex-col bg-veda-background p-6 shadow-2xl animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between border-b border-veda-border pb-4">
              <h3 className="font-serif text-[18px] font-bold text-veda-text">
                Filter Puja Services
              </h3>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="rounded-full p-1.5 text-veda-muted hover:bg-veda-surface-tint"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto py-5">
              <div>
                <label className="mb-1.5 block text-[12px] font-bold uppercase text-veda-primary-hover">
                  Purpose & Intention
                </label>
                <select
                  value={selectedPurpose}
                  onChange={(e) => setSelectedPurpose(e.target.value)}
                  className="w-full rounded-xl border border-veda-border bg-veda-surface p-3 text-[13.5px] text-veda-text outline-none focus:border-veda-focus"
                >
                  {purposeOptions.map((opt) => (
                    <option key={opt.slug} value={opt.slug}>
                      {opt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-bold uppercase text-veda-primary-hover">
                  Duration
                </label>
                <select
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value)}
                  className="w-full rounded-xl border border-veda-border bg-veda-surface p-3 text-[13.5px] text-veda-text outline-none focus:border-veda-focus"
                >
                  {DURATIONS.map((dur) => (
                    <option key={dur} value={dur}>
                      {dur}
                    </option>
                  ))}
                </select>
              </div>

              {setSelectedMode && (
                <div>
                  <label className="mb-1.5 block text-[12px] font-bold uppercase text-veda-primary-hover">
                    Arrangement Mode
                  </label>
                  <select
                    value={selectedMode}
                    onChange={(e) => setSelectedMode(e.target.value)}
                    className="w-full rounded-xl border border-veda-border bg-veda-surface p-3 text-[13.5px] text-veda-text outline-none focus:border-veda-focus"
                  >
                    {MODES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2">
                <label className="flex items-center gap-3 rounded-xl border border-veda-border bg-veda-surface p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeaturedOnly}
                    onChange={(e) => setIsFeaturedOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-veda-border text-veda-primary accent-[var(--veda-primary)] focus:ring-veda-focus"
                  />
                  <span className="text-[13.5px] font-medium text-veda-text">
                    Show Featured Services Only
                  </span>
                </label>
              </div>
            </div>

            <div className="border-t border-veda-border pt-4 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  onResetFilters();
                  setIsMobileFilterOpen(false);
                }}
                className="flex-1 rounded-full border border-veda-border bg-veda-surface py-3 text-[13px] font-semibold text-veda-text hover:bg-veda-surface-tint"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 rounded-full bg-veda-primary py-3 text-[13px] font-bold text-veda-text hover:bg-veda-primary-hover"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PujaServiceFilters;
