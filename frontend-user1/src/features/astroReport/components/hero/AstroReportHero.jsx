import { CalendarRange, CalendarDays, FileText, Gem } from "lucide-react";
import { Link } from "react-router-dom";

import AstroButton from "../ui/AstroButton";
import KundaliIcon from "../ui/KundaliIcon";
import StarField from "./StarField";
import HeroBackdropImage from "./HeroBackdropImage";
import AstroWheel from "./AstroWheel";
import { ASTRO_REPORT_IMAGES } from "../../data/astroReportImages";
import {
  HERO_ART_CHIPS,
  HERO_CONTENT,
  SECTION_IDS,
} from "../../data/astroReportContent";
import { useBookingModal } from "../../hooks/useBookingModal";
import { scrollToSection } from "../../utils/scrollToSection";
import { useReportPrice } from "../../hooks/useReportPrice";

const TRUST_ICONS = {
  pdf: FileText,
  calendar: CalendarRange,
  kundali: KundaliIcon,
};

const CHIP_ICONS = {
  kundali: KundaliIcon,
  gem: Gem,
  calendar: CalendarDays,
};

/** Slow-rotating line mandala that sits faintly behind the copy. */
const BackdropMandala = () => (
  <svg
    viewBox="0 0 400 400"
    className="ar-spin-slow pointer-events-none absolute -left-[22%] top-[8%] hidden h-[820px] w-[820px] opacity-[0.07] lg:block"
    aria-hidden="true"
  >
    <g fill="none" stroke="#e6cc93" strokeWidth="0.6">
      {[190, 160, 128, 96, 64].map((radius) => (
        <circle key={radius} cx="200" cy="200" r={radius} />
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <line
          key={i}
          x1="200"
          y1="10"
          x2="200"
          y2="72"
          transform={`rotate(${i * 15} 200 200)`}
        />
      ))}
    </g>
  </svg>
);

const GoldRule = () => (
  <div className="flex items-center gap-3" aria-hidden="true">
    <span className="h-px w-14 bg-gradient-to-r from-[#c5a15d] to-transparent" />
    <span className="block h-2 w-2 rotate-45 bg-[#c5a15d]" />
    <span className="h-px w-14 bg-gradient-to-l from-[#c5a15d] to-transparent" />
  </div>
);

const AstroReportHero = () => {
  const price = useReportPrice();
  const { openBooking } = useBookingModal();
  const handlePrimary = openBooking;
  const handleSecondary = () => scrollToSection(SECTION_IDS.details);

  return (
    <section
      aria-labelledby="ar-hero-heading"
      className="ar-hero-bg relative isolate overflow-hidden text-[#f7f3e9]"
    >
      <HeroBackdropImage image={ASTRO_REPORT_IMAGES.hero.background} />
      <StarField />
      <BackdropMandala />

      <div className="relative mx-auto grid max-w-[1280px] items-center gap-14 px-5 pb-28 pt-14 sm:px-8 sm:pb-32 sm:pt-16 lg:min-h-[calc(100vh-118px)] lg:grid-cols-[1.04fr_0.96fr] lg:gap-6 lg:px-12 lg:pb-36 lg:pt-20">
        {/* ============ Copy column ============ */}
        <div className="relative z-10 max-w-[40rem]">
          {/* Eyebrow */}
          <div
            className="ar-fade-up inline-flex max-w-full items-center gap-2.5 rounded-2xl border border-[#c5a15d]/45 bg-[#c5a15d]/[0.08] px-3.5 py-2 backdrop-blur-sm sm:rounded-full sm:px-4"
            style={{ "--ar-delay": "60ms" }}
          >
            <span className="block h-1.5 w-1.5 shrink-0 rotate-45 bg-[#e6cc93]" aria-hidden="true" />
            <p className="text-[9.5px] font-semibold uppercase leading-snug tracking-[0.12em] text-[#e6cc93] min-[400px]:text-[10.5px] min-[400px]:tracking-[0.16em] sm:text-[11.5px] sm:tracking-[0.22em]">
              {HERO_CONTENT.eyebrow}
            </p>
          </div>

          {/* Heading */}
          <h1
            id="ar-hero-heading"
            className="ar-heading ar-fade-up mt-7 text-[2.85rem] leading-[1.03] text-white sm:text-[3.7rem] lg:text-[4.3rem] xl:text-[5rem]"
            style={{ "--ar-delay": "160ms" }}
          >
            {HERO_CONTENT.headingLines.map((text) => (
              <span key={text} className="block">
                {text}
              </span>
            ))}
            <span className="ar-gold-text mt-3 block pb-[0.08em] text-[0.46em] font-medium italic leading-[1.22] tracking-normal sm:mt-4">
              {HERO_CONTENT.headingAccent}
            </span>
          </h1>

          <div className="ar-fade-up mt-7" style={{ "--ar-delay": "260ms" }}>
            <GoldRule />
          </div>

          {/* Description */}
          <p
            className="ar-fade-up mt-6 max-w-[34rem] text-[15.5px] leading-[1.8] text-[#f7f3e9]/75 sm:text-[16.5px]"
            style={{ "--ar-delay": "320ms" }}
          >
            {HERO_CONTENT.description}
          </p>

          {/* Price */}
          <div
            className="ar-fade-up mt-9 flex items-center gap-4"
            style={{ "--ar-delay": "420ms" }}
          >
            <p
              className="ar-heading ar-gold-text text-[3.4rem] font-bold leading-none sm:text-[3.8rem]"
              aria-label={`Price: ${price.amount} Indian rupees`}
            >
              {price.display}
            </p>
            {price.listDisplay && (
              <p className="text-[15px] text-[#f7f3e9]/55">
                <s>{price.listDisplay}</s>
                {price.offer && <span className="block text-[12px] text-[#e6cc93]">{price.offer}</span>}
              </p>
            )}
            <div className="border-l border-[#c5a15d]/40 pl-4">
              <p className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e6cc93]">
                {HERO_CONTENT.priceCaption}
              </p>
              <p className="mt-1 text-[12.5px] text-[#f7f3e9]/65">
                {HERO_CONTENT.priceSubCaption}
              </p>
            </div>
          </div>

          {/* CTAs */}
          <div
            className="ar-fade-up mt-6 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap"
            style={{ "--ar-delay": "480ms" }}
          >
            <AstroButton variant="primary" showArrow onClick={handlePrimary}>
              {`GET YOUR REPORT – ${price.display}`}
            </AstroButton>
            <AstroButton variant="secondary" onClick={handleSecondary}>
              {HERO_CONTENT.secondaryCta}
            </AstroButton>
          </div>

          <Link
            to="/astro-report/sample"
            className="ar-fade-up mt-5 inline-flex min-h-[44px] items-center gap-2 text-[13.5px] font-semibold text-[#e6cc93] underline decoration-[#c5a15d]/50 underline-offset-4 transition hover:text-white"
            style={{ "--ar-delay": "520ms" }}
          >
            <FileText size={16} aria-hidden="true" />
            View a sample report
          </Link>

          <p
            className="ar-fade-up mt-3 flex items-center gap-2 text-[12.5px] text-[#f7f3e9]/60"
            style={{ "--ar-delay": "540ms" }}
          >
            <span className="block h-1 w-1 shrink-0 rotate-45 bg-[#c5a15d]" aria-hidden="true" />
            {HERO_CONTENT.deliveryNote}
          </p>

          {/* Trust labels */}
          <ul
            className="ar-fade-up mt-10 grid gap-3.5 border-t border-[#c5a15d]/25 pt-7 sm:grid-cols-3 sm:gap-4"
            style={{ "--ar-delay": "620ms" }}
          >
            {HERO_CONTENT.trustLabels.map(({ id, label, icon }) => {
              const Icon = TRUST_ICONS[icon];
              return (
                <li key={id} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#c5a15d]/50 bg-[#c5a15d]/10 text-[#e6cc93]">
                    <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="text-[13px] font-medium leading-snug text-[#f7f3e9]/90">
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ============ Artwork column ============ */}
        <div className="ar-fade-in relative z-10 mx-auto w-full max-w-[400px] sm:max-w-[500px] lg:max-w-[560px]" style={{ "--ar-delay": "250ms" }}>
          <div className="relative">
            <AstroWheel />

            {HERO_ART_CHIPS.map(({ id, title, caption, icon, visibility, position, delay }) => {
              const Icon = CHIP_ICONS[icon];
              return (
                <div
                  key={id}
                  className={`ar-chip absolute items-center gap-3 rounded-2xl px-3.5 py-2.5 ${visibility} ${position}`}
                  style={{ "--ar-delay": delay }}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#c5a15d]/20 text-[#e6cc93]">
                    <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[12.5px] font-semibold leading-tight text-white">
                      {title}
                    </span>
                    <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-[#e6cc93]">
                      {caption}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ============ Ivory arch transition ============ */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10" aria-hidden="true">
        <svg
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          className="block h-[56px] w-full sm:h-[72px] lg:h-[90px]"
        >
          <path d="M0 90V46Q720 -22 1440 46V90Z" fill="#f7f3e9" />
          <path
            d="M0 46Q720 -22 1440 46"
            fill="none"
            stroke="#c5a15d"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className="absolute left-1/2 top-[8%] grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full border border-[#c5a15d]/70 bg-[#f7f3e9] sm:top-[6%]">
          <span className="block h-2 w-2 rotate-45 bg-[#c5a15d]" />
        </span>
      </div>
    </section>
  );
};

export default AstroReportHero;