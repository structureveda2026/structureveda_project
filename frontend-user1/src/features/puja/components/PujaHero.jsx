import { useState, useEffect } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  IndianRupee,
  MapPin,
  Star,
} from "lucide-react";
import defaultPujaImg from "../../../assets/images/puja-kashi.jpg";
import { HERO_BOOKED_AVATARS } from "../data/pujaReviewsDemoData";

const HeroAvatar = ({ avatar }) => {
  const [failed, setFailed] = useState(false);

  if (!avatar?.avatarUrl || failed) {
    return (
      <span
        title={avatar.name}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-veda-surface-tint bg-veda-surface-tint font-serif text-[10px] font-bold text-veda-warning shadow-2xs ring-1 ring-veda-border/60"
      >
        {avatar.initials}
      </span>
    );
  }

  return (
    <img
      src={avatar.avatarUrl}
      alt={avatar.name}
      title={avatar.name}
      onError={() => setFailed(true)}
      className="h-7 w-7 rounded-full border-2 border-veda-surface-tint object-cover shadow-2xs ring-1 ring-veda-border/60"
      loading="eager"
    />
  );
};

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const formatCloseDate = (iso) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const PujaHero = ({ puja, onBookClick }) => {
  const images =
    Array.isArray(puja?.images) && puja.images.length > 0
      ? puja.images
      : [puja?.image || defaultPujaImg].filter(Boolean);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const targetTime = puja?.bookingCloseAt
    ? new Date(puja.bookingCloseAt).getTime()
    : NaN;
  const isFutureTarget = !isNaN(targetTime) && targetTime > nowMs;
  const isTimerWindow = isFutureTarget && targetTime - nowMs <= THIRTY_DAYS_MS;

  useEffect(() => {
    if (!isTimerWindow) return;
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [isTimerWindow]);

  let countdown = null;
  if (isFutureTarget) {
    if (isTimerWindow) {
      const diff = Math.max(0, targetTime - nowMs);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      countdown = {
        mode: "timer",
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
      };
    } else {
      countdown = { mode: "date", label: formatCloseDate(puja.bookingCloseAt) };
    }
  }

  if (!puja) return null;

  const safeSlide = currentSlide < images.length ? currentSlide : 0;

  const hasPackages = Array.isArray(puja.packages) && puja.packages.length > 0;
  const showTagline = Boolean(
    puja.tagline && puja.tagline.trim() !== (puja.description || "").trim()
  );

  const handlePrevSlide = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextSlide = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="relative overflow-hidden border-b border-veda-border bg-gradient-to-b from-veda-surface-tint via-veda-surface-tint/60 to-veda-background px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16 xl:px-12">
      <div className="pointer-events-none absolute -left-20 top-10 h-[360px] w-[360px] rounded-full bg-veda-primary/10 blur-[100px]" />

      <div className="relative mx-auto max-w-[1260px]">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN: CEREMONY IMAGE / GALLERY */}
          <div className="lg:col-span-6">
            <div className="group relative overflow-hidden rounded-[26px] border border-veda-border bg-veda-surface p-2 shadow-[0_14px_40px_rgba(80,60,30,0.08)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[#241a12]">
                <img
                  src={images[safeSlide] || defaultPujaImg}
                  alt={`${puja.name} ceremony`}
                  className="h-full w-full object-cover object-center transition-transform duration-500"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = defaultPujaImg;
                  }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b120a]/70 via-transparent to-black/15" />

                {puja.badge && (
                  <div className="absolute left-4 top-4 z-10">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#1c130b]/85 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-md">
                      <Flame size={12} className="text-veda-primary" />
                      {puja.badge}
                    </span>
                  </div>
                )}

                <div className="absolute bottom-4 left-4 z-10 max-w-[82%]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-[11.5px] font-medium text-[#f5e8d2] backdrop-blur-sm">
                    <MapPin size={13} className="shrink-0 text-veda-primary" />
                    <span className="truncate">{puja.temple || puja.location}</span>
                  </span>
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80 cursor-pointer"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80 cursor-pointer"
                    >
                      <ChevronRight size={18} />
                    </button>

                    <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1.5 backdrop-blur-sm">
                      {images.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentSlide(idx)}
                          aria-label={`View image ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === safeSlide
                              ? "w-4 bg-veda-primary"
                              : "w-1.5 bg-white/60 hover:bg-white"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: CEREMONY SUMMARY & PRIMARY CTA */}
          <div className="space-y-4 lg:col-span-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface-tint px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-veda-warning">
                <Flame size={12} className="text-veda-primary" />
                {puja.eyebrow || puja.category}
              </span>
            </div>

            <h1 className="font-serif text-[30px] font-bold leading-[1.15] tracking-[-0.015em] text-veda-text sm:text-[36px] lg:text-[42px]">
              {puja.name}
            </h1>

            {showTagline && (
              <p className="font-serif text-[16px] italic leading-snug text-veda-warning sm:text-[17px]">
                {puja.tagline}
              </p>
            )}

            {puja.description && (
              <p className="text-[14.5px] leading-relaxed text-veda-muted line-clamp-3">
                {puja.description}
              </p>
            )}

            {/* Ceremony Date & Location */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text">
                <CalendarDays size={15} className="text-veda-primary" />
                <span>{puja.formattedDate}</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text">
                <MapPin size={15} className="text-veda-primary" />
                <span>{puja.location}</span>
              </div>
            </div>

            {/* Validated Booking Close Window (only when bookingCloseAt is valid & future) */}
            {countdown?.mode === "timer" && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-1 text-[13px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-veda-muted">
                  <Clock size={14} className="text-veda-primary" />
                  Booking closes in
                </span>
                <div className="flex items-center gap-1.5 font-mono text-[13px] font-bold text-veda-text">
                  {Number(countdown.days) > 0 && (
                    <>
                      <span className="rounded-md border border-veda-border bg-veda-surface px-2 py-0.5">
                        {countdown.days}d
                      </span>
                      <span className="text-veda-primary">:</span>
                    </>
                  )}
                  <span className="rounded-md border border-veda-border bg-veda-surface px-2 py-0.5">
                    {countdown.hours}h
                  </span>
                  <span className="text-veda-primary">:</span>
                  <span className="rounded-md border border-veda-border bg-veda-surface px-2 py-0.5">
                    {countdown.minutes}m
                  </span>
                  <span className="text-veda-primary">:</span>
                  <span className="rounded-md border border-veda-border bg-veda-surface px-2 py-0.5">
                    {countdown.seconds}s
                  </span>
                </div>
              </div>
            )}

            {countdown?.mode === "date" && countdown.label && (
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-veda-muted">
                <Clock size={14} className="text-veda-primary" />
                <span>Bookings open until {countdown.label}</span>
              </div>
            )}

            {/* Social Proof Row */}
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 pt-0.5 text-[13.5px] text-veda-muted">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("puja-reviews");
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg transition-opacity hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <span className="inline-flex items-center gap-1 rounded-md border border-veda-border bg-veda-surface-tint px-2 py-0.5 text-[12.5px] font-bold text-veda-warning shadow-2xs">
                  <Star size={12} className="fill-[var(--veda-primary)] text-veda-primary" />
                  <span>{puja.rating || "4.9"}</span>
                </span>
                <span className="text-veda-border">|</span>
                <span className="font-semibold text-veda-text underline decoration-veda-border underline-offset-4">
                  {puja.reviewCount ? `${puja.reviewCount} Reviews` : "8.4K Reviews"}
                </span>
              </button>

              <span className="hidden text-veda-border sm:inline">•</span>

              <div className="flex items-center gap-2.5 text-veda-muted">
                <div className="flex -space-x-2" aria-hidden="true">
                  {HERO_BOOKED_AVATARS.map((avatar) => (
                    <HeroAvatar key={avatar.id} avatar={avatar} />
                  ))}
                </div>
                <span className="text-[13px] font-medium text-veda-muted">
                  <strong className="font-bold text-veda-text">
                    {puja.bookingCount || "15K+"}
                  </strong>{" "}
                  already booked this puja
                </span>
              </div>
            </div>

            {/* Price & Primary CTA */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-veda-border pt-5 mt-2">
              {hasPackages ? (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-veda-muted">
                    Participation Starts At
                  </p>
                  <div className="mt-0.5 flex items-center gap-1 font-serif text-[28px] font-bold text-veda-text sm:text-[32px]">
                    <IndianRupee size={22} className="text-veda-primary" />
                    <span>{Number(puja.price || 0).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              ) : (
                <div className="text-[13px] font-medium text-veda-muted">
                  Packages will be announced soon
                </div>
              )}

              <button
                type="button"
                onClick={onBookClick}
                disabled={!puja.isBookingOpen || !hasPackages}
                className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-[14.5px] font-bold text-veda-text shadow-[0_10px_24px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <span>
                  {puja.isBookingOpen ? "Book This Puja" : "Bookings Closed"}
                </span>
                {puja.isBookingOpen && (
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PujaHero;
