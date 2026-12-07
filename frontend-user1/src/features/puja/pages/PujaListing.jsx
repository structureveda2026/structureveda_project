import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight } from "lucide-react";
import upcomingPujaService from "../../../services/upcomingPujaService";
import PujaListingHero from "../components/PujaListingHero";
import NextUpcomingPujaSpotlight from "../components/NextUpcomingPujaSpotlight";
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

  // Sort all available API records chronologically by startDateTime / date
  const sortedPujas = useMemo(() => {
    const list = Array.isArray(pujas) ? pujas : [];
    return [...list].sort((a, b) => {
      const timeA = a.startDateTime
        ? new Date(a.startDateTime).getTime()
        : new Date(a.date).getTime();
      const timeB = b.startDateTime
        ? new Date(b.startDateTime).getTime()
        : new Date(b.date).getTime();
      return timeA - timeB;
    });
  }, [pujas]);

  return (
    <div className="min-h-screen bg-veda-surface-tint text-veda-text pb-24">
      {/* =========================================================
          SECTION 1: HERO (KASHI EDITORIAL SPLIT)
      ========================================================== */}
      <PujaListingHero />

      {/* =========================================================
          SECTION 2: NEXT UPCOMING PUJA SPOTLIGHT & DYNAMIC COUNTDOWN
      ========================================================== */}
      <NextUpcomingPujaSpotlight pujas={pujas} />

      {/* =========================================================
          MAIN CONTENT AREA: ALL UPCOMING PUJAS GRID
      ========================================================== */}
      <div id="puja-list" className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8 xl:px-10">

        {/* SECTION 3: ALL UPCOMING PUJAS (CENTERED HEADING & 3-COLUMN GRID) */}
        <div
          id="upcoming-ceremonies"
          className="mx-auto mb-9 max-w-[700px] text-center sm:mb-10"
        >
          <h2 className="font-serif text-[28px] font-bold leading-tight text-veda-text sm:text-[42px] lg:text-[46px]">
            All Upcoming Pujas
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-veda-warning sm:text-[16.5px]">
            Explore upcoming sacred ceremonies and reserve your participation.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-[24px] border border-veda-border bg-veda-surface p-6 shadow-xs animate-pulse"
              >
                <div className="h-[200px] w-full rounded-2xl bg-veda-border/40 mb-4" />
                <div className="h-4 w-1/3 bg-veda-border/40 rounded mb-2" />
                <div className="h-6 w-3/4 bg-veda-border/50 rounded mb-2" />
                <div className="h-4 w-1/2 bg-veda-border/40 rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="rounded-[28px] border border-veda-error/30 bg-veda-surface p-12 text-center shadow-xs">
            <AlertCircle size={36} className="mx-auto text-veda-error mb-3" />
            <h3 className="font-serif text-[22px] font-bold text-veda-text">
              {error}
            </h3>
            <p className="mt-2 text-[14px] text-veda-muted">
              Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={loadPujas}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-veda-primary px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-md transition-all hover:bg-veda-primary-hover cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              Try Again
            </button>
          </div>
        ) : sortedPujas.length > 0 ? (
          /* Maximum 4 Ceremonies in 1 Desktop Row (Tablet: 2, Mobile: 1) */
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-6">
              {sortedPujas.slice(0, 4).map((puja) => (
                <UpcomingPujaCard key={puja.id} puja={puja} />
              ))}
            </div>

            {sortedPujas.length > 4 && (
              <div className="mt-10 flex justify-center">
                <Link
                  to="/yagya-puja/puja/upcoming/all"
                  className="group inline-flex items-center justify-center gap-2 rounded-full border border-veda-secondary/60 bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <span>View All Upcoming Pujas</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            )}
          </>
        ) : (
          /* Graceful Empty State */
          <div className="rounded-[28px] border border-veda-border bg-veda-surface p-12 text-center shadow-xs">
            <h3 className="font-serif text-[22px] font-bold text-veda-text">
              No upcoming Pujas available right now
            </h3>
            <p className="mt-2 text-[14px] text-veda-muted">
              New sacred ceremonies will appear here as soon as they are scheduled.
            </p>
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
