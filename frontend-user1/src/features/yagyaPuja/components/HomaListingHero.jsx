import { Link } from "react-router-dom";
import { Flame, ArrowRight, ChevronRight, ShieldCheck, MapPin } from "lucide-react";
import homaHeroImg from "../../../assets/images/homa/homa-hero-morning-sanctum.jpg";
import { useHeroBanner } from "../../../hooks/useHeroBanner";
import { buildDynamicOverlayStyle } from "../../../services/heroBannerService";
import {
  HeroResponsiveImage,
  HeroCtaAction,
} from "./heroBannerUtils";

const HOMA_HERO_DEFAULTS = {
  desktopImage: homaHeroImg,
  mobileImage: homaHeroImg,
  subheading: "VEDIC HOMA • HAVAN • AGNI",
  heading: "Vedic Homa & Havan",
  description:
    "Experience traditional Vedic fire rituals performed with prescribed mantras, sacred offerings and personalized Sankalpa. Choose a ceremony conducted in the sacred Kashi Kshetra or participate remotely.",
  overlayTheme: "dark",
  overlayIntensity: 85,
  imageFocalPosition: "center",
  primaryCTAText: "Explore Homa Ceremonies",
  primaryCTALink: "#homa-categories-showcase",
  secondaryCTAText: "Browse All Categories",
  secondaryCTALink: "/yagya-puja/homa/all",
};

export default function HomaListingHero({ onExploreClick }) {
  const hero = useHeroBanner("homa", HOMA_HERO_DEFAULTS);
  const dynamicOverlayStyle = hero.isDynamic
    ? buildDynamicOverlayStyle(hero.overlayTheme, hero.overlayIntensity)
    : null;
  const isLightOverlay = hero.isDynamic && hero.overlayTheme === "light";

  const handleScrollToCategories = () => {
    if (onExploreClick) {
      onExploreClick();
      return;
    }
    const el = document.getElementById("homa-categories-showcase");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-veda-border bg-[#1C120C] text-[#FFFDF9] min-h-[620px] sm:min-h-[640px] lg:min-h-[680px] xl:min-h-[700px] flex items-center">
      {/* =========================================================
          AUTHENTIC SUNLIT TEMPLE SANCTUM BACKGROUND IMAGE
      ========================================================== */}
      {hero.isDynamic && hero.hasCustomImage ? (
        <div className="absolute inset-0">
          <HeroResponsiveImage
            desktopImage={hero.desktopImage}
            mobileImage={hero.mobileImage}
            alt={hero.heading || "Traditional Vedic Homa and Havan fire ceremony in temple sanctum"}
            className="h-full w-full object-cover transition-all duration-700"
            focalPosition={hero.imageFocalPosition}
            isDynamic
          />
        </div>
      ) : (
        <div
          className="absolute inset-0 bg-cover bg-no-repeat bg-[position:82%_center] sm:bg-[position:78%_center] md:bg-[position:75%_center] lg:bg-[position:85%_center] xl:bg-[position:88%_center] transition-all duration-700"
          style={{
            backgroundImage: `url(${homaHeroImg})`,
          }}
          role="img"
          aria-label="Traditional Vedic Homa and Havan fire ceremony in temple sanctum"
        />
      )}

      {/* =========================================================
          REFINED MULTI-DIRECTIONAL WARM GRADIENT OVERLAYS
      ========================================================== */}
      {hero.isDynamic ? (
        dynamicOverlayStyle && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={dynamicOverlayStyle}
            aria-hidden="true"
          />
        )
      ) : (
        <>
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#1C120C]/95 via-[#231710]/85 via-45% md:via-[#261810]/75 md:via-55% lg:via-[#261810]/65 lg:via-50% to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#1C120C]/60 via-transparent via-25% to-[#1C120C]/70 pointer-events-none"
            aria-hidden="true"
          />
        </>
      )}

      {/* Muted warm temple gold ambient glow near the fire */}
      <div
        className="pointer-events-none absolute right-[8%] top-1/2 -translate-y-1/2 h-[380px] w-[380px] rounded-full bg-[#C59B27]/10 blur-[120px]"
        aria-hidden="true"
      />

      {/* =========================================================
          HERO TEXT & EDITORIAL CONTENT (LEFT-ALIGNED)
      ========================================================== */}
      {(hero.showTextContent || hero.showPrimaryCTA || hero.showSecondaryCTA) && (
        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <div className="max-w-[620px] text-left">
            {hero.showTextContent && (
              <>
                {/* Breadcrumb Navigation */}
                <nav
                  aria-label="Breadcrumb"
                  className={`mb-5 sm:mb-6 flex flex-wrap items-center gap-1.5 text-[12px] font-medium ${
                    isLightOverlay ? "text-veda-muted" : "text-[#D4C8B8]"
                  }`}
                >
                  <Link to="/" className="transition-colors hover:text-veda-secondary">
                    Home
                  </Link>
                  <ChevronRight size={13} className="text-veda-muted" />
                  <Link to="/yagya-puja" className="transition-colors hover:text-veda-secondary">
                    Yagya &amp; Puja
                  </Link>
                  <ChevronRight size={13} className="text-veda-muted" />
                  <span className={`font-semibold ${isLightOverlay ? "text-veda-text" : "text-[#FFFDF9]"}`}>
                    Vedic Homa &amp; Havan
                  </span>
                </nav>

                {/* Eyebrow Label Pill */}
                {hero.subheading && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-veda-secondary/35 bg-[#2A1B10]/80 px-3.5 py-1.5 shadow-2xs backdrop-blur-xs">
                    <Flame size={13} className="text-veda-primary shrink-0" />
                    <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-veda-secondary">
                      {hero.subheading}
                    </span>
                  </div>
                )}

                {/* Main Heading */}
                <h1
                  className={`mt-4 sm:mt-5 font-serif text-[36px] sm:text-[46px] md:text-[52px] lg:text-[58px] xl:text-[62px] font-bold leading-[1.1] tracking-[-0.02em] drop-shadow-xs ${
                    isLightOverlay ? "text-veda-text" : "text-[#FFFDF9]"
                  }`}
                >
                  {hero.heading}
                </h1>

                {/* Subtitle */}
                {!hero.isDynamic && (
                  <p className="mt-3 sm:mt-3.5 font-serif text-[17.5px] sm:text-[20px] lg:text-[22px] font-medium leading-relaxed text-veda-secondary">
                    Sacred Fire Ceremonies, Rooted in Vedic Tradition
                  </p>
                )}

                {/* Description */}
                {hero.description && (
                  <p
                    className={`mt-3 max-w-[560px] text-[14px] sm:text-[15px] leading-relaxed drop-shadow-2xs ${
                      isLightOverlay ? "text-veda-muted" : "text-[#E6DDD3]"
                    }`}
                  >
                    {hero.description}
                  </p>
                )}
              </>
            )}

            {/* Action CTA Buttons */}
            {(hero.showPrimaryCTA || hero.showSecondaryCTA) && (
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
                {hero.showPrimaryCTA && (
                  <HeroCtaAction
                    href={hero.primaryCTALink}
                    defaultHref={HOMA_HERO_DEFAULTS.primaryCTALink}
                    onFallbackClick={handleScrollToCategories}
                    isDynamic={hero.isDynamic}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-veda-primary hover:bg-veda-primary-hover px-7 py-3.5 text-[14px] font-semibold text-veda-text shadow-md transition-all duration-300 hover:-translate-y-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    <span>{hero.primaryCTAText}</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </HeroCtaAction>
                )}

                {hero.showSecondaryCTA && (
                  <HeroCtaAction
                    href={hero.secondaryCTALink}
                    defaultHref={HOMA_HERO_DEFAULTS.secondaryCTALink}
                    isDynamic={hero.isDynamic}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-veda-border/40 bg-[#24170E]/60 backdrop-blur-xs px-6 py-3.5 text-[14px] font-medium text-[#FFFDF9] shadow-2xs transition-all duration-300 hover:border-veda-secondary hover:bg-[#24170E]/85 hover:text-white hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    <span>{hero.secondaryCTAText}</span>
                  </HeroCtaAction>
                )}
              </div>
            )}

            {/* Bottom Trust Indicators */}
            {hero.showTextContent && (
              <div
                className={`mt-10 sm:mt-12 flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-[12px] sm:text-[12.5px] ${
                  isLightOverlay ? "text-veda-text" : "text-[#E0D2C1]"
                }`}
              >
                <div className="flex items-center gap-2 font-medium">
                  <Flame size={14} className="text-veda-primary shrink-0" />
                  <span>Sacred Fire Rituals</span>
                </div>
                <span className="hidden sm:inline text-white/30 select-none">·</span>
                <div className="flex items-center gap-2 font-medium">
                  <ShieldCheck size={14} className="text-veda-primary shrink-0" />
                  <span>Initiated Vedic Purohits</span>
                </div>
                <span className="hidden sm:inline text-white/30 select-none">·</span>
                <div className="flex items-center gap-2 font-medium">
                  <MapPin size={14} className="text-veda-primary shrink-0" />
                  <span>Kashi &amp; Remote Participation</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
