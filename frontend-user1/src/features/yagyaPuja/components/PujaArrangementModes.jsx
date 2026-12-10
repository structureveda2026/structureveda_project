import { Link } from "react-router-dom";
import {
  UserRound,
  UsersRound,
  Users,
  ScrollText,
  CalendarDays,
  BadgeCheck,
  Gift,
  Info,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const PARTICIPATION_MODES = [
  {
    key: "individual",
    label: "Individual",
    supportingText: "Personal Sankalp",
    icon: UserRound,
    highlighted: false,
    to: "/yagya-puja/puja/all?participation=individual",
  },
  {
    key: "family",
    label: "Family",
    supportingText: "Together in Sankalp",
    icon: UsersRound,
    highlighted: true,
    to: "/yagya-puja/puja/all?participation=family",
  },
  {
    key: "group",
    label: "Group",
    supportingText: "Collective Participation",
    icon: Users,
    highlighted: false,
    to: "/yagya-puja/puja/all?participation=group",
  },
];

const JOURNEY_STAGES = [
  {
    num: "01",
    title: "Sankalp",
    description: "Submit your required details during booking.",
    icon: ScrollText,
  },
  {
    num: "02",
    title: "Puja Date",
    description: "The puja is performed on the selected date.",
    icon: CalendarDays,
  },
  {
    num: "03",
    title: "Confirmation",
    description:
      "Receive confirmation or completion information, where provided.",
    icon: BadgeCheck,
  },
  {
    num: "04",
    title: "Prasad",
    description:
      "Delivery where specifically included or available as an additional option.",
    icon: Gift,
  },
];

/* Decorative panel corner details */
const PanelCorners = () => (
  <>
    <span className="pointer-events-none absolute left-2.5 top-2.5 h-8 w-8 border-l border-t border-veda-primary/40" />
    <span className="pointer-events-none absolute right-2.5 top-2.5 h-8 w-8 border-r border-t border-veda-primary/40" />
    <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-8 w-8 border-b border-l border-veda-primary/40" />
    <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-8 w-8 border-b border-r border-veda-primary/40" />
  </>
);

/* Decorative panel heading */
const PanelHeading = ({ children }) => (
  <div className="mb-7 flex items-center justify-center gap-3">
    <h3 className="font-sans text-[13.5px] font-bold uppercase tracking-[0.14em] text-veda-text sm:text-[14.5px]">
      {children}
    </h3>
  </div>
);

/* Participation mode row */
const ParticipationCard = ({ mode }) => {
  const Icon = mode.icon;

  return (
    <Link
      to={mode.to}
      aria-label={`${mode.label}: ${mode.supportingText} — Explore Pujas`}
      className={`group relative flex min-h-[94px] w-full cursor-pointer items-center gap-4 rounded-[16px] border px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus focus-visible:ring-offset-2 focus-visible:ring-offset-veda-surface sm:px-5 ${
        mode.highlighted
          ? "border-veda-primary bg-gradient-to-r from-veda-surface-tint to-veda-surface shadow-[0_7px_18px_rgba(252,163,18,0.16)] hover:border-veda-primary-hover hover:shadow-[0_12px_26px_rgba(252,163,18,0.24)]"
          : "border-veda-border bg-veda-surface shadow-[0_3px_10px_rgba(43,36,29,0.05)] hover:border-veda-primary hover:bg-veda-surface-tint/40 hover:shadow-[0_10px_24px_rgba(252,163,18,0.14)]"
      }`}
    >
      {/* Icon */}
      <div
        className={`flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full transition-colors ${
          mode.highlighted
            ? "bg-gradient-to-br from-veda-primary to-veda-primary-hover text-veda-text shadow-[0_5px_12px_rgba(252,163,18,0.28)]"
            : "border border-veda-border bg-veda-surface-tint text-veda-primary"
        }`}
      >
        <Icon size={26} strokeWidth={1.8} />
      </div>

      {/* Text */}
      <div className="min-w-0 flex-1">
        <h4 className="font-serif text-[20px] font-semibold leading-tight text-veda-text">
          {mode.label}
        </h4>
        <p className="mt-1 text-[13.5px] text-veda-muted">
          {mode.supportingText}
        </p>
      </div>

      {/* Recommended badge */}
      {mode.highlighted && (
        <span className="hidden shrink-0 rounded-full bg-veda-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-veda-text shadow-xs sm:inline-flex">
          Recommended
        </span>
      )}
    </Link>
  );
};

/* Journey stage */
const JourneyStage = ({ stage }) => {
  const Icon = stage.icon;

  return (
    <div className="relative flex flex-col items-center px-1 text-center">
      {/* Icon circle and number */}
      <div className="relative z-10 flex h-[84px] w-[84px] items-center justify-center rounded-full border-2 border-veda-border bg-gradient-to-br from-veda-surface to-veda-surface-tint shadow-[0_5px_15px_rgba(43,36,29,0.08)] sm:h-[92px] sm:w-[92px]">
        <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-veda-primary/35 bg-veda-surface-tint sm:h-[76px] sm:w-[76px]">
          <Icon size={34} strokeWidth={1.65} className="text-veda-primary" />
        </div>

        <span className="absolute -right-1 -top-1 flex h-[28px] min-w-[28px] items-center justify-center rounded-full border-2 border-veda-surface bg-veda-primary px-1 font-serif text-[12px] font-bold text-veda-text shadow-xs">
          {stage.num}
        </span>
      </div>

      {/* Stage title */}
      <h4 className="mt-5 font-serif text-[19px] font-semibold leading-tight text-veda-text">
        <span className="mr-1 text-veda-primary">{stage.num}.</span>
        {stage.title}
      </h4>

      {/* Stage description */}
      <p className="mx-auto mt-2 max-w-[190px] text-[13px] leading-[1.65] text-veda-muted sm:text-[13.5px]">
        {stage.description}
      </p>
    </div>
  );
};

const PujaArrangementModes = () => {
  return (
    <section
      id="online-participation"
      className="relative overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10 xl:px-12"
    >
      {/* Background decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 h-[390px] w-[390px] rounded-full border border-veda-border/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-32 h-[400px] w-[400px] rounded-full border border-veda-border/45"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1280px]">
        {/* Section Header */}
        <div className="mx-auto mb-10 max-w-[820px] text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
            One Sacred Puja,{" "}
            <span className="text-veda-primary">Three Ways</span> to Participate
          </h2>

          <p className="mx-auto mt-3.5 max-w-[660px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Wherever you are, stay connected with traditional puja ceremonies
            performed in Kashi.
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
            <span className="text-[12px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
          </div>
        </div>

        {/* Two-panel layout */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.95fr_1.45fr] lg:gap-7">
          {/* LEFT PANEL: Participation choices */}
          <div className="relative rounded-[20px] border border-veda-border bg-veda-surface p-5 shadow-[0_8px_24px_rgba(43,36,29,0.06)] sm:p-7">
            <PanelCorners />

            <PanelHeading>Choose Your Participation</PanelHeading>

            <div className="relative z-10 flex flex-col gap-4">
              {PARTICIPATION_MODES.map((mode) => (
                <ParticipationCard key={mode.key} mode={mode} />
              ))}
            </div>
          </div>

          {/* RIGHT PANEL: Puja journey */}
          <div className="relative flex flex-col justify-between rounded-[20px] border border-veda-border bg-veda-surface p-5 shadow-[0_8px_24px_rgba(43,36,29,0.06)] sm:p-7">
            <PanelCorners />

            <PanelHeading>How Your Puja Happens</PanelHeading>

            {/* Journey stages */}
            <div className="relative z-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-2 lg:gap-y-0">
              {JOURNEY_STAGES.map((stage, index) => (
                <div key={stage.num} className="relative">
                  <JourneyStage stage={stage} />

                  {/* Connector on desktop */}
                  {index !== JOURNEY_STAGES.length - 1 && (
                    <div className="absolute left-[calc(50%+49px)] top-[43px] z-0 hidden w-[calc(100%-68px)] lg:block">
                      <div className="relative flex items-center">
                        <div className="h-[2px] w-full bg-gradient-to-r from-veda-border to-veda-primary/65" />
                        <span className="absolute -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-primary shadow-2xs">
                          <ArrowRight size={13} />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Availability note */}
            <div className="relative z-10 mt-8 flex items-center justify-center gap-3 rounded-2xl border border-veda-border bg-veda-surface-tint px-4 py-3 text-center sm:rounded-full sm:px-5">
              <Info size={17} className="shrink-0 text-veda-primary" />
              <p className="text-[12.5px] leading-relaxed text-veda-muted sm:text-[13px]">
                Participation options and Prasad availability vary by puja.
                Check its individual listing for details.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PujaArrangementModes;
