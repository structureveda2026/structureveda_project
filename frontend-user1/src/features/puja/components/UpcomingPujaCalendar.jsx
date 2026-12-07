import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { PUJA_LIST, getPujasByDate } from "../data/pujaData";
import defaultPujaImg from "../../../assets/images/puja-kashi.jpg";
import PujaByPurpose from "./PujaByPurpose";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Format year, monthIndex (0-11), and day into canonical ISO string YYYY-MM-DD.
 * Strictly string-based to prevent any client-side timezone shifting.
 */
const formatISODate = (year, monthIndex, day) => {
  const y = String(year);
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

/**
 * Extract 12-hour time string from ISO startDateTime safely without timezone shifting
 * Example: "2026-09-12T07:00:00+05:30" -> "07:00 AM IST"
 */
const formatEventTime = (startDateTime) => {
  if (!startDateTime || !startDateTime.includes("T")) return null;
  const timePart = startDateTime.split("T")[1];
  const [hhStr, mmStr] = timePart.split(":");
  let hh = parseInt(hhStr, 10);
  const mm = mmStr || "00";
  const ampm = hh >= 12 ? "PM" : "AM";
  hh = hh % 12 || 12;
  return `${String(hh).padStart(2, "0")}:${mm} ${ampm} IST`;
};

/**
 * Dynamically resolves the initial calendar month from the earliest upcoming event.
 * Never hardcodes September 2026.
 */
const getInitialCalendarState = () => {
  const now = Date.now();
  const futureEvents = PUJA_LIST
    .filter((p) => p.startDateTime && new Date(p.startDateTime).getTime() > now)
    .sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));

  if (futureEvents.length > 0) {
    const earliest = futureEvents[0];
    const [yStr, mStr] = earliest.date.split("-");
    const year = parseInt(yStr, 10);
    const monthIndex = parseInt(mStr, 10) - 1;
    return {
      year,
      monthIndex,
      selectedDate: earliest.date,
    };
  }

  const d = new Date();
  const year = d.getFullYear();
  const monthIndex = d.getMonth();
  return {
    year,
    monthIndex,
    selectedDate: formatISODate(year, monthIndex, d.getDate()),
  };
};

/**
 * Status styling mapper with reliable dark-tinted backing surfaces for strong contrast.
 */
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

const UpcomingPujaCalendar = ({ selectedPurpose, onSelectPurpose, pujas = null }) => {
  const activeList = useMemo(() => {
    return Array.isArray(pujas) ? pujas : PUJA_LIST;
  }, [pujas]);

  const [{ year, monthIndex, selectedDate }, setCalendarState] = useState(() => {
    return getInitialCalendarState();
  });

  // When dynamic pujas change, center calendar on the earliest scheduled ceremony
  useEffect(() => {
    if (Array.isArray(pujas) && pujas.length > 0) {
      const now = Date.now();
      const futureEvents = [...pujas]
        .filter((p) => p.startDateTime && new Date(p.startDateTime).getTime() > now)
        .sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));

      if (futureEvents.length > 0) {
        const earliest = futureEvents[0];
        const datePart = (earliest.ceremonyDate || earliest.date || "").slice(0, 10);
        if (datePart && datePart.includes("-")) {
          const [yStr, mStr] = datePart.split("-");
          setCalendarState({
            year: parseInt(yStr, 10),
            monthIndex: parseInt(mStr, 10) - 1,
            selectedDate: datePart,
          });
        }
      }
    }
  }, [pujas]);

  // Calculate calendar grid days for current viewed month
  const calendarGrid = useMemo(() => {
    const now = Date.now();
    const totalDays = new Date(year, monthIndex + 1, 0).getDate();
    const firstDayIndex = new Date(year, monthIndex, 1).getDay();

    const cells = [];

    // Empty lead cells
    for (let i = 0; i < firstDayIndex; i++) {
      cells.push({ isCurrentMonth: false, key: `lead-${i}` });
    }

    // Days in current month
    for (let day = 1; day <= totalDays; day++) {
      const isoDate = formatISODate(year, monthIndex, day);
      const rawEvents = activeList.filter((p) => {
        const d = (p.ceremonyDate || p.date || p.startDateTime || "").slice(0, 10);
        return d === isoDate;
      });
      const upcomingEventsOnDate = rawEvents.filter(
        (p) => !p.startDateTime || new Date(p.startDateTime).getTime() > now
      );

      cells.push({
        isCurrentMonth: true,
        day,
        isoDate,
        hasEvents: upcomingEventsOnDate.length > 0,
        eventCount: upcomingEventsOnDate.length,
        key: isoDate,
      });
    }

    return cells;
  }, [year, monthIndex, activeList]);

  // Month navigation: update currentMonth and auto-select first scheduled ceremony in new month
  const handlePrevMonth = () => {
    setCalendarState((prev) => {
      let nextMonth = prev.monthIndex - 1;
      let nextYear = prev.year;
      if (nextMonth < 0) {
        nextMonth = 11;
        nextYear -= 1;
      }

      const now = Date.now();
      const targetPrefix = `${nextYear}-${String(nextMonth + 1).padStart(2, "0")}`;
      const monthEvents = activeList
        .filter((p) => {
          const d = (p.ceremonyDate || p.date || p.startDateTime || "").slice(0, 10);
          return (
            d.startsWith(targetPrefix) &&
            (!p.startDateTime || new Date(p.startDateTime).getTime() > now)
          );
        })
        .sort((a, b) => (a.ceremonyDate || a.date || "").localeCompare(b.ceremonyDate || b.date || ""));

      const newSelectedDate = monthEvents.length > 0 ? (monthEvents[0].ceremonyDate || monthEvents[0].date) : null;
      return { year: nextYear, monthIndex: nextMonth, selectedDate: newSelectedDate };
    });
  };

  const handleNextMonth = () => {
    setCalendarState((prev) => {
      let nextMonth = prev.monthIndex + 1;
      let nextYear = prev.year;
      if (nextMonth > 11) {
        nextMonth = 0;
        nextYear += 1;
      }

      const now = Date.now();
      const targetPrefix = `${nextYear}-${String(nextMonth + 1).padStart(2, "0")}`;
      const monthEvents = activeList
        .filter((p) => {
          const d = (p.ceremonyDate || p.date || p.startDateTime || "").slice(0, 10);
          return (
            d.startsWith(targetPrefix) &&
            (!p.startDateTime || new Date(p.startDateTime).getTime() > now)
          );
        })
        .sort((a, b) => (a.ceremonyDate || a.date || "").localeCompare(b.ceremonyDate || b.date || ""));

      const newSelectedDate = monthEvents.length > 0 ? (monthEvents[0].ceremonyDate || monthEvents[0].date) : null;
      return { year: nextYear, monthIndex: nextMonth, selectedDate: newSelectedDate };
    });
  };

  // Resolve events for the selected date (supports single or multiple events)
  const selectedDateEvents = useMemo(() => {
    if (!selectedDate) return [];
    const now = Date.now();
    return activeList.filter((p) => {
      const d = (p.ceremonyDate || p.date || p.startDateTime || "").slice(0, 10);
      return (
        d === selectedDate &&
        (!p.startDateTime || new Date(p.startDateTime).getTime() > now)
      );
    });
  }, [selectedDate, activeList]);

  // Format selected date for display
  const formattedSelectedDate = useMemo(() => {
    if (!selectedDate) return null;
    const [y, m, d] = selectedDate.split("-").map(Number);
    return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
  }, [selectedDate]);

  return (
    <section
      id="puja-calendar"
      aria-label="Upcoming Puja Calendar"
      className="mt-14 mb-8 sm:mt-16 sm:mb-12"
    >
      {/* ── Section Header ── */}
      <div className="mb-8 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-veda-warning">
          <CalendarIcon size={12} className="text-veda-primary" />
          <span>Vedic Calendar View</span>
        </div>
        <h2 className="font-serif text-[28px] font-bold text-veda-text sm:text-[34px]">
          Upcoming Puja Calendar
        </h2>
        <p className="max-w-[720px] text-[14.5px] leading-relaxed text-veda-muted">
          Explore upcoming sacred ceremonies by date and discover the Puja scheduled in Kashi.
        </p>
      </div>

      {/* ── Main Calendar Container (3-Column Layout on Desktop) ── */}
      <div className="rounded-[24px] border border-veda-border bg-veda-surface p-4 sm:p-5 lg:p-6 shadow-xs">
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-5 xl:gap-6 items-stretch">
          
          {/* =========================================================
              PANEL 1: MONTH-WISE INTERACTIVE CALENDAR GRID (4 cols)
          ========================================================== */}
          <div className="flex flex-col justify-between rounded-[20px] border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-2xs lg:col-span-4 h-full">
            <div>
              {/* 1. Month Navigation Header */}
              <div className="mb-4 flex items-center justify-between border-b border-veda-border pb-3">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="inline-flex items-center gap-1 rounded-[8px] border border-veda-border bg-veda-surface-tint px-2.5 py-1.5 text-[11.5px] font-semibold text-veda-text shadow-2xs transition-all duration-200 hover:border-veda-primary hover:bg-veda-surface hover:text-veda-warning focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>

                <div className="text-center">
                  <span className="font-serif text-[17px] sm:text-[18px] font-bold tracking-wide text-veda-text">
                    {MONTH_NAMES[monthIndex]} {year}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="inline-flex items-center gap-1 rounded-[8px] border border-veda-border bg-veda-surface-tint px-2.5 py-1.5 text-[11.5px] font-semibold text-veda-text shadow-2xs transition-all duration-200 hover:border-veda-primary hover:bg-veda-surface hover:text-veda-warning focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>

              {/* 2. Days of Week Header */}
              <div className="grid grid-cols-7 text-center text-[11px] font-bold uppercase tracking-wider text-veda-muted pb-2">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-0.5">
                    {day}
                  </div>
                ))}
              </div>

              {/* 3. Calendar Day Cells Grid */}
              <div className="grid grid-cols-7 gap-1 pt-1 sm:gap-1.5">
                {calendarGrid.map((cell) => {
                  if (!cell.isCurrentMonth) {
                    return (
                      <div
                        key={cell.key}
                        aria-hidden="true"
                        className="h-8 sm:h-9 rounded-[8px] opacity-10"
                      />
                    );
                  }

                  const isSelected = selectedDate === cell.isoDate;
                  const hasEvents = cell.hasEvents;

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      onClick={() =>
                        setCalendarState((prev) => ({ ...prev, selectedDate: cell.isoDate }))
                      }
                      aria-label={`${cell.day} ${MONTH_NAMES[monthIndex]} ${year}${
                        hasEvents ? ` - ${cell.eventCount} ceremony scheduled` : ""
                      }`}
                      aria-selected={isSelected}
                      className={`relative flex h-8 sm:h-9 flex-col items-center justify-center rounded-[8px] text-[12px] sm:text-[12.5px] font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer ${
                        isSelected
                          ? "bg-veda-text text-veda-secondary shadow-xs scale-[1.03]"
                          : hasEvents
                          ? "border border-veda-primary/80 bg-veda-surface-tint text-veda-text hover:border-veda-primary hover:bg-veda-secondary/25"
                          : "border border-transparent text-veda-muted hover:border-veda-border hover:bg-veda-surface-tint"
                      }`}
                    >
                      <span>{cell.day}</span>

                      {/* Indicator Dot for Scheduled Event(s) */}
                      {hasEvents && (
                        <span
                          className={`h-1.5 w-1.5 rounded-full mt-0.5 ${
                            isSelected ? "bg-veda-primary" : "bg-veda-warning"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Calendar Legend */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t border-veda-border/80 pt-3 text-[11.5px] text-veda-muted">
              <div className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-veda-warning" />
                <span>Ceremony Scheduled</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-veda-text" />
                <span>Selected Date</span>
              </div>
            </div>

          </div>

          {/* =========================================================
              PANEL 2: SELECTED DATE CEREMONY DETAILS (4 cols)
          ========================================================== */}
          <div className="flex flex-col justify-between rounded-[20px] border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-2xs lg:col-span-4 h-full">
            <div>
              {/* Panel Top Heading */}
              <div className="flex items-center justify-between border-b border-veda-border pb-3 mb-3.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-veda-warning">
                  Ceremonies for Date
                </span>
                {formattedSelectedDate && (
                  <span className="text-[12px] font-bold text-veda-text">
                    {formattedSelectedDate}
                  </span>
                )}
              </div>

              {/* Ceremony Event Previews */}
              <div className="space-y-3.5">
                {selectedDateEvents.length > 0 ? (
                  selectedDateEvents.map((event) => {
                    const statusConfig = getStatusBadge(event.bookingStatus);
                    const muhuratTime = formatEventTime(event.startDateTime);
                    const eventImg = event.image || defaultPujaImg;

                    return (
                      <div
                        key={event.id}
                        className="overflow-hidden rounded-[14px] border border-veda-border bg-veda-surface shadow-xs transition-all duration-200 hover:border-veda-primary"
                      >
                        {/* Ceremony Photo with Category & Status Overlay */}
                        <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-[#241a12]">
                          <img
                            src={eventImg}
                            alt={event.name}
                            className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = defaultPujaImg;
                            }}
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25" />

                          {/* Top Category Tag + Status Badge */}
                          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-10">
                            <span className="rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f5eedf]">
                              {event.category || "Sacred Puja"}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-xs ${statusConfig.bg}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
                              <span>{statusConfig.label}</span>
                            </span>
                          </div>

                          {/* Location chip overlay at bottom */}
                          <div className="absolute bottom-2 left-2.5 z-10">
                            <div className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#f5eedf]">
                              <MapPin size={11} className="text-veda-primary" />
                              <span className="truncate max-w-[200px]">{event.location}</span>
                            </div>
                          </div>
                        </div>

                        {/* Content Area */}
                        <div className="p-3.5 sm:p-4">
                          {/* Date & Occasion */}
                          <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-veda-muted">
                            <span className="font-semibold text-veda-warning">
                              {formattedSelectedDate || event.formattedDate}
                            </span>
                            {event.occasion && (
                              <>
                                <span className="text-veda-border" aria-hidden="true">•</span>
                                <span className="text-veda-muted">{event.occasion}</span>
                              </>
                            )}
                          </div>

                          {/* Ceremony Title */}
                          <h4 className="mt-1 font-serif text-[16px] sm:text-[17px] font-bold leading-snug text-veda-text transition-colors hover:text-veda-warning line-clamp-2">
                            <Link to={`/yagya-puja/puja/upcoming/${event.slug}`}>{event.name}</Link>
                          </h4>

                          {/* Muhurat / Timing */}
                          {muhuratTime && (
                            <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-veda-muted">
                              <Clock size={11} className="text-veda-primary shrink-0" />
                              <span>{muhuratTime}</span>
                            </div>
                          )}

                          {/* Purpose */}
                          {event.purpose && (
                            <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-veda-muted">
                              <Sparkles size={11} className="text-veda-primary shrink-0" />
                              <span className="line-clamp-1">{event.purpose}</span>
                            </div>
                          )}

                          {/* Bottom Row: Starting Price + Compact View Puja CTA */}
                          <div className="mt-3 flex items-center justify-between border-t border-veda-border pt-2.5">
                            <div>
                              <span className="block text-[9px] font-bold uppercase tracking-wider text-veda-muted">
                                Starts From
                              </span>
                              <span className="font-serif text-[17px] font-bold text-veda-text">
                                {event.formattedPrice || `₹${event.price}`}
                              </span>
                            </div>

                            <Link
                              to={`/yagya-puja/puja/upcoming/${event.slug}`}
                              className="inline-flex items-center gap-1.5 rounded-[8px] bg-veda-primary px-3.5 py-1.5 text-[12px] font-bold text-veda-text shadow-2xs transition-all duration-200 hover:bg-veda-primary-hover hover:shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                            >
                              <span>View Puja</span>
                              <ArrowRight size={12} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  /* Empty State for Date */
                  <div className="flex flex-col items-center justify-center py-8 px-3 text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-warning">
                      <CalendarIcon size={16} />
                    </div>
                    <h4 className="mt-2.5 font-serif text-[15px] font-bold text-veda-text">
                      No rituals scheduled on this date
                    </h4>
                    <p className="mt-1 text-[12px] text-veda-muted max-w-[220px]">
                      Select a highlighted date with a gold indicator to explore upcoming ceremonies.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Quick Help Note */}
            <div className="mt-4 border-t border-veda-border pt-3 text-[11.5px] text-veda-muted flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-veda-primary shrink-0" />
              <span>All dates reflect authentic Shastric Muhurats in Kashi.</span>
            </div>

          </div>

          {/* =========================================================
              PANEL 3: CHOOSE PUJA BY PURPOSE (4 cols)
          ========================================================== */}
          <div className="lg:col-span-4 h-full">
            <PujaByPurpose
              selectedPurpose={selectedPurpose}
              onSelectPurpose={onSelectPurpose}
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default UpcomingPujaCalendar;
