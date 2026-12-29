import { ArrowRight, BookOpen } from "lucide-react";

import heroPathImg from "../../../assets/images/path/kashi-recitation.jpg";
import { useHeroBanner } from "../../../hooks/useHeroBanner";
import { HeroResponsiveImage, HeroCtaAction } from "./heroBannerUtils";

const accent = "Live from Kashi";

const PATH_HERO_DEFAULTS = {
  desktopImage: heroPathImg,
  mobileImage: heroPathImg,
  subheading: "PATH & SACRED RECITATIONS",
  heading: `Path & Sacred Recitations ${accent}`,
  description:
    "Traditional scripture, Stotra and Mantra recitations arranged with Sankalp, trained Vedic scholars and a structured schedule.",
  primaryCTAText: "Explore Path & Recitations",
  primaryCTALink: "#path-catalogue-heading",
  secondaryCTAText: "How Path Is Performed",
  secondaryCTALink: "#how-path-is-performed",
};

const action =
  "inline-flex min-h-12 w-full sm:w-auto px-6 py-3 cursor-pointer items-center justify-center gap-2 rounded-full text-center text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white xl:text-[15px]";

export default function PathListingHero({ onExploreClick, onHowItWorksClick }) {
  const hero = useHeroBanner("path", PATH_HERO_DEFAULTS);

  return (
    <section aria-labelledby="path-hero-heading" className="w-full p-0">
      <div className="relative isolate w-full overflow-hidden bg-[#0c0b08] text-[#fff3d9]">
        {/* Full Width Hero Image */}
        <div className="absolute inset-x-0 top-0 h-[min(89vw,450px)] md:h-full">
          <HeroResponsiveImage
            desktopImage={hero.desktopImage}
            mobileImage={hero.mobileImage}
            alt=""
            className="h-full w-full object-cover object-[88%_center] md:object-[49%_top] lg:object-[45%_top]"
            focalPosition={hero.imageFocalPosition}
            isDynamic={hero.hasCustomImage}
          />

          {/* Existing Image Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(0deg,#0c0b08,transparent_38%)] md:bg-[linear-gradient(90deg,rgba(6,6,4,.82)_20%,rgba(6,6,4,.65)_43%,transparent_62%)] xl:bg-[linear-gradient(90deg,rgba(6,6,4,.4)_30%,transparent_47%)]" />
        </div>

        {/* Hero Content */}
        <div className="relative mx-auto flex w-full max-w-[1376px] flex-col justify-center px-5 pb-10 pt-[min(76vw,380px)] sm:px-8 md:min-h-[520px] md:py-14 lg:min-h-[560px] lg:px-10 xl:px-12">
          <div className="max-w-[620px] md:w-[52%]">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-veda-secondary">
              <BookOpen size={16} aria-hidden="true" />
              {hero.subheading}
            </p>
            <h1
              id="path-hero-heading"
              className="mt-4 font-serif text-[36px] font-semibold leading-[1.08] tracking-tight sm:text-[40px] lg:text-[50px] xl:text-[54px]"
            >
              {hero.heading === PATH_HERO_DEFAULTS.heading ? (
                <>
                  Path &amp; Sacred <span className="block">Recitations</span>{" "}
                  <span className="block text-veda-secondary">{accent}</span>
                </>
              ) : (
                hero.heading
              )}
            </h1>

            <p className="mt-5 max-w-[520px] text-pretty text-[15px] leading-relaxed text-white/90 lg:text-[17px]">
              {hero.description}
            </p>

            {/* CTA Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3 xl:gap-4">
              <HeroCtaAction
                href={hero.primaryCTALink}
                defaultHref={PATH_HERO_DEFAULTS.primaryCTALink}
                onFallbackClick={onExploreClick}
                isDynamic={hero.isDynamic}
                className={`group bg-veda-primary text-veda-text shadow-sm hover:bg-veda-secondary ${action}`}
              >
                {hero.primaryCTAText}

                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                />
              </HeroCtaAction>

              <HeroCtaAction
                href={hero.secondaryCTALink}
                defaultHref={PATH_HERO_DEFAULTS.secondaryCTALink}
                onFallbackClick={onHowItWorksClick}
                isDynamic={hero.isDynamic}
                className={`border border-white/50 bg-black/20 text-white hover:bg-white/15 ${action}`}
              >
                {hero.secondaryCTAText}
              </HeroCtaAction>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
