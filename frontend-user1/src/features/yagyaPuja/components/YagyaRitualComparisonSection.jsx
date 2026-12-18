import { Link } from "react-router-dom";
import { Sparkles, Flame, Repeat, BookOpen, ArrowRight } from "lucide-react";

import yagyaFireRitualImg from "../../../assets/images/yagya/yagya-fire-ritual.webp.png";
import pujaPanditImg from "../../../assets/images/puja/puja-pandit.webp.png";
import japaMalaBannerImg from "../../../assets/images/japa-planner-banner.jpg";
import pathScriptureImg from "../../../assets/images/c-gita.jpg";

const RITUAL_COMPARISON_ITEMS = [
  {
    key: "yagya",
    categoryLabel: "Sacred Fire Ceremony",
    title: "Yagya",
    description:
      "A structured Vedic fire ceremony involving consecrated Agni, continuous mantra recitation, and prescribed ahuti offerings across consecutive days.",
    ctaLabel: "Explore Yagya",
    to: "/yagya-puja/yagya/all",
    image: yagyaFireRitualImg,
    imageAlt: "Vedic priests performing a sacred multi-day Yagya fire ritual",
    icon: Flame,
    isCurrentContext: true,
  },
  {
    key: "puja",
    categoryLabel: "Deity Worship",
    title: "Puja",
    description:
      "A devotional act of worship involving invocation, offerings, prayers, and ritual practices dedicated directly to a presiding deity.",
    ctaLabel: "Explore Puja",
    to: "/yagya-puja/puja",
    image: pujaPanditImg,
    imageAlt: "Pandit performing traditional deity puja with flowers and diyas",
    icon: Sparkles,
    isCurrentContext: false,
  },
  {
    key: "japa",
    categoryLabel: "Mantra Recitation",
    title: "Japa",
    description:
      "The repeated, disciplined recitation of a sacred mantra for a specified count commitment or period.",
    ctaLabel: "Explore Japa",
    to: "/yagya-puja/japa",
    image: japaMalaBannerImg,
    imageAlt: "Sacred Rudraksha and Sphatik malas prepared for mantra Japa",
    icon: Repeat,
    isCurrentContext: false,
  },
  {
    key: "path",
    categoryLabel: "Scripture Recitation",
    title: "Path",
    description:
      "The complete or structured recitation of a sacred scripture, stotra, or devotional text according to tradition.",
    ctaLabel: "Explore Path",
    to: "/yagya-puja/path",
    image: pathScriptureImg,
    imageAlt: "Open sacred Vedic scripture beside a lit brass oil lamp",
    icon: BookOpen,
    isCurrentContext: false,
  },
];

const MANDALA_SPOKES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const CornerMandala = ({ className = "" }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 240 240"
    fill="none"
    className={className}
  >
    <circle
      cx="120"
      cy="120"
      r="108"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="4 6"
    />
    <circle cx="120" cy="120" r="84" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="120" cy="120" r="56" stroke="currentColor" strokeWidth="1" />
    <circle cx="120" cy="120" r="24" stroke="currentColor" strokeWidth="1.2" />
    {MANDALA_SPOKES.map((deg) => (
      <g key={deg} transform={`rotate(${deg} 120 120)`}>
        <path
          d="M120 16 C132 48, 132 76, 120 96 C108 76, 108 48, 120 16 Z"
          stroke="currentColor"
          strokeWidth="1"
        />
      </g>
    ))}
  </svg>
);

const LotusDivider = () => (
  <div
    aria-hidden="true"
    className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary"
  >
    <span className="h-px w-10 bg-gradient-to-r from-transparent to-veda-primary/50 sm:w-14" />
    <svg viewBox="0 0 36 24" fill="none" className="h-5 w-8 text-veda-primary">
      <path
        d="M18 3C15.8 7.6 15.8 12.6 18 17C20.2 12.6 20.2 7.6 18 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path
        d="M18 17C14.2 15.2 11.2 11.4 10.2 6.8C13.8 7.8 16.5 11.6 18 17Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M18 17C21.8 15.2 24.8 11.4 25.8 6.8C22.2 7.8 19.5 11.6 18 17Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M18 17.5C13.6 17.5 9.2 15.4 5.8 12.2C9.8 11.8 14 13.8 18 17.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M18 17.5C22.4 17.5 26.8 15.4 30.2 12.2C26.2 11.8 22 13.8 18 17.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M11 20.5H25"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
    <span className="h-px w-10 bg-gradient-to-l from-transparent to-veda-primary/50 sm:w-14" />
  </div>
);

/**
 * Yagya vs Puja vs Japa vs Path Comparison Section for the Yagya Landing Page.
 * Follows the PujaKashiSection card visual system with 4 horizontal ritual cards on desktop.
 */
const YagyaRitualComparisonSection = () => {
  return (
    <section
      id="yagya-ritual-comparison"
      className="relative overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      {/* Subtle Golden Mandalas in Top-Right and Bottom-Left Corners */}
      <CornerMandala className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 select-none text-veda-primary opacity-[0.075] sm:h-80 sm:w-80" />
      <CornerMandala className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 select-none text-veda-warning opacity-[0.065] sm:h-80 sm:w-80" />

      <div className="relative z-10 mx-auto w-full max-w-[1280px]">
        {/* Centered Header */}
        <div className="mx-auto mb-10 max-w-[740px] text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
            <span className="text-veda-text">Yagya vs Puja vs </span>
            <span className="text-veda-primary">Japa vs Path</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[620px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Different Vedic rituals follow distinct forms of worship, fire
            offerings, and sacred recitation.
          </p>

          <LotusDivider />
        </div>

        {/* 4 Image-Based Ritual Cards: 4-in-a-row on lg+ (1024px+), 2 on sm/md, 1 on mobile */}
        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {RITUAL_COMPARISON_ITEMS.map((ritual) => {
            const Icon = ritual.icon;
            return (
              <article
                key={ritual.key}
                className={`group relative flex h-full flex-col overflow-hidden rounded-[20px] border bg-veda-surface transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:shadow-[0_14px_30px_rgba(252,163,18,0.14)] ${
                  ritual.isCurrentContext
                    ? "border-veda-primary shadow-[0_10px_28px_rgba(252,163,18,0.14)] ring-1 ring-veda-primary/20"
                    : "border-veda-border shadow-[0_6px_22px_rgba(43,36,29,0.06)]"
                }`}
              >
                {/* Top Ritual Image */}
                <div className="relative aspect-[16/11] w-full shrink-0 overflow-hidden bg-[#23170d]">
                  <img
                    src={ritual.image}
                    alt={ritual.imageAlt}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/30 to-transparent"
                  />
                  {ritual.isCurrentContext && (
                    <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-veda-primary/40 bg-[#1c130b]/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-veda-secondary backdrop-blur-sm shadow-sm">
                      You Are Here
                    </span>
                  )}
                </div>

                {/* Overlapping Circular Golden Icon Holder */}
                <div
                  className={`relative z-10 mx-auto -mt-6 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-veda-surface shadow-[0_5px_14px_rgba(252,163,18,0.2)] transition-colors duration-300 ${
                    ritual.isCurrentContext
                      ? "bg-gradient-to-br from-veda-primary to-veda-primary-hover text-veda-text"
                      : "bg-gradient-to-br from-veda-surface-tint to-veda-secondary/35 text-veda-primary group-hover:border-veda-surface-tint group-hover:from-veda-primary group-hover:to-veda-primary-hover group-hover:text-veda-text"
                  }`}
                >
                  <Icon size={20} strokeWidth={1.9} />
                </div>

                {/* Card Content + Aligned Bottom Explore Button */}
                <div className="flex flex-1 flex-col px-5 pb-5 pt-2.5 text-center">
                  <span className="font-sans text-[10px] font-bold uppercase tracking-[0.16em] text-veda-primary">
                    {ritual.categoryLabel}
                  </span>

                  <h3 className="mt-1.5 font-serif text-[20px] font-bold leading-snug text-veda-text transition-colors duration-200 group-hover:text-veda-primary">
                    {ritual.title}
                  </h3>

                  <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-veda-muted">
                    {ritual.description}
                  </p>

                  <div className="mt-5 pt-1">
                    <Link
                      to={ritual.to}
                      className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-[12.5px] font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus ${
                        ritual.isCurrentContext
                          ? "border-veda-primary bg-veda-primary text-veda-text hover:bg-veda-primary-hover"
                          : "border-veda-border bg-veda-surface-tint text-veda-text hover:border-veda-primary hover:bg-veda-primary"
                      }`}
                    >
                      <span>{ritual.ctaLabel}</span>
                      <ArrowRight
                        size={14}
                        className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Centered Closing Guidance Text */}
        <p className="mx-auto mt-10 max-w-[680px] text-center text-[14.5px] leading-relaxed text-veda-muted sm:mt-12 sm:text-[15.5px]">
          If you are looking for a particular form of worship, explore the
          relevant ritual tradition to understand its Vidhi and offerings.
        </p>
      </div>
    </section>
  );
};

export default YagyaRitualComparisonSection;
