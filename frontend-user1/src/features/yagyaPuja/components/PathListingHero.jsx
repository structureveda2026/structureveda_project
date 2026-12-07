import { Sparkles, ArrowRight, BookOpen, ScrollText, Compass, ShieldCheck } from "lucide-react";
import gitaImg from "../../../assets/images/c-gita.jpg";
import mantraImg from "../../../assets/images/c-mantra.jpg";
import { useHeroBanner } from "../../../hooks/useHeroBanner";
import { HeroResponsiveImage, HeroCtaAction } from "./heroBannerUtils";

const PATH_HERO_DEFAULTS = {
  desktopImage: gitaImg,
  mobileImage: gitaImg,
  subheading: "VEDIC PATH • RECITATION • MANTRA • SANKALPA",
  heading: "Sacred Path & Recitation",
  description:
    "Traditional scripture, Stotra and Mantra recitations arranged with Sankalpa, trained Pandits and a structured schedule.",
  overlayTheme: "light",
  overlayIntensity: 85,
  imageFocalPosition: "center",
  primaryCTAText: "Explore Path",
  primaryCTALink: "#path-catalogue",
  secondaryCTAText: "Request Custom Path",
  secondaryCTALink: "/contact",
};

const PathListingHero = ({ onExploreClick, onRequestCustomClick }) => {
  const hero = useHeroBanner("path", PATH_HERO_DEFAULTS);

  return (
    <section className="relative overflow-hidden border-b border-veda-border bg-gradient-to-b from-veda-background via-veda-surface-tint to-veda-surface-tint px-5 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      {/* Subtle glowing ambient lights */}
      <div
        className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-veda-primary/10 blur-[100px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 top-1/3 h-[400px] w-[400px] rounded-full bg-veda-secondary/15 blur-[90px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1280px]">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Hero Text Content */}
          {(hero.showTextContent || hero.showPrimaryCTA || hero.showSecondaryCTA) && (
            <div className="text-left lg:col-span-7">
              {hero.showTextContent && (
                <>
                  {/* Eyebrow */}
                  {hero.subheading && (
                    <div className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning shadow-xs">
                      <Sparkles size={13} className="text-veda-primary-hover" />
                      <span>{hero.subheading}</span>
                    </div>
                  )}

                  {/* H1 Heading */}
                  <h1 className="mt-5 font-serif text-[34px] font-semibold leading-[1.16] tracking-tight text-veda-text sm:text-[46px] lg:text-[52px]">
                    {hero.heading}
                  </h1>

                  {/* Subtitle */}
                  {hero.description && (
                    <p className="mt-4 font-serif text-[18px] font-medium leading-relaxed text-veda-warning sm:text-[21px]">
                      {hero.description}
                    </p>
                  )}

                  {/* Supporting Text (Static Default) */}
                  {!hero.isDynamic && (
                    <p className="mt-3.5 max-w-[620px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
                      Choose a traditional Path, select your preferred schedule and let Veda Structure coordinate the required Pandits, ritual arrangements and completion.
                    </p>
                  )}
                </>
              )}

              {/* CTAs */}
              {(hero.showPrimaryCTA || hero.showSecondaryCTA) && (
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  {hero.showPrimaryCTA && (
                    <HeroCtaAction
                      href={hero.primaryCTALink}
                      defaultHref={PATH_HERO_DEFAULTS.primaryCTALink}
                      onFallbackClick={onExploreClick}
                      isDynamic={hero.isDynamic}
                      className="inline-flex items-center gap-2.5 rounded-full bg-veda-primary px-7 py-3.5 text-[14.5px] font-bold text-veda-text shadow-[0_8px_20px_rgba(252,163,18,0.28)] transition duration-300 hover:bg-veda-primary-hover hover:shadow-[0_12px_26px_rgba(252,163,18,0.36)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
                    >
                      <span>{hero.primaryCTAText}</span>
                      <ArrowRight size={16} />
                    </HeroCtaAction>
                  )}

                  {hero.showSecondaryCTA && (
                    <HeroCtaAction
                      href={hero.secondaryCTALink}
                      defaultHref={PATH_HERO_DEFAULTS.secondaryCTALink}
                      onFallbackClick={onRequestCustomClick}
                      isDynamic={hero.isDynamic}
                      className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-6 py-3.5 text-[14px] font-semibold text-veda-text shadow-xs transition duration-300 hover:border-veda-primary hover:bg-veda-surface-tint focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
                    >
                      <ScrollText size={15} className="text-veda-warning" />
                      <span>{hero.secondaryCTAText}</span>
                    </HeroCtaAction>
                  )}
                </div>
              )}

              {/* Trust Markers */}
              {hero.showTextContent && (
                <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-veda-border pt-6 text-[12.5px] text-veda-muted">
                  <div className="flex items-center gap-2 font-medium">
                    <BookOpen size={16} className="text-veda-warning" />
                    <span>Authentic Granth Lineage</span>
                  </div>
                  <div className="flex items-center gap-2 font-medium">
                    <ShieldCheck size={16} className="text-veda-warning" />
                    <span>Structured Chapter Schedulings</span>
                  </div>
                  <div className="flex items-center gap-2 font-medium">
                    <Compass size={16} className="text-veda-warning" />
                    <span>Kashi Shrines & Remote Coordination</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Right Column: Hero Visuals (Sanskrit Granth & Traditional Setting) */}
          <div
            className={`relative ${
              hero.showTextContent || hero.showPrimaryCTA || hero.showSecondaryCTA
                ? "lg:col-span-5"
                : "lg:col-span-12"
            }`}
          >
            <div className="relative mx-auto max-w-[420px] lg:max-w-none">
              {/* Primary Scripture Visual Card */}
              <div className="relative overflow-hidden rounded-[26px] border border-veda-border bg-[#22170f] shadow-[0_18px_45px_rgba(60,40,20,0.18)]">
                <HeroResponsiveImage
                  desktopImage={hero.desktopImage}
                  mobileImage={hero.mobileImage}
                  alt={hero.heading || "Open Sanskrit scripture and Granth for traditional recitation"}
                  className="h-[340px] w-full object-cover opacity-90 transition duration-700 hover:scale-105 sm:h-[400px]"
                  focalPosition={hero.imageFocalPosition}
                  isDynamic={hero.isDynamic && hero.hasCustomImage}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b110a]/90 via-[#1b110a]/35 to-transparent" />

                {/* Floating Scripture Inset */}
                <div className="absolute bottom-5 left-5 right-5 rounded-[18px] border border-white/15 bg-[#1f150d]/85 p-4 backdrop-blur-md">
                  <div className="flex items-center gap-3">
                    <img
                      src={mantraImg}
                      alt="Traditional recitation setting"
                      className="h-12 w-12 rounded-xl object-cover border border-veda-border/40"
                    />
                    <div>
                      <span className="block text-[10.5px] font-bold uppercase tracking-widest text-veda-secondary">
                        SACRED GRANTH RECITATION
                      </span>
                      <p className="font-serif text-[15px] font-medium text-veda-surface">
                        Shastric Pronunciation with Sankalpa
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative Floating Counter Badge */}
              <div className="absolute -bottom-4 -left-4 hidden rounded-[20px] border border-veda-border bg-veda-surface-tint p-4 shadow-[0_12px_30px_rgba(80,50,20,0.12)] sm:block">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-veda-warning">
                  RECITATION FORMATS
                </span>
                <p className="mt-0.5 font-serif text-[17px] font-bold text-veda-text">
                  Single Session • Multi-Day • Akhand
                </p>
                <span className="text-[11px] text-veda-muted">Per Scripture Configuration</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PathListingHero;
