import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import StarField from "../hero/StarField";
import CardArt from "../ui/CardArt";
import {
  ChandraArt,
  LagnaArt,
  MahadashaArt,
  MonthlyArt,
  PeriodsArt,
  RemediesArt,
} from "../illustrations/FeatureArt";
import { ASTRO_REPORT_IMAGES } from "../../data/astroReportImages";
import {
  INCLUDED_CONTENT,
  REPORT_FEATURES,
} from "../../data/astroReportSections";

const FEATURE_ART = {
  lagna: LagnaArt,
  chandra: ChandraArt,
  mahadasha: MahadashaArt,
  periods: PeriodsArt,
  remedies: RemediesArt,
  monthly: MonthlyArt,
};

const FeatureCard = ({ feature, number }) => {
  const Art = FEATURE_ART[feature.id];

  return (
    <article className="ar-feature-card group relative flex h-full flex-col overflow-hidden rounded-[22px]">
      <div className="ar-art-panel relative h-[176px] overflow-hidden text-[#e6cc93] sm:h-[190px]">
        <CardArt image={ASTRO_REPORT_IMAGES.features[feature.id]} Art={Art} />
        <span
          className="ar-heading absolute left-5 top-4 text-[2.1rem] font-semibold leading-none text-[#c5a15d]/55 transition-colors duration-500 group-hover:text-[#e6cc93]"
          aria-hidden="true"
        >
          {number}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="ar-heading text-[1.3rem] leading-snug text-white sm:text-[1.4rem]">
          {feature.title}
        </h3>
        <p className="mt-3 text-[14.5px] leading-[1.75] text-[#f7f3e9]/70">
          {feature.description}
        </p>
        <span
          className="mt-auto block pt-6"
          aria-hidden="true"
        >
          <span className="block h-px w-10 bg-[#c5a15d] transition-all duration-500 group-hover:w-full" />
        </span>
      </div>
    </article>
  );
};

const IncludedSection = () => (
  <section
    aria-labelledby="ar-included-heading"
    className="ar-cosmic-bg relative isolate overflow-hidden py-20 sm:py-24 lg:py-32"
  >
    <StarField />

    {/* Gold hairline + diamond where the ivory About section meets this one */}
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c5a15d]/70 to-transparent" aria-hidden="true" />

    <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
      <Reveal>
        <SectionHeading
          id="ar-included-heading"
          eyebrow={INCLUDED_CONTENT.eyebrow}
          title={INCLUDED_CONTENT.heading}
          tone="dark"
        />
      </Reveal>

      <div className="mt-14 grid gap-5 sm:auto-rows-fr sm:grid-cols-2 sm:gap-6 lg:mt-16 lg:grid-cols-3 lg:gap-7">
        {REPORT_FEATURES.map((feature, index) => (
          <Reveal
            key={feature.id}
            delay={(index % 3) * 90}
            className="h-full"
          >
            <FeatureCard feature={feature} number={String(index + 1).padStart(2, "0")} />
          </Reveal>
        ))}
      </div>
    </div>

    {/* Ivory arch into the next section */}
    <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="block h-[40px] w-full sm:h-[60px] lg:h-[80px]">
        <path d="M0 90V46Q720 -22 1440 46V90Z" fill="#f7f3e9" />
        <path d="M0 46Q720 -22 1440 46" fill="none" stroke="#c5a15d" strokeOpacity="0.7" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  </section>
);

export default IncludedSection;