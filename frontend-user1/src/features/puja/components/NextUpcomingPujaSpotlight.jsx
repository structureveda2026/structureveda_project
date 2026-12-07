import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  ShieldCheck,
} from "lucide-react";
import { getNextUpcomingPujas, PUJA_LIST } from "../data/pujaData";
import defaultPujaImg from "../../../assets/images/puja-kashi.jpg";

const getStatusBadge = (status) => {
  switch (status) {
    case "Filling Fast":
      return {
        bg: "bg-[#241709]/92 border-amber-500/40 text-[#fcd34d]",
        dot: "bg-amber-400",
        label: "Filling Fast",
      };
    case "Almost Full":
      return {
        bg: "bg-[#251014]/92 border-rose-500/40 text-[#fda4af]",
        dot: "bg-rose-400",
        label: "Almost Full",
      };
    case "Booking Closed":
      return {
        bg: "bg-[#1c1917]/92 border-stone-600/40 text-[#d6d3d1]",
        dot: "bg-stone-400",
        label: "Booking Closed",
      };
    case "Coming Soon":
      return {
        bg: "bg-[#1f190e]/92 border-veda-secondary/40 text-veda-secondary",
        dot: "bg-veda-primary",
        label: "Coming Soon",
      };
    case "Booking Open":
    default:
      return {
        bg: "bg-[#111f15]/92 border-emerald-500/40 text-[#6ee7b7]",
        dot: "bg-emerald-400",
        label: "Booking Open",
      };
  }
};

/**
 * Compact, editorial inline countdown module.
 */
const CompactCountdown = ({ targetDateTime }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const target = new Date(targetDateTime).getTime();

    const tick = () => {
      const diff = Math.max(target - Date.now(), 0);
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [targetDateTime]);

  const units = [
    { value: timeLeft.days, label: "Days" },
    { value: timeLeft.hours, label: "Hours" },
    { value: timeLeft.minutes, label: "Min" },
    { value: timeLeft.seconds, label: "Sec" },
  ];

  return (
    <div className="flex items-center gap-1 sm:gap-1.5">
      {units.map((unit, idx) => (
        <div key={unit.label} className="flex items-center gap-1 sm:gap-1.5">
          <div className="flex w-[42px] sm:w-[46px] lg:w-[44px] xl:w-[48px] flex-col items-center rounded-xl border border-veda-border bg-veda-surface-tint py-1.5 text-center shadow-2xs">
            <span className="font-serif text-[17px] sm:text-[18px] lg:text-[18px] xl:text-[19px] font-bold leading-none text-veda-text">
              {String(unit.value).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[8px] sm:text-[8.5px] font-semibold uppercase tracking-wider text-veda-muted">
              {unit.label}
            </span>
          </div>
          {idx < units.length - 1 && (
            <span className="text-[13px] font-bold text-veda-border">:</span>
          )}
        </div>
      ))}
    </div>
  );
};

/**
 * Next Upcoming Puja Spotlight Carousel
 * Responsive horizontal banner with:
 * - Outside flanking arrows
 * - Responsive 4-column layout guaranteeing zero clipping on any screen width
 * - Clickable carousel dots below
 * - Auto-rotation with hover/focus pause
 */
const NextUpcomingPujaSpotlight = ({ pujas }) => {
  const upcomingEvents = useMemo(() => {
    if (Array.isArray(pujas)) {
      const now = Date.now();
      return [...pujas]
        .filter((p) => !p.startDateTime || new Date(p.startDateTime).getTime() > now)
        .sort((a, b) => {
          const timeA = a.startDateTime ? new Date(a.startDateTime).getTime() : 0;
          const timeB = b.startDateTime ? new Date(b.startDateTime).getTime() : 0;
          return timeA - timeB;
        })
        .slice(0, 5);
    }
    const list = getNextUpcomingPujas(5);
    return list.length > 0 ? list : PUJA_LIST.slice(0, 5);
  }, [pujas]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentEvent = upcomingEvents[currentIndex] || upcomingEvents[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? upcomingEvents.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === upcomingEvents.length - 1 ? 0 : prev + 1));
  };

  const handleSelectEvent = (idx) => {
    setCurrentIndex(idx);
  };

  // Auto-rotation every 5 seconds (pauses on hover/focus and respects prefers-reduced-motion)
  useEffect(() => {
    if (isPaused || !currentEvent || upcomingEvents.length <= 1) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === upcomingEvents.length - 1 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(timer);
  }, [isPaused, upcomingEvents.length, currentIndex, currentEvent]);

  // Early return must only occur AFTER all hooks have executed unconditionally
  if (!currentEvent) return null;

  const statusConfig = getStatusBadge(currentEvent.bookingStatus);
  const isBookable =
    currentEvent.bookingStatus !== "Booking Closed" &&
    currentEvent.bookingStatus !== "Coming Soon";

  return (
    <section
      id="next-upcoming-puja"
      aria-label="Next Upcoming Puja Spotlight"
      className="relative mx-auto max-w-[1360px] px-4 pt-8 pb-10 sm:px-6 lg:px-8"
    >
      {/* Component Scoped Styles */}
      <style>{`
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        @keyframes spotlightFadeIn {
          from {
            opacity: 0.7;
            transform: translateX(6px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .spotlight-animate-enter {
          animation: spotlightFadeIn 450ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .spotlight-animate-enter {
            animation: none;
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      {/* ── Header: Eyebrow + Counter ── */}
      <div className="mb-3.5 flex items-center justify-between">
        <div className="inline-flex items-center gap-2">
          <Flame size={15} className="text-veda-primary" />
          <span className="text-[11.5px] font-bold uppercase tracking-[0.25em] text-veda-warning">
            Next Upcoming Puja
          </span>
        </div>

        {upcomingEvents.length > 1 && (
          <span className="text-[12.5px] font-bold text-veda-muted">
            <span className="text-veda-text">{currentIndex + 1}</span> of {upcomingEvents.length}
          </span>
        )}
      </div>

      {/* ── Quick Multi-Event Pill Selector (Explore Upcoming) ── */}
      {upcomingEvents.length > 1 && (
        <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-veda-muted">
            Explore Upcoming:
          </span>
          {upcomingEvents.map((event, idx) => (
            <button
              key={event.id}
              type="button"
              onClick={() => handleSelectEvent(idx)}
              aria-current={idx === currentIndex ? "true" : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-all cursor-pointer ${
                idx === currentIndex
                  ? "bg-veda-text text-veda-secondary shadow-2xs"
                  : "border border-veda-border bg-veda-surface-tint text-veda-muted hover:border-veda-primary hover:text-veda-text"
              }`}
            >
              <span className="max-w-[130px] truncate sm:max-w-[190px]">{event.name}</span>
              <span className="text-[10.5px] opacity-80">{event.date?.slice(5)}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Carousel Wrapper with Desktop Flanking Arrows (Outside Card) ── */}
      <div className="relative flex items-center justify-center">
        
        {/* Desktop Left Carousel Arrow */}
        {upcomingEvents.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous upcoming puja"
            className="hidden lg:flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-veda-border bg-veda-surface text-veda-text shadow-sm transition-all duration-200 hover:scale-105 hover:border-veda-primary hover:bg-veda-primary hover:text-veda-text focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer mr-3 xl:mr-4"
          >
            <ChevronLeft size={18} />
          </button>
        )}

        {/* Spotlight Banner Card - No overflow-hidden on card parent to prevent clipping */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className="flex-1 min-w-0 rounded-[20px] border border-veda-border bg-veda-surface shadow-[0_8px_28px_rgba(43,36,29,0.06)] transition-all duration-300"
        >
          <div
            key={currentEvent.id}
            className="spotlight-animate-enter flex flex-col lg:flex-row lg:items-stretch w-full"
          >
            {/* Column 1: Image Area with Category & Status Badges */}
            <div className="relative aspect-[16/10] sm:aspect-[21/9] lg:aspect-auto w-full lg:w-[210px] xl:w-[230px] shrink-0 rounded-t-[19px] lg:rounded-l-[19px] lg:rounded-tr-none overflow-hidden">
              <img
                src={currentEvent.image}
                alt={currentEvent.name}
                className="h-full w-full object-cover"
                loading="eager"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = defaultPujaImg;
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              
              {/* Category Badge near Top-Left */}
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#1f160e]/80 px-2.5 py-1 text-[10.5px] font-semibold text-veda-secondary backdrop-blur-md shadow-xs">
                <Sparkles size={10} className="text-veda-primary" />
                <span>{currentEvent.category || currentEvent.occasion || "Puja"}</span>
              </span>

              {/* Status Badge near Bottom-Left */}
              <span
                className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold backdrop-blur-md shadow-xs ${statusConfig.bg}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot} animate-pulse`} />
                <span>{statusConfig.label}</span>
              </span>
            </div>

            {/* Column 2: Event Information (Title, Purpose, Date, Location) - Flexible Width with min-w-0 */}
            <div className="flex flex-1 min-w-0 flex-col justify-center border-b border-veda-border/80 p-5 sm:p-6 lg:border-b-0 lg:border-r lg:p-5 xl:p-6">
              <Link
                to={`/yagya-puja/puja/upcoming/${currentEvent.slug}`}
                className="font-serif text-[18px] sm:text-[20px] lg:text-[20px] xl:text-[22px] font-bold leading-snug text-veda-text transition-colors hover:text-veda-warning line-clamp-2"
              >
                {currentEvent.name}
              </Link>

              <div className="mt-1.5 flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-medium text-veda-muted">
                <Sparkles size={12} className="shrink-0 text-veda-primary" />
                <span className="truncate">{currentEvent.purpose}</span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px] sm:text-[12px] font-semibold text-veda-muted">
                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <Calendar size={13} className="text-veda-primary shrink-0" />
                  <span>{currentEvent.formattedDate}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 min-w-0">
                  <MapPin size={13} className="text-veda-primary shrink-0" />
                  <span className="truncate max-w-[150px]">{currentEvent.location}</span>
                </div>
              </div>
            </div>

            {/* Column 3: Countdown Module - Controlled Width */}
            <div className="flex shrink-0 flex-col justify-center border-b border-veda-border/80 p-5 sm:p-6 lg:border-b-0 lg:border-r lg:px-4 xl:px-6 lg:py-5">
              <span className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-veda-muted">
                STARTS IN
              </span>
              <CompactCountdown targetDateTime={currentEvent.startDateTime} />
            </div>

            {/* Column 4: Price + CTA + Security Notice - Completely Visible Without Clipping */}
            <div className="flex shrink-0 flex-col justify-center items-start sm:items-end lg:items-center gap-2.5 p-5 sm:p-6 lg:px-3 xl:px-4 lg:py-5 lg:w-[245px] xl:w-[255px] rounded-b-[19px] lg:rounded-r-[19px] lg:rounded-bl-none">
              {/* Price */}
              <div className="text-left sm:text-right lg:text-center">
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-veda-muted">
                  From
                </span>
                <span className="font-serif text-[24px] sm:text-[26px] lg:text-[28px] font-bold leading-tight text-veda-text">
                  {currentEvent.formattedPrice}
                </span>
              </div>

              {/* Action CTA Button - Single Line, Fits Column Fully and Never Wraps or Overflows */}
              <div className="w-full sm:w-auto lg:w-full flex justify-start sm:justify-end lg:justify-center">
                {isBookable ? (
                  <Link
                    to={`/yagya-puja/puja/upcoming/${currentEvent.slug}`}
                    className="group inline-flex w-full sm:w-auto lg:w-full max-w-[220px] items-center justify-center flex-nowrap whitespace-nowrap gap-2 rounded-full bg-veda-primary px-5 py-2.5 text-[12px] xl:text-[12.5px] font-bold uppercase tracking-wider text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.3)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_18px_rgba(252,163,18,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus text-center"
                  >
                    <span className="whitespace-nowrap">Book Your Sankalp</span>
                    <ArrowRight
                      size={14}
                      className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>
                ) : currentEvent.bookingStatus === "Coming Soon" ? (
                  <Link
                    to={`/yagya-puja/puja/upcoming/${currentEvent.slug}`}
                    className="inline-flex w-full sm:w-auto lg:w-full max-w-[220px] items-center justify-center flex-nowrap whitespace-nowrap gap-2 rounded-full border border-veda-primary bg-veda-surface px-5 py-2.5 text-[12px] font-bold text-veda-warning shadow-2xs transition-colors hover:bg-veda-surface-tint text-center"
                  >
                    <span className="whitespace-nowrap">Notify Me</span>
                    <ArrowRight size={14} className="shrink-0" />
                  </Link>
                ) : (
                  <span className="inline-flex w-full sm:w-auto lg:w-full max-w-[220px] cursor-not-allowed items-center justify-center flex-nowrap whitespace-nowrap rounded-full border border-veda-border bg-veda-surface-tint px-5 py-2.5 text-[12px] font-bold text-veda-muted text-center">
                    Booking Closed
                  </span>
                )}
              </div>

              {/* Secure Transaction Notice */}
              {isBookable && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-veda-muted">
                  <ShieldCheck size={11} className="text-veda-primary shrink-0" />
                  <span>Secure Transaction</span>
                </span>
              )}
            </div>

          </div>
        </div>

        {/* Desktop Right Carousel Arrow */}
        {upcomingEvents.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next upcoming puja"
            className="hidden lg:flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-veda-border bg-veda-surface text-veda-text shadow-sm transition-all duration-200 hover:scale-105 hover:border-veda-primary hover:bg-veda-primary hover:text-veda-text focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer ml-3 xl:ml-4"
          >
            <ChevronRight size={18} />
          </button>
        )}

      </div>

      {/* ── Carousel Dot Indicators (Below the Banner) ── */}
      {upcomingEvents.length > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          {/* Mobile Left Arrow Button */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous upcoming puja"
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-text shadow-2xs transition-all hover:bg-veda-primary hover:border-veda-primary cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>

          {/* Dots Indicator */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Carousel slide indicator">
            {upcomingEvents.map((event, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={event.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to slide ${idx + 1}: ${event.name}`}
                  onClick={() => handleSelectEvent(idx)}
                  className={`transition-all duration-300 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus ${
                    isActive
                      ? "h-2.5 w-7 bg-veda-primary shadow-xs"
                      : "h-2.5 w-2.5 bg-veda-border hover:bg-veda-primary/60"
                  }`}
                />
              );
            })}
          </div>

          {/* Mobile Right Arrow Button */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next upcoming puja"
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-text shadow-2xs transition-all hover:bg-veda-primary hover:border-veda-primary cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

    </section>
  );
};

export default NextUpcomingPujaSpotlight;