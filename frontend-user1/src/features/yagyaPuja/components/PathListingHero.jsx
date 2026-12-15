import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import heroPathImg from "../../../assets/images/path/hero-path.webp";
import { useHeroBanner } from "../../../hooks/useHeroBanner";
import { HeroResponsiveImage, HeroCtaAction } from "./heroBannerUtils";
import { BlurText, Reveal, PATH_EASE } from "./motion/PathMotion";

const PATH_HERO_DEFAULTS = {
  desktopImage: heroPathImg,
  mobileImage: heroPathImg,
  subheading: "PATH & SACRED RECITATIONS",
  heading: "Path & Sacred Recitations in Kashi",
  description:
    "Traditional scripture, Stotra and Mantra recitations arranged with Sankalpa, trained Vedic scholars and a structured schedule.",
  overlayTheme: "light",
  overlayIntensity: 85,
  imageFocalPosition: "center",
  primaryCTAText: "Explore Path & Recitations",
  primaryCTALink: "#path-catalogue-heading",
  secondaryCTAText: "How Path Is Performed",
  secondaryCTALink: "#how-path-is-performed",
};

const PathListingHero = ({ onExploreClick, onHowItWorksClick }) => {
  const hero = useHeroBanner("path", PATH_HERO_DEFAULTS);
  const shouldReduce = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [0, 20]);

  return (
    <section
      ref={sectionRef}
      className="border-b border-[#F1E4CC] bg-gradient-to-b from-[#FFF8EB] to-white px-5 pt-7 pb-10 sm:px-8 lg:px-12 lg:pt-10 lg:pb-14"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="text-left lg:col-span-6">
            {hero.subheading && (
              <Reveal immediate direction="up" distance={10} delay={0.05}>
                <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
                  {hero.subheading}
                </p>
              </Reveal>
            )}

            <h1 className="mt-3 font-serif text-[34px] font-semibold leading-[1.14] tracking-tight text-[#2B241D] lg:text-[48px]">
              <BlurText text={hero.heading} totalDuration={0.6} />
            </h1>

            <Reveal immediate direction="up" distance={14} delay={0.25}>
              <div className="mt-4 space-y-2 text-[16px] leading-relaxed text-[#685C4F]">
                <p>{hero.description}</p>
                <p>
                  Choose a sacred text, select your preferred arrangement and participate in Kashi or remotely.
                </p>
              </div>
            </Reveal>

            <Reveal immediate direction="up" distance={14} delay={0.38}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <HeroCtaAction
                  href={hero.primaryCTALink}
                  defaultHref={PATH_HERO_DEFAULTS.primaryCTALink}
                  onFallbackClick={onExploreClick}
                  isDynamic={hero.isDynamic}
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#FCA312] px-7 py-3.5 text-[15px] font-semibold text-[#2B241D] shadow-sm transition-colors duration-200 hover:bg-[#E9950B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA312] cursor-pointer"
                >
                  {!shouldReduce && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                    />
                  )}
                  <span className="relative z-10">{hero.primaryCTAText}</span>
                  <ArrowRight
                    size={16}
                    className="relative z-10 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </HeroCtaAction>

                <HeroCtaAction
                  href={hero.secondaryCTALink}
                  defaultHref={PATH_HERO_DEFAULTS.secondaryCTALink}
                  onFallbackClick={onHowItWorksClick}
                  isDynamic={hero.isDynamic}
                  className="inline-flex items-center gap-2 rounded-full border border-[#EAD8B8] bg-white px-6 py-3.5 text-[15px] font-semibold text-[#2B241D] shadow-sm transition-colors duration-200 hover:border-[#FCA312] hover:bg-[#FFF8EB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA312] cursor-pointer"
                >
                  <span>{hero.secondaryCTAText}</span>
                </HeroCtaAction>
              </div>
            </Reveal>

            <Reveal immediate direction="up" distance={12} delay={0.48}>
              <p className="mt-6 border-t border-[#F1E4CC] pt-5 text-[14px] font-medium text-[#685C4F]">
                Traditional recitation in Kashi · Individual &amp; family Sankalp · Online participation available
              </p>
            </Reveal>
          </div>

          {/* Right Column: Clean 4:3 Image (scale 1.05 -> 1 on load + subtle scroll parallax) */}
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB] shadow-sm">
              <motion.div
                initial={shouldReduce ? false : { scale: 1.05, opacity: 0.92 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: shouldReduce ? 0 : 1.2, ease: PATH_EASE }}
                style={shouldReduce ? undefined : { y: imageParallaxY }}
                className="h-full w-full"
              >
                <HeroResponsiveImage
                  desktopImage={hero.desktopImage}
                  mobileImage={hero.mobileImage}
                  alt="Priest hands turning pages of a traditional Sanskrit Granth on a wooden stand beside a brass diya in Kashi"
                  className="h-full w-full object-cover"
                  focalPosition={hero.imageFocalPosition}
                  isDynamic={hero.isDynamic && hero.hasCustomImage}
                  loading="eager"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PathListingHero;
