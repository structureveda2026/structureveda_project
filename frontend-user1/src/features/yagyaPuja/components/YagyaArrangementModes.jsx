import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const YAGYA_ALL_URL = "/yagya-puja/yagya/all";

function SankalpaIcon({ mode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 88"
      className="h-20 w-auto motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="50" cy="44" r="39" fill="white" stroke="#EAD8B8" strokeWidth="1" />
      <circle cx="50" cy="44" r="34" fill="#FFF8EB" stroke="#FDC05D" strokeDasharray="1 5" strokeWidth="1" />
      <path d="M10 29l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM89 47l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FCA312" stroke="white" strokeWidth="1" />

      {mode === "individual" && (
        <g>
          <circle cx="50" cy="30" r="8" fill="#FDC05D" />
          <path d="M33 53q2-12 17-12t17 12" fill="white" />
          <path d="M50 66Q30 65 28 49q14 0 22 17Q58 49 72 49 70 65 50 66Z" fill="#FDC05D" />
          <path d="M50 66Q36 55 50 43 64 55 50 66Z" fill="white" />
        </g>
      )}
      {mode === "couple" && (
        <g>
          <path d="M50 40C28 27 47 17 50 27 53 17 72 27 50 40Z" fill="#FCA312" />
          <circle cx="41" cy="51" r="13" strokeWidth="4" />
          <circle cx="59" cy="51" r="13" stroke="#FCA312" strokeWidth="4" />
          <path d="M41 64q10 0 13-11" strokeWidth="4" />
        </g>
      )}
      {mode === "family" && (
        <g>
          <circle cx="38" cy="33" r="7" fill="#FDC05D" />
          <circle cx="62" cy="33" r="7" fill="#FDC05D" />
          <path d="M27 57v-5a11 11 0 0 1 22 0h2a11 11 0 0 1 22 0v5Z" fill="white" />
          <circle cx="50" cy="47" r="6" fill="#FDC05D" />
          <path d="M39 64a11 11 0 0 1 22 0Z" fill="#FDC05D" />
        </g>
      )}
      {mode === "remote" && (
        <g>
          <circle cx="48" cy="43" r="21" fill="white" />
          <ellipse cx="48" cy="43" rx="9" ry="21" />
          <path d="M28 43h40M31 31q17 8 34 0M31 55q17-8 34 0" />
          <path d="M64 66Q53 54 53 48a11 11 0 0 1 22 0q0 6-11 18Z" fill="#FCA312" />
          <circle cx="64" cy="48" r="4" fill="white" />
        </g>
      )}
    </svg>
  );
}

const YagyaArrangementModes = () => {
  const modes = [
    {
      id: "individual",
      title: "Individual",
      tagline: "A personal Sankalpa for your spiritual journey.",
      description:
        "Dedicated to personal spiritual growth, health-related intentions, or important life milestones with an individual Gotra prayer.",
      cta: "Explore Individual Yagya",
    },
    {
      id: "couple",
      title: "Couple",
      tagline: "A shared Sankalpa for two.",
      description:
        "Arranged jointly for husband and wife, with applicable ritual configurations for mutual harmony, family prosperity, and spiritual alignment.",
      cta: "Explore Couple Yagya",
    },
    {
      id: "family",
      title: "Family",
      tagline: "A collective prayer for your family.",
      description:
        "Include family members in the Sankalpa wherever supported, with prayers dedicated to children, parents, and multiple generations.",
      cta: "Explore Family Yagya",
    },
    {
      id: "remote",
      title: "Remote Devotees",
      tagline: "Participate in a Yagya from anywhere.",
      description:
        "Where supported by the selected service, arrangements can be made without physical presence, with applicable updates and Prasad coordination.",
      cta: "Explore Remote Yagya",
    },
  ];

  return (
    <section className="border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 xl:px-12">
      <div className="mx-auto max-w-[1280px]">

        {/* Section Header */}
        <div className="mx-auto max-w-[960px] text-balance text-center">
          <h2 className="font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[42px]">
            A Yagya Can Be Arranged{" "}
            <span className="text-veda-primary-hover">
              Around Your Sankalpa
            </span>
          </h2>

          <p className="mx-auto mt-3 max-w-[650px] text-[14px] leading-relaxed text-veda-muted sm:text-[15px]">
            Choose a participation arrangement that aligns with your
            devotional purpose and the requirements of your selected Yagya.
          </p>
        </div>

        {/* Participation Cards */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:mt-9 lg:grid-cols-4 lg:gap-6">
          {modes.map((mode) => (
            <article
              key={mode.id}
              className="group flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface text-center shadow-[0_5px_18px_rgba(92,58,18,0.05)] transition-colors hover:border-veda-primary/70 focus-within:border-veda-primary"
            >
              <div className="flex items-center justify-center gap-1 bg-gradient-to-b from-veda-surface-tint/80 to-white pt-3 text-veda-warning" aria-hidden="true">
                <span className="h-px w-12 bg-gradient-to-r from-transparent to-veda-secondary" />
                <SankalpaIcon mode={mode.id} />
                <span className="h-px w-12 bg-gradient-to-l from-transparent to-veda-secondary" />
              </div>

              <div className="flex flex-1 flex-col px-5 pb-5 pt-2">
                <h3 className="font-serif text-[23px] font-semibold leading-tight text-veda-text">
                  {mode.title}
                </h3>
                <p className="mt-2 text-balance text-[13px] font-semibold leading-relaxed text-veda-warning lg:min-h-[43px]">
                  {mode.tagline}
                </p>
                <p className="mb-5 mt-2 text-pretty text-[13px] leading-[1.7] text-veda-muted">
                  {mode.description}
                </p>

                <Link
                  to={YAGYA_ALL_URL}
                  className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-veda-border bg-veda-surface-tint px-3 py-2 text-[12px] font-bold text-veda-text transition-colors hover:border-veda-primary hover:bg-veda-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-veda-focus"
                  aria-label={`${mode.cta}, view all Yagya services`}
                >
                  {mode.cta}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};

export default YagyaArrangementModes;
