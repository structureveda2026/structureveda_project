import {
  BriefcaseBusiness,
  GraduationCap,
  HeartHandshake,
  Hourglass,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";

import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import StarField from "../hero/StarField";
import {
  AUDIENCE_CONTENT,
  AUDIENCE_ITEMS,
} from "../../data/astroReportSections";

const AUDIENCE_ICONS = {
  students: GraduationCap,
  professionals: BriefcaseBusiness,
  business: Store,
  relationships: HeartHandshake,
  mahadasha: Hourglass,
  guidance: Sparkles,
};

const AudienceCard = ({ item }) => {
  const Icon = AUDIENCE_ICONS[item.id];

  return (
    <article className="ar-feature-card group flex h-full items-start gap-5 rounded-[20px] p-6 sm:p-7">
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-[#c5a15d]/55 bg-[#c5a15d]/10 text-[#e6cc93] transition-all duration-500 group-hover:scale-105 group-hover:border-[#e6cc93] group-hover:bg-[#c5a15d]/20">
        <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
      </span>
      <div>
        <h3 className="ar-heading text-[1.2rem] leading-snug text-white">
          {item.label}
        </h3>
        <p className="mt-2 text-[14.5px] leading-[1.7] text-[#f7f3e9]/72">
          {item.description}
        </p>
      </div>
    </article>
  );
};

const AudienceSection = () => (
  <section
    aria-labelledby="ar-audience-heading"
    className="ar-cosmic-bg relative isolate overflow-hidden pb-28 pt-20 sm:pb-32 sm:pt-24 lg:pb-40 lg:pt-32"
  >
    <StarField />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c5a15d]/70 to-transparent" aria-hidden="true" />

    <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
      <Reveal>
        <SectionHeading
          id="ar-audience-heading"
          eyebrow={AUDIENCE_CONTENT.eyebrow}
          title={AUDIENCE_CONTENT.heading}
          tone="dark"
        />
      </Reveal>

      <ul className="mt-14 grid gap-5 sm:grid-cols-2 sm:auto-rows-fr lg:mt-16 lg:grid-cols-3 lg:gap-6">
        {AUDIENCE_ITEMS.map((item, index) => (
          <li key={item.id} className="h-full">
            <Reveal delay={(index % 3) * 90} className="h-full">
              <AudienceCard item={item} />
            </Reveal>
          </li>
        ))}
      </ul>

      {/* Highlight */}
      <Reveal delay={120} className="mx-auto mt-12 max-w-[56rem] lg:mt-14">
        <div className="rounded-[26px] bg-gradient-to-br from-[#f1ddaa] via-[#c5a15d] to-[#a8843f] p-[1.5px] shadow-[0_24px_60px_rgba(197,161,93,0.25)]">
          <div className="flex flex-col items-center gap-5 rounded-[25px] bg-[#f7f3e9] px-6 py-8 text-center sm:flex-row sm:gap-7 sm:px-10 sm:py-9 sm:text-left">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#101a35] text-[#e6cc93] shadow-[0_8px_24px_rgba(16,26,53,0.3)]">
              <ShieldCheck size={28} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#a8843f]">
                {AUDIENCE_CONTENT.highlightLabel}
              </p>
              <p className="ar-heading mt-2 text-[1.3rem] leading-[1.4] text-[#101a35] sm:text-[1.55rem]">
                {AUDIENCE_CONTENT.highlight}
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </div>

    {/* Ivory arch into How It Works */}
    <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="block h-[40px] w-full sm:h-[60px] lg:h-[80px]">
        <path d="M0 90V46Q720 -22 1440 46V90Z" fill="#f7f3e9" />
        <path d="M0 46Q720 -22 1440 46" fill="none" stroke="#c5a15d" strokeOpacity="0.7" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  </section>
);

export default AudienceSection;