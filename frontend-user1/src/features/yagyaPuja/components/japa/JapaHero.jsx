import { Search, Sparkles, ArrowRight, MessageSquare, CheckCircle2 } from "lucide-react";
import heroBgImg from "../../../../assets/images/japa-hero-bg.jpg";
import { useHeroBanner } from "../../../../hooks/useHeroBanner";
import { buildDynamicOverlayStyle } from "../../../../services/heroBannerService";
import {
  HeroResponsiveImage,
  HeroCtaAction,
} from "../heroBannerUtils";

const JAPA_HERO_DEFAULTS = {
  desktopImage: heroBgImg,
  mobileImage: heroBgImg,
  subheading: "VEDIC JAPA • MANTRA • SANKALPA",
  heading: "Begin Your Sacred Mantra Japa With Sankalpa",
  description:
    "Discover traditional Mantra Japa services performed with structured Anushthan counts, dedicated Pandit arrangements and personalized Sankalpa.",
  overlayTheme: "dark",
  overlayIntensity: 85,
  imageFocalPosition: "center",
  primaryCTAText: "Explore Japa Catalogue",
  primaryCTALink: "#japa-catalogue",
  secondaryCTAText: "Talk to a Vedic Expert",
  secondaryCTALink: "/astrologers",
};

/**
 * Section 01: Premium Full-Width Background Japa Hero
 * Features left-aligned typography, controlled warm-gradient overlay, connected live search,
 * and dual conversion CTAs.
 */
const JapaHero = ({
  searchQuery = "",
  setSearchQuery,
  onSearchSubmit,
  onExploreClick,
  onExpertClick,
}) => {
  const hero = useHeroBanner("japa", JAPA_HERO_DEFAULTS);
  const dynamicOverlayStyle = hero.isDynamic
    ? buildDynamicOverlayStyle(hero.overlayTheme, hero.overlayIntensity)
    : null;
  const isLightOverlay = hero.isDynamic && hero.overlayTheme === "light";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchQuery);
    }
  };

  return (
    <section className="group relative w-full overflow-hidden border-b border-veda-border bg-[#140c06]">
      {/* ── FULL-WIDTH BACKGROUND IMAGE ── */}
      <div className="absolute inset-0 z-0">
        <HeroResponsiveImage
          desktopImage={hero.desktopImage}
          mobileImage={hero.mobileImage}
          alt={hero.heading || "Sacred Vedic Mantra Japa Sanctum"}
          className="h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
          focalPosition={hero.imageFocalPosition}
          isDynamic={hero.isDynamic}
        />

        {/* Controlled Left-to-Right Warm Scrim Gradient for Readability */}
        {hero.isDynamic ? (
          dynamicOverlayStyle && (
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={dynamicOverlayStyle}
            />
          )
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#170e06]/95 via-[#170e06]/85 to-[rgba(23,14,6,0.45)] sm:from-[#170e06]/95 sm:via-[#170e06]/80 sm:to-[rgba(23,14,6,0.35)]"
          />
        )}

        {/* Top & Bottom Subtle Depth Vignettes */}
        {!isLightOverlay && (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#140c06] to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#140c06]/70 to-transparent"
            />
          </>
        )}

        {/* Subtle Ambient Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-veda-primary/12 blur-[130px]"
        />
      </div>

      {/* ── FOREGROUND CONTENT (Left-Aligned, Full Height) ── */}
      <div className="relative z-10 mx-auto flex min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] w-full max-w-[1280px] flex-col justify-center px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-22">
        <div className="max-w-[700px] text-left">
          
          {hero.showTextContent && (
            <>
              {/* Eyebrow */}
              {hero.subheading && (
                <div className="inline-flex items-center gap-2 rounded-full border border-veda-primary/40 bg-[#1f150b]/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-veda-secondary shadow-xs backdrop-blur-md">
                  <Sparkles size={12} className="text-veda-primary" />
                  <span>{hero.subheading}</span>
                </div>
              )}

              {/* Headline */}
              {hero.isDynamic ? (
                <h1
                  className={`mt-4 font-serif text-[34px] sm:text-[44px] lg:text-[52px] font-bold leading-[1.14] tracking-tight ${
                    isLightOverlay ? "text-veda-text" : "text-veda-surface"
                  }`}
                >
                  {hero.heading}
                </h1>
              ) : (
                <h1 className="mt-4 font-serif text-[34px] sm:text-[44px] lg:text-[52px] font-bold leading-[1.14] tracking-tight text-veda-surface">
                  Begin Your Sacred <span className="text-veda-secondary">Mantra Japa</span> With Sankalpa
                </h1>
              )}

              {/* Supporting Text */}
              {hero.description && (
                <p
                  className={`mt-4 max-w-[620px] text-[15px] sm:text-[16.5px] leading-relaxed ${
                    isLightOverlay ? "text-veda-muted" : "text-white/90"
                  }`}
                >
                  {hero.description}
                </p>
              )}
            </>
          )}

          {/* Live Search Bar (Preserved regardless of showTextContent) */}
          <form onSubmit={handleSubmit} className="mt-7 max-w-[580px]">
            <div className="relative flex items-center rounded-2xl border border-veda-primary/35 bg-[#1e140a]/90 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all focus-within:border-veda-focus focus-within:shadow-[0_12px_28px_rgba(252,163,18,0.20)]">
              <div className="pl-3.5 text-white/75">
                <Search size={18} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
                placeholder="Search Mantra Japa (e.g. Mahamrityunjaya, Gayatri, Navagraha)..."
                className="w-full bg-transparent px-3 py-2 text-[14px] text-veda-surface placeholder-white/60 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-veda-primary px-5 py-2.5 text-[13px] font-bold text-veda-text transition-all hover:bg-veda-primary-hover hover:shadow-[0_4px_14px_rgba(252,163,18,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>

          {/* Primary Action Buttons */}
          {(hero.showPrimaryCTA || hero.showSecondaryCTA) && (
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              {hero.showPrimaryCTA && (
                <HeroCtaAction
                  href={hero.primaryCTALink}
                  defaultHref={JAPA_HERO_DEFAULTS.primaryCTALink}
                  onFallbackClick={onExploreClick}
                  isDynamic={hero.isDynamic}
                  className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-[13.5px] font-bold text-veda-text shadow-[0_4px_16px_rgba(252,163,18,0.30)] transition-all hover:bg-veda-primary-hover hover:shadow-[0_8px_24px_rgba(252,163,18,0.40)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
                >
                  <span>{hero.primaryCTAText}</span>
                  <ArrowRight size={15} />
                </HeroCtaAction>
              )}

              {hero.showSecondaryCTA && (
                <HeroCtaAction
                  href={hero.secondaryCTALink}
                  defaultHref={JAPA_HERO_DEFAULTS.secondaryCTALink}
                  onFallbackClick={onExpertClick}
                  isDynamic={hero.isDynamic}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#1e140a]/80 px-6 py-3.5 text-[13.5px] font-bold text-veda-surface backdrop-blur-md transition-all hover:border-veda-primary hover:bg-[#2c1d0e] hover:text-veda-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
                >
                  <MessageSquare size={14} className="text-veda-primary" />
                  <span>{hero.secondaryCTAText}</span>
                </HeroCtaAction>
              )}
            </div>
          )}

          {/* Compact Verified Highlights */}
          {hero.showTextContent && (
            <div
              className={`mt-8 flex flex-wrap items-center gap-y-2.5 gap-x-6 text-[13px] font-medium ${
                isLightOverlay ? "text-veda-muted" : "text-white/80"
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-veda-primary shrink-0" />
                <span>Anushthan Counts (11k - 1.25L)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-veda-primary shrink-0" />
                <span>Synchronized Purohit Team</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-veda-primary shrink-0" />
                <span>Personalized Gotra Sankalpa</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </section>
  );
};

export default JapaHero;
