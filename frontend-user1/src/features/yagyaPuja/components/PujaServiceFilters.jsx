/* eslint-disable react-refresh/only-export-components */
import { Search, X, Check, ChevronDown } from "lucide-react";

export const PUJA_PURPOSES = [
  "Health & Wellbeing",
  "Marriage & Relationships",
  "Prosperity & Wealth",
  "Career & Success",
  "Protection & Peace",
  "Family & Home",
  "ग्रह / ज्योतिष आधारित",
];

export const PUJA_DURATIONS = [
  { label: "All Durations", value: "All Durations" },
  { label: "2 Hours", value: "2 Hours" },
  { label: "3 Hours", value: "3 Hours" },
  { label: "5 Hours", value: "5 Hours" },
];

export const PUJA_MODES = [
  { label: "All Modes", value: "All Modes" },
  { label: "In Person", value: "in_person" },
  { label: "Remote", value: "remote" },
  { label: "Hybrid", value: "hybrid" },
];

export const PUJA_SORT_OPTIONS = [
  { label: "Featured First", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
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
  purposes = [],
  idPrefix = "sidebar",
}) => {
  const searchInputId = `${idPrefix}-puja-search`;
  const sortSelectId = `${idPrefix}-puja-sort`;

  const purposeOptions =
    purposes && purposes.length > 0
      ? [
          { slug: "All Purposes", name: "All Purposes" },
          ...purposes.map((p) => ({ slug: p.slug, name: p.name })),
        ]
      : [
          { slug: "All Purposes", name: "All Purposes" },
          ...PUJA_PURPOSES.map((p) => ({
            slug: p.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            name: p,
          })),
        ];

  const accordionClass =
    "group border-b border-veda-border/80 last:border-b-0";

  const summaryClass =
    "flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-left [&::-webkit-details-marker]:hidden";

  const checkboxClass = (isSelected) =>
    `group flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[12.5px] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus/40 ${
      isSelected
        ? "border-veda-primary/60 bg-veda-surface-tint font-semibold text-veda-text"
        : "border-transparent bg-transparent font-medium text-veda-muted hover:border-veda-border hover:bg-veda-surface-tint hover:text-veda-text"
    }`;

  const checkboxIconClass = (isSelected) =>
    `flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
      isSelected
        ? "border-veda-primary bg-veda-primary text-veda-text"
        : "border-veda-border bg-veda-surface"
    }`;

  return (
    <div>
      {/* Search: Always visible */}
      <div className="pb-4">
        <label
          htmlFor={searchInputId}
          className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-veda-primary"
        >
          Search Pujas
        </label>

        <form onSubmit={(e) => e.preventDefault()} className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-veda-muted"
          />

          <input
            id={searchInputId}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search deity, puja or purpose..."
            aria-label="Search Puja services"
            className="h-10 w-full rounded-xl border border-veda-border bg-veda-surface pl-9 pr-9 text-[12.5px] text-veda-text outline-none transition placeholder:text-veda-muted/65 hover:border-veda-primary/60 focus:border-veda-primary focus:ring-2 focus:ring-veda-focus/20"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-veda-muted transition hover:bg-veda-surface-tint hover:text-veda-text"
            >
              <X size={13} />
            </button>
          )}
        </form>
      </div>

      {/* Purpose & Intention Accordion */}
      {purposeOptions.length > 0 && (
        <details className={accordionClass} open>
          <summary className={summaryClass}>
            <span className="flex min-w-0 items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-veda-text">
                Purpose &amp; Intention
              </span>

              {selectedPurpose !== "All Purposes" && (
                <span className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-veda-primary/15 px-1.5 text-[10px] font-bold text-veda-primary">
                  1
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
            role="radiogroup"
            aria-label="Purpose and intention filters"
          >
            {purposeOptions.map((opt) => {
              const isAll = opt.slug === "All Purposes";
              const isSelected = selectedPurpose === opt.slug;
              const nextValue =
                !isAll && isSelected ? "All Purposes" : opt.slug;

              return (
                <button
                  key={opt.slug}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedPurpose(nextValue)}
                  className={checkboxClass(isSelected)}
                >
                  <span className={checkboxIconClass(isSelected)}>
                    {isSelected && <Check size={11} strokeWidth={3} />}
                  </span>

                  <span className="min-w-0 flex-1 leading-snug">
                    {opt.name}
                  </span>
                </button>
              );
            })}
          </div>
        </details>
      )}

      {/* Duration Accordion */}
      <details className={accordionClass} open>
        <summary className={summaryClass}>
          <span className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-veda-text">
              Duration
            </span>

            {selectedDuration !== "All Durations" && (
              <span className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-veda-primary/15 px-1.5 text-[10px] font-bold text-veda-primary">
                1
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
          role="radiogroup"
          aria-label="Duration filters"
        >
          {PUJA_DURATIONS.map((opt) => {
            const isAll = opt.value === "All Durations";
            const isSelected = selectedDuration === opt.value;
            const nextValue =
              !isAll && isSelected ? "All Durations" : opt.value;

            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedDuration(nextValue)}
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

      {/* Participation Mode Accordion */}
      {setSelectedMode && (
        <details className={accordionClass} open>
          <summary className={summaryClass}>
            <span className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-veda-text">
                Mode
              </span>

              {selectedMode !== "All Modes" && (
                <span className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-veda-primary/15 px-1.5 text-[10px] font-bold text-veda-primary">
                  1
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
            role="radiogroup"
            aria-label="Participation mode filters"
          >
            {PUJA_MODES.map((opt) => {
              const isAll = opt.value === "All Modes";
              const isSelected = selectedMode === opt.value;
              const nextValue = !isAll && isSelected ? "All Modes" : opt.value;

              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedMode(nextValue)}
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
      )}

      {/* Featured Toggle Section */}
      {setIsFeaturedOnly && (
        <div className="border-b border-veda-border/80 py-3.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={isFeaturedOnly}
            onClick={() => setIsFeaturedOnly(!isFeaturedOnly)}
            className={checkboxClass(isFeaturedOnly)}
          >
            <span className={checkboxIconClass(isFeaturedOnly)}>
              {isFeaturedOnly && <Check size={11} strokeWidth={3} />}
            </span>
            <span className="flex-1">Featured Ceremonies Only</span>
          </button>
        </div>
      )}

      {/* Sort By Accordion */}
      <details className={accordionClass} open>
        <summary className={summaryClass}>
          <span className="flex min-w-0 items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-veda-text">
              Sort By
            </span>

            {selectedSort !== "featured" && (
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
            Sort Puja services
          </label>

          <select
            id={sortSelectId}
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            aria-label="Sort Puja services"
            className="h-10 w-full cursor-pointer rounded-xl border border-veda-border bg-veda-surface px-3 text-[12.5px] font-medium text-veda-text outline-none transition hover:border-veda-primary/60 focus:border-veda-primary focus:ring-2 focus:ring-veda-focus/20"
          >
            {PUJA_SORT_OPTIONS.map((opt) => (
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

export default PujaServiceFilters;
