import { ArrowRight } from "lucide-react";

const LotusDivider = () => (
  <div
    aria-hidden="true"
    className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary"
  >
    <span className="h-px w-12 bg-gradient-to-r from-transparent to-veda-primary/60 sm:w-16" />
    <svg viewBox="0 0 36 24" fill="none" className="h-5 w-8 text-veda-primary">
      <path
        d="M18 3C15.8 7.6 15.8 12.6 18 17C20.2 12.6 20.2 7.6 18 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path
        d="M18 17C14.2 15.2 11.2 11.4 10.2 6.8C13.8 7.8 16.5 11.6 18 17Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M18 17C21.8 15.2 24.8 11.4 25.8 6.8C22.2 7.8 19.5 11.6 18 17Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M18 17.5C13.6 17.5 9.2 15.4 5.8 12.2C9.8 11.8 14 13.8 18 17.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M18 17.5C22.4 17.5 26.8 15.4 30.2 12.2C26.2 11.8 22 13.8 18 17.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M11 20.5H25"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
    <span className="h-px w-12 bg-gradient-to-l from-transparent to-veda-primary/60 sm:w-16" />
  </div>
);

const WorkflowStepArtwork = ({ artKey }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 80 80"
    fill="none"
    stroke="#B45309"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-13 w-13 sm:h-14 sm:w-14"
  >
    {artKey === "choose" && (
      <g>
        {/* Ritual booking calendar & confirmation checkmark */}
        <rect x="17" y="20" width="46" height="42" rx="6" fill="#FFF8EB" />
        <path d="M17 31H63" />
        <path
          d="M17 26C17 22.7 19.7 20 23 20H57C60.3 20 63 22.7 63 26V31H17V26Z"
          fill="#FDC05D"
        />
        <path d="M29 15V24M51 15V24" strokeWidth="2.2" />
        <circle cx="40" cy="46.5" r="10.5" fill="#FFE6B8" stroke="#FCA312" />
        <path
          d="M35 46.5L38.5 50L45.5 42.5"
          stroke="#B45309"
          strokeWidth="2.2"
        />
      </g>
    )}

    {artKey === "details" && (
      <g>
        {/* Gotra & Sankalp details form + writing pen */}
        <rect x="18" y="16" width="36" height="48" rx="4" fill="#FFF8EB" />
        <path d="M26 27H45M26 35H46M26 43H41M26 51H36" />
        <circle cx="30" cy="21.5" r="1.8" fill="#FCA312" stroke="none" />
        <path
          d="M46 53L60 25C62 21 65 23 63 28L49 56L43 58L46 53Z"
          fill="#FDC05D"
        />
      </g>
    )}

    {artKey === "sankalp" && (
      <g>
        {/* Vedic Acharya preparing personalized Sankalpa */}
        <circle cx="40" cy="26" r="9.5" fill="#FFE6B8" />
        <path d="M40 21V24.5" stroke="#FCA312" strokeWidth="2" />
        <path
          d="M23 59C23 47.5 30 41 40 41C50 41 57 47.5 57 59"
          fill="#FDC05D"
        />
        <path d="M32 43L40 53L48 43" fill="#FFF8EB" />
        <rect x="33" y="54" width="14" height="7" rx="2" fill="#FFF8EB" />
        <circle cx="40" cy="14" r="1.8" fill="#FCA312" stroke="none" />
      </g>
    )}

    {artKey === "ritual" && (
      <g>
        {/* Consecrated Havan Kund with sacred Vedic Agni flame */}
        <path
          d="M40 45C29 45 30 32 34 25C35.5 31 39 31 41 18C44.5 27 49 30 48.5 38C48 42.5 44.5 45 40 45Z"
          fill="#FCA312"
        />
        <path
          d="M40 43C36 41 37 33 41 28C44 34 44 41 40 43Z"
          fill="#FFF8EB"
          stroke="none"
        />
        <path d="M23 47H57L52 56H28L23 47Z" fill="#FDC05D" />
        <path d="M29 56H51L48 62H32L29 56Z" fill="#FFE6B8" />
        <path d="M21 47H59" />
      </g>
    )}

    {artKey === "updates" && (
      <g>
        {/* Video & photographic ritual milestone updates */}
        <rect x="14" y="23" width="41" height="34" rx="5.5" fill="#FFF8EB" />
        <path d="M55 32L66 26V54L55 48V32Z" fill="#FDC05D" />
        <circle cx="34.5" cy="40" r="10" fill="#FFE6B8" stroke="#FCA312" />
        <path d="M31.5 35.5L40.5 40L31.5 44.5V35.5Z" fill="#FCA312" />
        <circle cx="21" cy="29.5" r="2" fill="#FCA312" stroke="none" />
      </g>
    )}

    {artKey === "prasad" && (
      <g>
        {/* Consecrated Prasad package & completion scroll */}
        <rect x="19" y="32" width="42" height="30" rx="4" fill="#FFF8EB" />
        <rect x="16" y="25" width="48" height="8.5" rx="3" fill="#FDC05D" />
        <path d="M40 25V62" stroke="#FCA312" strokeWidth="2.8" />
        <path
          d="M40 25C34.5 16 26.5 17 28.5 22.5C30.5 25 36 25 40 25Z"
          fill="#FFE6B8"
        />
        <path
          d="M40 25C45.5 16 53.5 17 51.5 22.5C49.5 25 44 25 40 25Z"
          fill="#FFE6B8"
        />
        <circle cx="40" cy="47" r="4.5" fill="#FCA312" />
      </g>
    )}
  </svg>
);

const WORKFLOW_STEPS = [
  {
    number: "01",
    artKey: "choose",
    title: "Choose Your Puja",
    description:
      "Select a suitable ritual based on your purpose and family traditions.",
  },
  {
    number: "02",
    artKey: "details",
    title: "Share Your Details",
    description:
      "Provide family gotra, nakshatra, and dedicated devotional intentions.",
  },
  {
    number: "03",
    artKey: "sankalp",
    title: "Sankalp Preparation",
    description:
      "Acharya prepares the personalized sankalpa according to your details.",
  },
  {
    number: "04",
    artKey: "ritual",
    title: "Ritual Performed",
    description:
      "Ceremony is executed with acoustic precision and prescribed Shastric vidhi.",
  },
  {
    number: "05",
    artKey: "updates",
    title: "Receive Updates",
    description:
      "Receive photographic/video updates of your specific gotra sankalpa recitation.",
  },
  {
    number: "06",
    artKey: "prasad",
    title: "Prasad / Report",
    description:
      "Receive consecrated prasad, sacred raksha sutra, and completion certificate.",
  },
];

/**
 * SECTION 8: FROM BOOKING TO SANKALP
 * Connected 3x2 workflow cards with top-anchored step ribbons, horizontal
 * illustration-to-content layout, and desktop gutter progression connectors.
 */
const UmbrellaBookingProcess = () => {
  return (
    <section
      id="booking-workflow"
      aria-labelledby="booking-workflow-heading"
      className="relative border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10 xl:px-12"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Section Heading */}
        <header className="mx-auto max-w-[740px] text-center">
          <h2
            id="booking-workflow-heading"
            className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[34px] lg:text-[42px]"
          >
            From Booking to <span className="text-veda-primary">Sankalp</span>
          </h2>

          <p className="mx-auto mt-3 max-w-[660px] font-sans text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
            A clear, organized ritual coordination journey ensuring traditional
            sanctity from your initial prayer intention to post-Purnahuti
            blessings.
          </p>

          <LotusDivider />
        </header>

        {/* 6 Connected Workflow Cards: 3x2 Desktop, 2x3 Tablet, 1-Col Mobile */}
        <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-12">
          {WORKFLOW_STEPS.map((step, idx) => {
            // Connect within each desktop row: (0 -> 1 -> 2) and (3 -> 4 -> 5)
            const hasNextInDesktopRow = idx % 3 !== 2;

            return (
              <div key={step.number} className="relative flex">
                <article className="group relative flex w-full items-center gap-4 rounded-[22px] border border-veda-border bg-veda-surface px-4 pt-7 pb-6 shadow-[0_6px_22px_rgba(43,36,29,0.045)] transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:border-veda-primary hover:shadow-[0_12px_28px_rgba(252,163,18,0.12)] sm:gap-5 sm:px-5">
                  {/* Golden Step Badge Slightly Overlapping Top Border */}
                  <span className="absolute -top-3.5 left-5 z-10 inline-flex items-center rounded-full border border-veda-secondary bg-gradient-to-r from-veda-primary to-veda-secondary px-3.5 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-veda-text shadow-[0_3px_10px_rgba(252,163,18,0.28)]">
                    Step {step.number}
                  </span>

                  {/* Left Circular Illustration */}
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-veda-secondary/75 bg-gradient-to-br from-veda-surface via-veda-surface-tint to-veda-secondary/35 p-2 shadow-[inset_0_2px_8px_rgba(252,163,18,0.14)] transition-transform duration-300 motion-safe:group-hover:scale-105 sm:h-[88px] sm:w-[88px]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-veda-primary/40"
                    />
                    <WorkflowStepArtwork artKey={step.artKey} />
                  </div>

                  {/* Subtle Vertical Divider */}
                  <div
                    aria-hidden="true"
                    className="h-16 w-px shrink-0 bg-gradient-to-b from-transparent via-veda-border to-transparent"
                  />

                  {/* Right Content Area */}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-[20px] font-bold leading-snug text-veda-text sm:text-[21px]">
                      {step.title}
                    </h3>

                    <p className="mt-1.5 font-sans text-[13.5px] leading-relaxed text-veda-muted sm:text-[14px]">
                      {step.description}
                    </p>
                  </div>
                </article>

                {/* Desktop Row Connector Arrow Positioned Safely Inside Gutter */}
                {hasNextInDesktopRow && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -right-5 z-20 hidden h-7 w-7 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-veda-secondary bg-veda-surface text-veda-primary-hover shadow-[0_2px_8px_rgba(43,36,29,0.08)] lg:flex"
                  >
                    <ArrowRight size={14} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default UmbrellaBookingProcess;
