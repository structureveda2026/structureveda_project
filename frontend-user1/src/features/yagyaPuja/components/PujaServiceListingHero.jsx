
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

    const el = document.getElementById("puja-catalogue");

    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative flex min-h-[520px] items-center overflow-hidden border-b border-[#ebdcc4] px-5 py-9 sm:min-h-[540px] sm:px-8 sm:py-11 lg:min-h-[560px] lg:px-12 lg:py-12">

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
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#fffaf0]/92 via-[#fffaf0]/82 via-[36%] via-[#fffaf0]/32 via-[56%] to-transparent to-[76%] max-lg:bg-gradient-to-b max-lg:from-[#fffaf0]/95 max-lg:via-[#fffaf0]/85 max-lg:to-[#fffaf0]/40"
        />
      )}

      {/* Layer 3: Subtle Golden Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-[#eab12c]/6 blur-[130px]"
      />

      {/* Main Editorial Content */}
      {(hero.showTextContent || hero.showPrimaryCTA || hero.showSecondaryCTA) && (
        <div className="relative z-10 mx-auto w-full max-w-[1360px]">

          {/* Left Editorial Content Area */}
          <div className="max-w-[620px] lg:max-w-[640px]">

            {hero.showTextContent && (
              <>
                {/* Editorial Eyebrow */}
                {hero.subheading && (
                  <div className="inline-flex items-center gap-2 text-[#b36c1e]">
                    <span className="text-[12px] text-[#c77722]">✦</span>

                    <span
                      className={`font-sans text-[11px] font-bold uppercase tracking-[0.24em] ${
                        useDarkText ? "text-[#8e4f0d]" : "text-[#f5ce6f]"
                      }`}
                    >
                      {hero.subheading}
                    </span>

                    <span
                      aria-hidden="true"
                      className="h-px w-12 bg-[#c77722]/35 sm:w-16"
                    />
                  </div>
                )}

                {/* Main Heading */}
                {hero.isDynamic ? (
                  <h1
                    className={`mt-3.5 max-w-[540px] font-serif text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[40px] lg:text-[50px] xl:text-[54px] ${
                      useDarkText ? "text-[#2b241d]" : "text-[#fffdfa]"
                    }`}
                  >
                    {hero.heading}
                  </h1>
                ) : (
                  <h1 className="mt-3.5 max-w-[540px] font-serif text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[40px] lg:text-[50px] xl:text-[54px]">
                    <span className="text-[#2b241d]">Vedic Puja,</span>

                    <br className="hidden sm:inline" />

                    <span className="text-[#b36c1e]"> Performed With </span>

                    <span className="text-[#2b241d]">Purpose</span>
                  </h1>
                )}

                {/* Subtitle */}
                {!hero.isDynamic && (
                  <p className="mt-3.5 max-w-[580px] font-serif text-[17px] font-medium leading-relaxed text-[#45372a] sm:text-[18.5px]">
                    Traditional Vedic rituals, thoughtfully arranged around your
                    Sankalpa.
                  </p>
                )}

                {/* Supporting Description */}
                {hero.description && (
                  <p
                    className={`mt-3 max-w-[560px] font-sans text-[14px] leading-relaxed sm:text-[15px] ${
                      useDarkText ? "text-[#65584a]" : "text-[#ede1d1]"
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
                    useDarkText ? "text-[#473a2e]" : "text-[#d9c9b5]"
                  }`}
                >

                  <div className="flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-[#b36c1e]" />
                    <span>Prescribed Shastric Vidhi</span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden text-[#d5c3aa] sm:inline"
                  >
                    •
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Award size={15} className="text-[#b36c1e]" />
                    <span>Learned Vedic Acharyas</span>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden text-[#d5c3aa] sm:inline"
                  >
                    •
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Sparkles size={15} className="text-[#b36c1e]" />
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
                    className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#eab12c] px-7 py-3.5 text-[14px] font-bold text-[#1c1308] shadow-[0_4px_18px_rgba(234,177,44,0.3)] transition-all duration-300 hover:bg-[#dda018] hover:shadow-[0_6px_24px_rgba(234,177,44,0.4)] active:scale-[0.98]"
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
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#dcc5a7] bg-[#fffaf0]/85 px-6 py-3.5 text-[13.5px] font-semibold text-[#2b241d] shadow-2xs transition-all duration-300 hover:border-[#b36c1e] hover:bg-[#fffdfa] hover:text-[#b36c1e]"
                  >
                    <MessageSquareQuote
                      size={15}
                      className="text-[#b36c1e]"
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
