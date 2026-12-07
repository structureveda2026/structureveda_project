import { Sparkles, ArrowRight, ChevronRight, MapPin, Award, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import heroBgImg from "../../../assets/images/upcoming_puja_hero.jpg";
import { useHeroBanner } from "../../../hooks/useHeroBanner";
import { buildDynamicOverlayStyle } from "../../../services/heroBannerService";
import {
  HeroResponsiveImage,
  HeroCtaAction,
} from "../../yagyaPuja/components/heroBannerUtils";

const KASHI_HERO_DEFAULTS = {
  desktopImage: heroBgImg,
  mobileImage: heroBgImg,
  subheading: "Yagya & Puja in Kashi",
  heading: "Authentic Vedic Rituals, Performed with Purpose",
  description:
    "Traditional Puja, Homa, Japa and Path performed through Veda Structure in Kashi — with online booking and personalized Sankalp.",
  overlayTheme: "light",
  overlayIntensity: 80,
  imageFocalPosition: "center",
  primaryCTAText: "Explore Rituals",
  primaryCTALink: "#upcoming-ceremonies",
  secondaryCTAText: "Book a Puja",
  secondaryCTALink: "/yagya-puja/puja",
};

/**
 * Full-bleed image hero for the Puja in Kashi / Upcoming Puja page.
 */
const PujaListingHero = ({ onExploreClick }) => {
  const hero = useHeroBanner("kashi", KASHI_HERO_DEFAULTS);
  const dynamicOverlayStyle = hero.isDynamic
    ? buildDynamicOverlayStyle(hero.overlayTheme, hero.overlayIntensity)
    : null;
  const useDarkText = !hero.isDynamic || hero.overlayTheme !== "dark";

  const handleScrollToExplore = () => {
    if (onExploreClick) {
      onExploreClick();
      return;
    }
    const spotlightEl = document.getElementById("next-upcoming-puja");
    const listEl = document.getElementById("upcoming-ceremonies");
    const fallbackEl = document.getElementById("puja-list");
    const target = spotlightEl || listEl || fallbackEl;

    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollBy({ top: 450, behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-[420px] overflow-hidden border-b border-veda-border bg-[#1c1209] lg:min-h-[520px]">
      {/* =========================================================
          FULL-BLEED BACKGROUND PHOTOGRAPH
      ========================================================== */}
      <div className="absolute inset-0">
        <HeroResponsiveImage
          desktopImage={hero.desktopImage}
          mobileImage={hero.mobileImage}
          alt={hero.heading || "Authentic Vedic ritual ceremony and sacred fire on the Ganga Ghats in Kashi, Varanasi"}
          className={`h-full w-full object-cover ${
            hero.isDynamic ? "" : "object-[68%_center]"
          }`}
          focalPosition={hero.imageFocalPosition}
          isDynamic={hero.isDynamic}
        />
        {hero.isDynamic ? (
          dynamicOverlayStyle && (
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={dynamicOverlayStyle}
            />
          )
        ) : (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-veda-surface-tint from-0% via-veda-surface-tint/75 via-35% to-transparent to-60% sm:to-55%"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#140c06]/25 to-transparent"
            />
          </>
        )}
      </div>

      {/* =========================================================
          FOREGROUND CONTENT — LEFT-ALIGNED EDITORIAL COPY
      ========================================================== */}
      {(hero.showTextContent || hero.showPrimaryCTA || hero.showSecondaryCTA) && (
        <div className="relative z-10 mx-auto flex h-full min-h-[420px] max-w-[1400px] items-center lg:min-h-[520px]">
          <div className="flex w-full flex-col justify-center px-4 py-10 sm:px-6 sm:py-14 lg:max-w-[600px] lg:px-8 lg:py-16 xl:max-w-[640px] xl:px-10">

            {hero.showTextContent && (
              <>
                {/* Breadcrumb */}
                <nav
                  aria-label="Breadcrumb"
                  className={`mb-3 flex items-center gap-1 text-[11px] font-medium ${
                    useDarkText ? "text-veda-muted" : "text-[#d9c9b5]"
                  }`}
                >
                  <Link to="/" className="transition-colors hover:text-veda-text">
                    Home
                  </Link>
                  <ChevronRight size={11} className="text-veda-muted/60" />
                  <span className="font-semibold text-veda-warning">Upcoming Puja</span>
                </nav>

                {/* Eyebrow */}
                {hero.subheading && (
                  <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-veda-border bg-veda-surface/75 px-3 py-1 backdrop-blur-[2px]">
                    <span className="text-[10px] text-veda-primary">✦</span>
                    <span className="font-sans text-[10.5px] font-bold uppercase tracking-[0.22em] text-veda-warning sm:text-[11px]">
                      {hero.subheading}
                    </span>
                  </div>
                )}

                {/* Main Heading */}
                {hero.isDynamic ? (
                  <h1
                    className={`font-serif text-[30px] font-bold leading-[1.15] tracking-[-0.02em] drop-shadow-sm sm:text-[38px] lg:text-[42px] xl:text-[46px] ${
                      useDarkText ? "text-veda-text" : "text-white"
                    }`}
                  >
                    {hero.heading}
                  </h1>
                ) : (
                  <h1 className="font-serif text-[30px] font-bold leading-[1.15] tracking-[-0.02em] text-veda-text drop-shadow-sm sm:text-[38px] lg:text-[42px] xl:text-[46px]">
                    Authentic Vedic Rituals,
                    <br />
                    <span className="text-veda-warning">Performed with Purpose</span>
                  </h1>
                )}

                {/* Supporting Description */}
                {hero.description && (
                  <p
                    className={`mt-3 max-w-[460px] text-[14px] leading-relaxed drop-shadow-sm sm:text-[15px] ${
                      useDarkText ? "text-veda-muted" : "text-[#ede1d1]"
                    }`}
                  >
                    {hero.description}
                  </p>
                )}
              </>
            )}

            {/* Dual CTAs */}
            {(hero.showPrimaryCTA || hero.showSecondaryCTA) && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {hero.showPrimaryCTA && (
                  <HeroCtaAction
                    href={hero.primaryCTALink}
                    defaultHref={KASHI_HERO_DEFAULTS.primaryCTALink}
                    onFallbackClick={handleScrollToExplore}
                    isDynamic={hero.isDynamic}
                    className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-veda-primary px-6 py-3 text-[13.5px] font-bold text-veda-text shadow-md transition-all duration-200 hover:bg-veda-primary-hover hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    <span>{hero.primaryCTAText}</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </HeroCtaAction>
                )}

                {hero.showSecondaryCTA && (
                  <HeroCtaAction
                    href={hero.secondaryCTALink}
                    defaultHref={KASHI_HERO_DEFAULTS.secondaryCTALink}
                    isDynamic={hero.isDynamic}
                    className="inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-veda-border bg-veda-surface/90 px-6 py-3 text-[13.5px] font-semibold text-veda-text shadow-sm backdrop-blur-[2px] transition-all duration-200 hover:border-veda-primary hover:bg-veda-surface hover:text-veda-warning focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    <span>{hero.secondaryCTAText}</span>
                    <ChevronRight size={14} className="text-veda-muted" />
                  </HeroCtaAction>
                )}
              </div>
            )}

            {/* Trust Row */}
            {hero.showTextContent && (
              <div className="mt-7 border-t border-veda-border pt-4">
                <div
                  className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-medium ${
                    useDarkText ? "text-veda-text" : "text-[#d9c9b5]"
                  }`}
                >
                  <div className="inline-flex items-center gap-1.5">
                    <MapPin size={13} className="shrink-0 text-veda-primary" />
                    <span>Sacred Kashi</span>
                  </div>
                  <span aria-hidden="true" className="hidden text-veda-muted/50 sm:inline">•</span>

                  <div className="inline-flex items-center gap-1.5">
                    <Award size={13} className="shrink-0 text-veda-primary" />
                    <span>Vedic Acharyas</span>
                  </div>
                  <span aria-hidden="true" className="hidden text-veda-muted/50 sm:inline">•</span>

                  <div className="inline-flex items-center gap-1.5">
                    <Sparkles size={13} className="shrink-0 text-veda-primary" />
                    <span>Personalized Sankalp</span>
                  </div>
                  <span aria-hidden="true" className="hidden text-veda-muted/50 sm:inline">•</span>

                  <div className="inline-flex items-center gap-1.5">
                    <Globe size={13} className="shrink-0 text-veda-primary" />
                    <span>Online &amp; Offline</span>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </section>
  );
};

export default PujaListingHero;