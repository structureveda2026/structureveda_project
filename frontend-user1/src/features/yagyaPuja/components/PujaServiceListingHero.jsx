
import {
  Sparkles,
  ArrowRight,
  MessageSquareQuote,
  ShieldCheck,
  Award,
} from "lucide-react";
import heroBgImg from "../../../assets/images/puja/puja-kashi.webp.png";
import { useHeroBanner } from "../../../hooks/useHeroBanner";
import { buildDynamicOverlayStyle } from "../../../services/heroBannerService";
import {
  HeroResponsiveImage,
  HeroCtaAction,
} from "./heroBannerUtils";

const PUJA_HERO_DEFAULTS = {
  desktopImage: heroBgImg,
  mobileImage: heroBgImg,
  subheading: "VEDIC PUJA • SANKALPA • VIDHI",
  heading: "Vedic Puja, Performed With Purpose",
  description:
    "Traditional Vedic rituals, thoughtfully arranged around your Sankalpa. Choose a Puja according to your purpose, preferred arrangement and requirements. Veda Structure helps coordinate the ritual, Acharyas and applicable Samagri.",
  overlayTheme: "light",
  overlayIntensity: 85,
  imageFocalPosition: "center",
  primaryCTAText: "Explore Vedic Pujas",
  primaryCTALink: "#puja-catalogue",
  secondaryCTAText: "Talk to a Vedic Expert",
  secondaryCTALink: "/astrologers",
};

const PujaServiceListingHero = ({ onExploreClick }) => {
  const hero = useHeroBanner("puja", PUJA_HERO_DEFAULTS);
  const dynamicOverlayStyle = hero.isDynamic
    ? buildDynamicOverlayStyle(hero.overlayTheme, hero.overlayIntensity)
    : null;
  const useDarkText = !hero.isDynamic || hero.overlayTheme !== "dark";

  const handleScrollToCatalogue = () => {
    if (onExploreClick) {
      onExploreClick();
      return;
    }

    const el =
      document.getElementById("puja-categories-showcase") ||
      document.getElementById("puja-featured-showcase") ||
      document.getElementById("puja-catalogue");

    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative flex min-h-[520px] items-center overflow-hidden border-b border-veda-border px-5 py-12 sm:min-h-[540px] sm:px-8 sm:py-14 lg:min-h-[560px] lg:px-10 xl:px-12">

      {/* Layer 1: Full-Bleed Kashi / Priest Background Image */}
      {hero.isDynamic && hero.hasCustomImage ? (
        <div aria-hidden="true" className="absolute inset-0">
          <HeroResponsiveImage
            desktopImage={hero.desktopImage}
            mobileImage={hero.mobileImage}
            alt={hero.heading || "Vedic Puja"}
            className="h-full w-full object-cover"
            focalPosition={hero.imageFocalPosition}
            isDynamic
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-[center_45%] sm:bg-[center_right_15%] lg:bg-[center_right_10%]"
          style={{ backgroundImage: `url(${heroBgImg})` }}
        />
      )}

      {/* Layer 2: Directional Readability Overlay */}
      {hero.isDynamic ? (
        dynamicOverlayStyle && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={dynamicOverlayStyle}
          />
        )
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-veda-background/95 via-veda-background/85 via-[36%] via-veda-background/35 via-[56%] to-transparent to-[76%] max-lg:bg-gradient-to-b max-lg:from-veda-background/95 max-lg:via-veda-background/88 max-lg:to-veda-background/45"
        />
      )}

      {/* Layer 3: Subtle Golden Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-veda-primary/8 blur-[130px]"
      />

      {/* Main Editorial Content */}
      {(hero.showTextContent || hero.showPrimaryCTA || hero.showSecondaryCTA) && (
        <div className="relative z-10 mx-auto w-full max-w-[1280px]">

          {/* Left Editorial Content Area */}
          <div className="max-w-[620px] lg:max-w-[640px]">

            {hero.showTextContent && (
              <>
                {/* Editorial Eyebrow */}
                {hero.subheading && (
                  <div className="inline-flex items-center gap-2 text-veda-primary">
                    <span className="text-[12px] text-veda-primary">✦</span>

                    <span
                      className={`font-sans text-[11px] font-bold uppercase tracking-[0.24em] ${
                        useDarkText ? "text-veda-primary" : "text-veda-primary"
                      }`}
                    >
                      {hero.subheading}
                    </span>

                    <span
                      aria-hidden="true"
                      className="h-px w-12 bg-veda-primary/40 sm:w-16"
                    />
                  </div>
                )}

                {/* Main Heading */}
                {hero.isDynamic ? (
                  <h1
                    className={`mt-3.5 max-w-[540px] font-serif text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[40px] lg:text-[50px] xl:text-[54px] ${
                      useDarkText ? "text-veda-text" : "text-veda-surface"
                    }`}
                  >
                    {hero.heading}
                  </h1>
                ) : (
                  <h1 className="mt-3.5 max-w-[540px] font-serif text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[40px] lg:text-[50px] xl:text-[54px]">
                    <span className="text-veda-text">Vedic Puja,</span>

                    <br className="hidden sm:inline" />

                    <span className="text-veda-primary"> Performed With </span>

                    <span className="text-veda-text">Purpose</span>
                  </h1>
                )}

                {/* Subtitle */}
                {!hero.isDynamic && (
                  <p className="mt-3.5 max-w-[580px] font-serif text-[17px] font-medium leading-relaxed text-veda-text/90 sm:text-[18.5px]">
                    Traditional Vedic rituals, thoughtfully arranged around your
                    Sankalpa.
                  </p>
                )}

                {/* Supporting Description */}
                {hero.description && (
                  <p
                    className={`mt-3 max-w-[560px] font-sans text-[14px] leading-relaxed sm:text-[15px] ${
                      useDarkText ? "text-veda-muted" : "text-white/90"
                    }`}
                  >
                    {hero.isDynamic
                      ? hero.description
                      : "Choose a Puja according to your purpose, preferred arrangement and requirements. Veda Structure helps coordinate the ritual, Acharyas and applicable Samagri."}
                  </p>
                )}

                {/* Trust Points */}
                <div
                  className={`mt-5 flex flex-wrap items-center gap-3 text-[12.5px] font-medium sm:gap-4 ${
                    useDarkText ? "text-veda-text/85" : "text-white/80"
                  }`}
                >

                  <div className="flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-veda-primary" />
                    <span>Prescribed Shastric Vidhi</span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden text-veda-border sm:inline"
                  >
                    •
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Award size={15} className="text-veda-primary" />
                    <span>Learned Vedic Acharyas</span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden text-veda-border sm:inline"
                  >
                    •
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Sparkles size={15} className="text-veda-primary" />
                    <span>Personal Sankalpa</span>
                  </div>

                </div>
              </>
            )}

            {/* Primary & Secondary Action Buttons */}
            {(hero.showPrimaryCTA || hero.showSecondaryCTA) && (
              <div className="mt-6 flex flex-wrap items-center gap-3.5 sm:gap-4">

                {hero.showPrimaryCTA && (
                  <HeroCtaAction
                    href={hero.primaryCTALink}
                    defaultHref={PUJA_HERO_DEFAULTS.primaryCTALink}
                    onFallbackClick={handleScrollToCatalogue}
                    isDynamic={hero.isDynamic}
                    className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.3)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_24px_rgba(252,163,18,0.42)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    <span>{hero.primaryCTAText}</span>

                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </HeroCtaAction>
                )}

                {hero.showSecondaryCTA && (
                  <HeroCtaAction
                    href={hero.secondaryCTALink}
                    defaultHref={PUJA_HERO_DEFAULTS.secondaryCTALink}
                    isDynamic={hero.isDynamic}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-veda-border bg-veda-surface/90 px-6 py-3.5 text-[13.5px] font-semibold text-veda-text shadow-2xs transition-all duration-300 hover:border-veda-primary hover:bg-veda-surface-tint hover:text-veda-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    <MessageSquareQuote
                      size={15}
                      className="text-veda-primary"
                    />

                    <span>{hero.secondaryCTAText}</span>
                  </HeroCtaAction>
                )}

              </div>
            )}

          </div>
        </div>
      )}
    </section>
  );
};

export default PujaServiceListingHero;
