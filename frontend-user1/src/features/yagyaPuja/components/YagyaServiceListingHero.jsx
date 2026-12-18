import { useId } from "react";
import { ArrowRight, ChevronRight, MessageSquareQuote, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import yagyaHeroImg from "../../../assets/images/yagya_sacred_fire_card.jpg";
import { useHeroBanner } from "../../../hooks/useHeroBanner";
import { HeroResponsiveImage, HeroCtaAction } from "./heroBannerUtils";

const YAGYA_HERO_DEFAULTS = {
  desktopImage: yagyaHeroImg,
  mobileImage: yagyaHeroImg,
  subheading: "VEDIC YAGYA • SANKALPA • MANTRA • AGNI",
  heading: "Vedic Yagya, Performed With Sankalpa",
  description:
    "Structured multi-day Vedic Yagya performed with prescribed Mantra, Vidhi, offerings and coordinated ritual arrangements.",
  overlayTheme: "light",
  overlayIntensity: 85,
  imageFocalPosition: "center",
  primaryCTAText: "Explore Yagya",
  primaryCTALink: "#yagya-catalogue",
  secondaryCTAText: "Not Sure Which Yagya?",
  secondaryCTALink: "/astrologers",
};

// Traditional cusped Indian temple arch paths (viewBox 0 0 400 460)
const TEMPLE_ARCH_OUTER_PATH =
  "M 200 6 C 212 36, 234 54, 256 62 C 288 60, 316 84, 316 114 C 348 118, 370 144, 366 174 C 386 186, 394 210, 394 238 L 394 454 L 6 454 L 6 238 C 6 210, 14 186, 34 174 C 30 144, 52 118, 84 114 C 84 84, 112 60, 144 62 C 166 54, 188 36, 200 6 Z";

const TEMPLE_ARCH_INNER_PATH =
  "M 200 17 C 211 44, 232 62, 252 70 C 282 68, 309 90, 309 120 C 340 124, 361 149, 358 178 C 378 190, 386 212, 386 240 L 386 446 L 14 446 L 14 240 C 14 212, 22 190, 42 178 C 39 149, 60 124, 91 120 C 91 90, 118 68, 148 70 C 168 62, 189 44, 200 17 Z";

// Normalized [0..1] objectBoundingBox clip path matching TEMPLE_ARCH_INNER_PATH (x/400, y/460)
const TEMPLE_ARCH_CLIP_PATH =
  "M 0.5 0.037 C 0.5275 0.0957, 0.58 0.1348, 0.63 0.1522 C 0.705 0.1478, 0.7725 0.1957, 0.7725 0.2609 C 0.85 0.2696, 0.9025 0.3239, 0.895 0.387 C 0.945 0.413, 0.965 0.4609, 0.965 0.5217 L 0.965 0.9696 L 0.035 0.9696 L 0.035 0.5217 C 0.035 0.4609, 0.055 0.413, 0.105 0.387 C 0.0975 0.3239, 0.15 0.2696, 0.2275 0.2609 C 0.2275 0.1957, 0.295 0.1478, 0.37 0.1522 C 0.42 0.1348, 0.4725 0.0957, 0.5 0.037 Z";

// Flower-of-Life sacred geometry circle centers on 600x600 grid
const SACRED_GEOMETRY_CIRCLES = [
  [300, 300],
  [300, 210],
  [378, 255],
  [378, 345],
  [300, 390],
  [222, 345],
  [222, 255],
  [300, 120],
  [378, 165],
  [456, 210],
  [456, 300],
  [456, 390],
  [378, 435],
  [300, 480],
  [222, 435],
  [144, 390],
  [144, 300],
  [144, 210],
  [222, 165],
];

const YagyaServiceListingHero = ({ onExploreClick }) => {
  const rawClipId = useId();
  const archClipId = `yagya-temple-arch-${rawClipId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hero = useHeroBanner("yagya", YAGYA_HERO_DEFAULTS);

  const handleScrollToCatalogue = () => {
    if (onExploreClick) {
      onExploreClick();
      return;
    }
    const el = document.getElementById("yagya-catalogue");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const headingParts = (hero.heading || "").split(/,(.*)/s);
  const hasAccentHeading =
    headingParts.length > 1 && headingParts[1]?.trim().length > 0;

  return (
    <section className="relative overflow-hidden border-b border-veda-border bg-gradient-to-br from-veda-surface-tint via-[#FEF6E4] to-veda-background px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10 xl:px-12">
      {/* Subtle Warm Ambient Glows */}
      <div className="pointer-events-none absolute -left-24 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-veda-secondary/20 blur-[130px]" />
      <div className="pointer-events-none absolute right-[-6%] top-[-10%] h-[420px] w-[420px] rounded-full bg-veda-primary/10 blur-[130px]" />

      {/* Decorative Vedic Sacred Geometry Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        style={{
          maskImage: "radial-gradient(circle at 52% 50%, rgba(0,0,0,0.85) 28%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(circle at 52% 50%, rgba(0,0,0,0.85) 28%, transparent 72%)",
        }}
      >
        <svg
          viewBox="0 0 600 600"
          className="h-[520px] w-[520px] text-[#B77920] opacity-[0.075] sm:h-[640px] sm:w-[640px] lg:h-[740px] lg:w-[740px]"
          fill="none"
        >
          {SACRED_GEOMETRY_CIRCLES.map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="90"
              stroke="currentColor"
              strokeWidth="1.15"
            />
          ))}
          <circle cx="300" cy="300" r="248" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="300" cy="300" r="264" stroke="currentColor" strokeWidth="0.9" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1280px]">

        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-8 lg:gap-12 xl:gap-14">
          {/* LEFT COLUMN: EDITORIAL COPY & CTAS */}

          {(hero.showTextContent || hero.showPrimaryCTA || hero.showSecondaryCTA) && (
            <div className="order-1 flex flex-col justify-center text-left md:col-span-7">

              {hero.showTextContent && (
                <>
                  {/* Two-tone heading */}
                  <h1
                    className="mt-4 max-w-[760px] font-serif text-[36px] font-semibold leading-[1.04] tracking-[-0.035em] text-veda-text sm:text-[44px] md:text-[46px] lg:text-[56px] xl:text-[64px]"
                    style={{ fontFamily: '"Cormorant Garamond", serif' }}
                  >
                    {hasAccentHeading ? (
                      <>
                        <span className="block">
                          {headingParts[0].trim()},
                        </span>
                        <span className="mt-1 block text-veda-primary-hover">
                          {headingParts[1].trim()}
                        </span>
                      </>
                    ) : (
                      <span>{hero.heading}</span>
                    )}
                  </h1>

                  {/* Main description */}
                  {hero.description && (
                    <p
                      className="mt-5 max-w-[640px] text-[19px] font-medium leading-[1.5] text-veda-text/90 sm:text-[21px] lg:text-[23px]"
                      style={{ fontFamily: '"Cormorant Garamond", serif' }}
                    >
                      {hero.description}
                    </p>
                  )}

                  {/* Supporting description */}
                  {!hero.isDynamic && (
                    <p className="mt-4 max-w-[620px] border-l-[3px] border-veda-secondary pl-4 text-[14px] leading-[1.8] text-veda-muted sm:text-[15px] lg:text-[16px]">
                      Choose a Yagya according to your spiritual purpose, select the
                      available duration and let Veda Structure coordinate the Pandit
                      team, Samagri, schedule and ritual arrangements.
                    </p>
                  )}
                </>
              )}

              {/* CTA Buttons */}
              {(hero.showPrimaryCTA || hero.showSecondaryCTA) && (
                <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">

                  {hero.showPrimaryCTA && (
                    <HeroCtaAction
                      href={hero.primaryCTALink}
                      defaultHref={YAGYA_HERO_DEFAULTS.primaryCTALink}
                      onFallbackClick={handleScrollToCatalogue}
                      isDynamic={hero.isDynamic}
                      className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[15px] font-semibold text-veda-text shadow-[0_8px_22px_rgba(252,163,18,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-veda-primary-hover hover:shadow-[0_10px_25px_rgba(252,163,18,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
                    >
                      <span>{hero.primaryCTAText}</span>
                      <ArrowRight
                        size={17}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </HeroCtaAction>
                  )}

                  {hero.showSecondaryCTA && (
                    <HeroCtaAction
                      href={hero.secondaryCTALink}
                      defaultHref={YAGYA_HERO_DEFAULTS.secondaryCTALink}
                      isDynamic={hero.isDynamic}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-veda-border bg-veda-surface px-7 py-3.5 text-[15px] font-medium text-veda-text shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-veda-primary hover:bg-veda-surface-tint focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
                    >
                      <MessageSquareQuote
                        size={17}
                        className="shrink-0 text-veda-primary-hover"
                      />
                      <span>{hero.secondaryCTAText}</span>
                    </HeroCtaAction>
                  )}
                </div>
              )}
            </div>
          )}


          {/* RIGHT COLUMN: TEMPLE ARCH FRAMED RITUAL PHOTOGRAPHY */}
          <div
            className={`order-2 flex items-center justify-center md:justify-end ${hero.showTextContent || hero.showPrimaryCTA || hero.showSecondaryCTA
              ? "md:col-span-5"
              : "md:col-span-12 md:justify-center"
              }`}
          >
            <div className="relative aspect-[400/460] w-full max-w-[320px] sm:max-w-[360px] md:max-w-[300px] lg:max-w-[400px] xl:max-w-[435px]">
              {/* Soft Golden Glow Behind Temple Arch */}
              <div className="pointer-events-none absolute inset-4 rounded-t-full bg-gradient-to-tr from-veda-primary/20 via-veda-secondary/15 to-transparent blur-2xl" />

              {/* Clipped Ritual Photograph Layer */}
              <div
                className="absolute inset-0 overflow-hidden bg-[#2B241D]/10 drop-shadow-[0_18px_38px_rgba(43,36,29,0.16)]"
                style={{
                  clipPath: `url(#${archClipId})`,
                  WebkitClipPath: `url(#${archClipId})`,
                }}
              >
                <HeroResponsiveImage
                  desktopImage={hero.desktopImage}
                  mobileImage={hero.mobileImage}
                  alt={hero.heading || "Vedic Yagya, Performed With Sankalpa"}
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                  focalPosition={hero.imageFocalPosition}
                  isDynamic={hero.isDynamic && hero.hasCustomImage}
                />
              </div>

              {/* Double Soft Antique Gold Temple Arch Border Overlay + Clip Path Definition */}
              <svg
                viewBox="0 0 400 460"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id={archClipId} clipPathUnits="objectBoundingBox">
                    <path d={TEMPLE_ARCH_CLIP_PATH} />
                  </clipPath>
                </defs>
                <path
                  d={TEMPLE_ARCH_OUTER_PATH}
                  fill="none"
                  stroke="#C9A45C"
                  strokeWidth="1.5"
                />
                <path
                  d={TEMPLE_ARCH_INNER_PATH}
                  fill="none"
                  stroke="#D9BC7A"
                  strokeWidth="1.4"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YagyaServiceListingHero;
