import { CalendarDays, Clock3, FileText, MapPin } from "lucide-react";

import AboutVisual from "../ui/AboutVisual";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import KundaliIcon from "../ui/KundaliIcon";
import { ASTRO_REPORT_IMAGES } from "../../data/astroReportImages";
import { ABOUT_CONTENT } from "../../data/astroReportSections";
import { SECTION_IDS } from "../../data/astroReportContent";

const BASED_ON_ICONS = {
  date: CalendarDays,
  time: Clock3,
  place: MapPin,
};

const AboutSection = () => {
  const [lead, ...rest] = ABOUT_CONTENT.paragraphs;

  return (
    <section
      id={SECTION_IDS.details}
      aria-labelledby="ar-about-heading"
      className="relative scroll-mt-28 overflow-hidden bg-[#f7f3e9] py-20 sm:py-24 lg:py-32"
    >
      {/* Soft decorative glow */}
      <div
        className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(197,161,93,0.16),transparent)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-[1280px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-20 lg:px-12">
        {/* Artwork */}
        <Reveal className="mx-auto w-full max-w-[300px] min-[420px]:max-w-[340px] sm:max-w-[420px] lg:max-w-[460px]">
          <div className="relative">
            <div
              className="absolute -inset-4 rounded-t-[999px] rounded-b-[28px] border border-[#c5a15d]/35"
              aria-hidden="true"
            />
            <div className="relative aspect-[400/480] drop-shadow-[0_28px_44px_rgba(16,26,53,0.28)]">
              <AboutVisual image={ASTRO_REPORT_IMAGES.about.art} />
            </div>

            {/* Floating "report page" card */}
            {/* <div className="ar-float-slow absolute -bottom-6 -right-2 w-[168px] rounded-2xl border border-[#c5a15d]/45 bg-white p-4 shadow-[0_20px_44px_rgba(16,26,53,0.22)] sm:-right-8 sm:w-[190px]">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#101a35] text-[#e6cc93]">
                  <FileText size={15} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#a8843f]">
                    Personalized PDF
                  </p>
                  <p className="ar-heading text-[13px] leading-tight text-[#101a35]">
                    Annual Report 2027
                  </p>
                </div>
              </div>
              <div className="mt-3.5 space-y-1.5" aria-hidden="true">
                <span className="block h-1.5 w-full rounded-full bg-[#101a35]/10" />
                <span className="block h-1.5 w-[82%] rounded-full bg-[#101a35]/10" />
                <span className="block h-1.5 w-[64%] rounded-full bg-[#c5a15d]/45" />
              </div>
              <KundaliIcon size={22} className="mt-3 text-[#c5a15d]" />
            </div> */}
          </div>
        </Reveal>

        {/* Copy */}
        <div>
          <Reveal>
            <SectionHeading
              id="ar-about-heading"
              eyebrow={ABOUT_CONTENT.eyebrow}
              title={ABOUT_CONTENT.heading}
              align="left"
            />
          </Reveal>

          <Reveal delay={100} className="mt-8">
            <p className="max-w-[36rem] text-[17px] leading-[1.8] text-[#101a35] sm:text-[18px]">
              {lead}
            </p>
          </Reveal>

          <div className="mt-5 max-w-[36rem] space-y-4">
            {rest.map((paragraph, index) => (
              <Reveal key={paragraph} delay={160 + index * 70}>
                <p className="text-[15.5px] leading-[1.85] text-[#101a35]/70 sm:text-[16px]">
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={420} className="mt-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a8843f]">
              Prepared from your
            </p>
            <ul className="mt-3.5 flex flex-wrap gap-3">
              {ABOUT_CONTENT.basedOn.map(({ id, label }) => {
                const Icon = BASED_ON_ICONS[id];
                return (
                  <li
                    key={id}
                    className="flex items-center gap-2.5 rounded-full border border-[#c5a15d]/45 bg-white px-4 py-2.5 shadow-[0_4px_16px_rgba(16,26,53,0.05)]"
                  >
                    <Icon size={16} strokeWidth={1.8} className="text-[#a8843f]" aria-hidden="true" />
                    <span className="text-[13px] font-semibold text-[#101a35]">{label}</span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;