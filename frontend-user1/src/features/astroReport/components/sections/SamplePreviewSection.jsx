import { Link } from "react-router-dom";

import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import StarField from "../hero/StarField";
import SampleGallery from "../gallery/SampleGallery";
import {
  ChandraArt,
  LagnaArt,
  MahadashaArt,
  MonthlyArt,
  RemediesArt,
} from "../illustrations/FeatureArt";
import {
  SAMPLE_PREVIEW_CONTENT,
  SAMPLE_REPORT_PAGES,
} from "../../data/astroReportSections";

// Used only while an item has no real image yet.
const PLACEHOLDER_ART = {
  lagna: LagnaArt,
  chandra: ChandraArt,
  mahadasha: MahadashaArt,
  monthly: MonthlyArt,
  remedies: RemediesArt,
};

const SamplePreviewSection = () => (
  <section
    aria-labelledby="ar-preview-heading"
    className="ar-cosmic-bg relative isolate overflow-hidden pb-28 pt-20 sm:pb-32 sm:pt-24 lg:pb-40 lg:pt-32"
  >
    <StarField />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c5a15d]/70 to-transparent" aria-hidden="true" />

    <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
      <Reveal>
        <SectionHeading
          id="ar-preview-heading"
          eyebrow={SAMPLE_PREVIEW_CONTENT.eyebrow}
          title={SAMPLE_PREVIEW_CONTENT.heading}
          tone="dark"
        />
      </Reveal>

      <Reveal delay={100} className="mt-12 lg:mt-14">
        <SampleGallery items={SAMPLE_REPORT_PAGES} placeholderArt={PLACEHOLDER_ART} />
      </Reveal>

      <Reveal delay={160} className="mt-12 flex flex-col items-center text-center">
        <Link
          to="/astro-report/sample"
          className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-[#f1ddaa]/70 bg-gradient-to-br from-[#ecd69f] via-[#c5a15d] to-[#a8843f] px-8 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#101a35] shadow-[0_10px_34px_rgba(197,161,93,0.38)] transition hover:-translate-y-0.5"
        >
          Open the full sample report
        </Link>
        <p className="mt-4 max-w-md text-[13.5px] leading-[1.7] text-[#f7f3e9]/65">
          Read a complete example, with charts, dashas, gems and every month, exactly as your own report will look.
        </p>
      </Reveal>
    </div>

    {/* Ivory arch into the booking section (Phase 4) */}
    <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="block h-[40px] w-full sm:h-[60px] lg:h-[80px]">
        <path d="M0 90V46Q720 -22 1440 46V90Z" fill="#f7f3e9" />
        <path d="M0 46Q720 -22 1440 46" fill="none" stroke="#c5a15d" strokeOpacity="0.7" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  </section>
);

export default SamplePreviewSection;