import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, AlertCircle } from "lucide-react";
import upcomingPujaService from "../../../services/upcomingPujaService";
import PujaListingHero from "../components/PujaListingHero";
import NextUpcomingPujaSpotlight from "../components/NextUpcomingPujaSpotlight";
import UpcomingPujaDiscovery from "../components/UpcomingPujaDiscovery";
import UpcomingPujaCard from "../components/UpcomingPujaCard";
import FeaturedUpcomingPuja from "../components/FeaturedUpcomingPuja";
import UpcomingPujaCalendar from "../components/UpcomingPujaCalendar";
import PujaByOccasion from "../components/PujaByOccasion";
import WhyBookWithVedaStructure from "../components/WhyBookWithVedaStructure";
import UpcomingPujaHowItWorks from "../components/UpcomingPujaHowItWorks";
import UpcomingPujaKashiSpecial from "../components/UpcomingPujaKashiSpecial";
import UpcomingSpecialEvents from "../components/UpcomingSpecialEvents";
import UpcomingPujaFAQ from "../components/UpcomingPujaFAQ";
import UpcomingPujaFinalCta from "../components/UpcomingPujaFinalCta";

const PujaListing = () => {
  const [pujas, setPujas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPurpose, setSelectedPurpose] = useState("All");

  const loadPujas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await upcomingPujaService.getUpcomingPujas();
      setPujas(data);
    } catch (err) {
      console.error("Failed to load upcoming pujas:", err);
      setError("Unable to load upcoming ceremonies. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPujas();
  }, [loadPujas]);

  const handleResetFilters = () => {
    setSelectedPurpose("All");
  };

  // Filter and sort items chronologically strictly by startDateTime
  const filteredPujas = useMemo(() => {
    const list = Array.isArray(pujas) ? pujas : [];
    return list.filter((puja) => {
      // Purpose In-Page Filter
      if (selectedPurpose !== "All") {
        const matchesPurpose =
          puja.purposeCategory === selectedPurpose ||
          (Array.isArray(puja.purposeCategories) && puja.purposeCategories.includes(selectedPurpose));
        if (!matchesPurpose) return false;
      }

      return true;
    }).sort((a, b) => {
      const timeA = a.startDateTime ? new Date(a.startDateTime).getTime() : new Date(a.date).getTime();
      const timeB = b.startDateTime ? new Date(b.startDateTime).getTime() : new Date(b.date).getTime();
      return timeA - timeB;
    });
  }, [pujas, selectedPurpose]);

  // Primary view: exactly the top 3 cards for the main page
  const displayedPujas = filteredPujas.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#fffaf0] pb-24">
      {/* =========================================================
          SECTION 1: HERO (KASHI EDITORIAL SPLIT)
      ========================================================== */}
      <PujaListingHero />

      {/* =========================================================
          SECTION 2: NEXT UPCOMING PUJA SPOTLIGHT & DYNAMIC COUNTDOWN
      ========================================================== */}
      <NextUpcomingPujaSpotlight pujas={pujas} />

      {/* =========================================================
          MAIN CONTENT AREA: DISCOVERY & MAIN CEREMONY CARDS
      ========================================================== */}
      <div id="puja-list" className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8 xl:px-10">
        
        {/* SECTION 3: FILTER / DISCOVERY BAR */}
        <UpcomingPujaDiscovery
          selectedPurpose={selectedPurpose}
          onSelectPurpose={(pur) => setSelectedPurpose(pur)}
          onResetFilters={handleResetFilters}
          totalResults={filteredPujas.length}
        />

        {/* SECTION 4: UPCOMING SACRED CEREMONIES (HEADING & 3-CARD MAIN GRID) */}
        <div id="upcoming-ceremonies" className="mt-8 mb-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#b36c1e]">
            <Sparkles size={12} className="text-[#c77722]" />
            <span>Vedic Ritual Schedule</span>
          </div>
          <h2 className="font-serif text-[28px] font-bold text-[#2b241d] sm:text-[34px]">
            Upcoming Sacred Ceremonies
          </h2>
          <p className="max-w-[720px] text-[14.5px] leading-relaxed text-[#6b5d4e]">
            Participate in carefully scheduled Vedic rituals conducted in Kashi and other sacred locations.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-[24px] border border-[#ebdcc4] bg-[#fffdfa] p-6 shadow-xs animate-pulse"
              >
                <div className="h-[200px] w-full rounded-2xl bg-[#ebdcc4]/40 mb-4" />
                <div className="h-4 w-1/3 bg-[#ebdcc4]/40 rounded mb-2" />
                <div className="h-6 w-3/4 bg-[#ebdcc4]/50 rounded mb-2" />
                <div className="h-4 w-1/2 bg-[#ebdcc4]/40 rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="rounded-[28px] border border-[#ebdcc4] bg-[#fffdfa] p-12 text-center shadow-xs">
            <AlertCircle size={36} className="mx-auto text-[#c77722] mb-3" />
            <h3 className="font-serif text-[22px] font-bold text-[#2b241d]">
              {error}
            </h3>
            <p className="mt-2 text-[14px] text-[#75695c]">
              Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={loadPujas}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#eab12c] px-7 py-3 text-[13.5px] font-bold text-[#1c1308] shadow-[0_4px_14px_rgba(234,177,44,0.3)] transition-all hover:bg-[#dda018] cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : filteredPujas.length > 0 ? (
          /* Ceremonies Grid (Desktop: exactly 3 cards per row, Tablet: 2, Mobile: 1) */
          <div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-7">
              {displayedPujas.map((puja) => (
                <UpcomingPujaCard key={puja.id} puja={puja} />
              ))}
            </div>

            {/* View All Button navigating to /puja/upcoming/all (when results exceed 3) */}
            {filteredPujas.length > 3 && (
              <div className="mt-10 text-center">
                <Link
                  to="/yagya-puja/puja/upcoming/all"
                  aria-label={`View all ${filteredPujas.length} upcoming ceremonies`}
                  className="group inline-flex items-center gap-2 rounded-full border border-[#ebdcc4] bg-[#fffdfa] px-8 py-3.5 text-[13.5px] font-bold text-[#2b241d] shadow-2xs transition-all duration-200 hover:border-[#c77722] hover:bg-[#fffaf0] hover:text-[#c77722] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#eab12c]"
                >
                  <span>View All ({filteredPujas.length}) Upcoming Ceremonies</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            )}
          </div>
        ) : (
          /* Graceful Empty State */
          <div className="rounded-[28px] border border-[#ebdcc4] bg-[#fffdfa] p-12 text-center shadow-xs">
            <h3 className="font-serif text-[22px] font-bold text-[#2b241d]">
              No upcoming ceremonies found for this selection
            </h3>
            <p className="mt-2 text-[14px] text-[#75695c]">
              Try selecting &ldquo;All&rdquo; or adjusting your category and purpose filters to discover more Vedic rituals.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#eab12c] px-7 py-3 text-[13.5px] font-bold text-[#1c1308] shadow-[0_4px_14px_rgba(234,177,44,0.3)] transition-all hover:bg-[#dda018] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* =========================================================
            SECTION 6: FEATURED UPCOMING PUJA (FLAGSHIP SPOTLIGHT)
        ========================================================== */}
        <FeaturedUpcomingPuja pujas={pujas} />

        {/* =========================================================
            SECTION 7: UPCOMING PUJA CALENDAR & PURPOSE DIRECTORY
        ========================================================== */}
        <UpcomingPujaCalendar
          selectedPurpose={selectedPurpose}
          onSelectPurpose={(purpose) => setSelectedPurpose(purpose)}
          pujas={pujas}
        />

        {/* =========================================================
            SECTION 9: PUJA BY OCCASION (PHASE 7)
        ========================================================== */}
        <PujaByOccasion pujas={pujas} />

        {/* =========================================================
            SECTION 10: WHY BOOK WITH VEDA STRUCTURE
        ========================================================== */}
        <WhyBookWithVedaStructure />

        {/* =========================================================
            SECTION 11: HOW IT WORKS
        ========================================================== */}
        <UpcomingPujaHowItWorks />

        {/* =========================================================
            SECTION 12: KASHI SPECIAL
        ========================================================== */}
        <UpcomingPujaKashiSpecial />

        {/* =========================================================
            SECTION 13: UPCOMING SPECIAL EVENTS (PHASE 8)
        ========================================================== */}
        <UpcomingSpecialEvents pujas={pujas} />

        {/* =========================================================
            SECTION 11: UPCOMING PUJA FAQ (PHASE 9)
        ========================================================== */}
        <UpcomingPujaFAQ />

        {/* =========================================================
            SECTION 12: UPCOMING PUJA FINAL CTA (PHASE 10)
        ========================================================== */}
        <UpcomingPujaFinalCta />

      </div>
    </div>
  );
};

export default PujaListing;
