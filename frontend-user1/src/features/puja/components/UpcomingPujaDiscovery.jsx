import { Sparkles, X } from "lucide-react";

const PURPOSES = [
  "All",
  "Protection",
  "Health",
  "Prosperity",
  "Marriage",
  "Peace",
  "Spiritual Growth",
  "Family",
];

const UpcomingPujaDiscovery = ({
  selectedPurpose,
  onSelectPurpose,
  onResetFilters,
  totalResults,
}) => {
  const isFilterActive = selectedPurpose !== "All";

  return (
    <section aria-label="Upcoming Puja Discovery & Filters" className="mb-10 space-y-5">

      {/* ── Section Header ── */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#b36c1e]">
            Discovery &amp; Filtering
          </span>
          <h2 className="font-serif text-[26px] font-bold text-[#2b241d] sm:text-[30px]">
            Upcoming Puja
          </h2>
        </div>

        {/* Clear Filters Button (Active when in-page purpose filter is set) */}
        {isFilterActive && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#ebdcc4] bg-[#fffdfa] px-3.5 py-1.5 text-[12px] font-semibold text-[#c77722] shadow-2xs transition-colors hover:border-[#c77722] hover:bg-[#fffaf0] sm:self-auto cursor-pointer"
          >
            <X size={13} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* ── Discovery & Filters Container: Full-Width Purpose Filter ── */}
      <div className="rounded-[20px] sm:rounded-[22px] border border-[#ebdcc4] bg-[#fffdfa] p-4.5 sm:p-5 lg:p-6 shadow-[0_4px_20px_rgba(43,36,29,0.035)]">
        <div className="w-full">
          <div className="mb-3 flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-bold uppercase tracking-wider text-[#75695c]">
            <Sparkles size={13} className="text-[#c77722]" />
            <span>Filter by Purpose</span>
          </div>

          {/* Purpose filter pills: scrollable on mobile, wrap cleanly across full width on desktop */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
            {PURPOSES.map((purpose) => {
              const isSelected = selectedPurpose === purpose;
              return (
                <button
                  key={purpose}
                  type="button"
                  onClick={() => onSelectPurpose(purpose)}
                  className={`inline-flex shrink-0 items-center justify-center rounded-full px-3.5 py-1.5 text-[12px] sm:text-[12.5px] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4872b] cursor-pointer ${
                    isSelected
                      ? "bg-[#2b241d] text-[#f5ce6f] shadow-xs font-semibold"
                      : "border border-[#ebdcc4] bg-[#fffaf0] text-[#685c4f] font-medium hover:border-[#c77722] hover:bg-[#fffdfa] hover:text-[#2b241d]"
                  }`}
                >
                  <span>{purpose}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Active Filters Summary Bar ── */}
      <div className="flex items-center justify-between text-[13px] text-[#75695c]">
        <div>
          Showing <strong className="text-[#2b241d]">{totalResults}</strong> upcoming sacred ceremonies
          {isFilterActive && (
            <span className="ml-1 font-semibold text-[#b36c1e]">for {selectedPurpose}</span>
          )}
        </div>
        {isFilterActive && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-[12px] font-semibold text-[#c77722] hover:underline cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

    </section>
  );
};

export default UpcomingPujaDiscovery;
