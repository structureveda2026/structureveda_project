
import {
  Calendar,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Flame,
  Lamp,
} from "lucide-react";

const scheduleStages = [
  {
    dayLabel: "DAY 01",
    number: "01",
    title: "Consecration & Initial Offerings",
    icon: Sparkles,
    points: [
      "Sankalpa: Seeker Name, Gotra & Purpose invocation",
      "Purification / Initial Altar Ritual",
      "Mantra: Initial Japa commitments",
      "Agni Establishment in ceremonial havan kund",
      "First sacred Ahuti oblations",
    ],
  },
  {
    dayLabel: "DAY 02",
    number: "02",
    title: "Deepening Ritual Cadence",
    icon: BookOpen,
    points: [
      "Morning Swasti Vachan & Kalash Pujan",
      "Prescribed Mantra chanting by Vedic team",
      "Yagya Vidhi with specialized herbs & Cow Ghee",
      "Ahuti: Continuous dedicated oblations",
      "Continuation of disciplined ritual flow",
    ],
  },
  {
    dayLabel: "DAY 03+",
    number: "03",
    title: "Mid-Anushthan Continuity",
    icon: Flame,
    points: [
      "Intensive acoustic Mantra avartans",
      "Ahuti offerings with sacred samagri & Bilva/Lotus",
      "Prescribed Shastric Vidhi progression",
      "Completion Stage preparations",
      "Mid-ritual Aarti & Tarpana",
    ],
  },
  {
    dayLabel: "FINAL DAY",
    number: "04",
    title: "Purnahuti & Completion",
    icon: Lamp,
    isFinal: true,
    points: [
      "Grand Completion Ritual",
      "Maha Purnahuti with coconut and holy silk wrap",
      "Vasordhara: Continuous unbroken ghee stream",
      "Sankalpa Completion & Priestly blessings",
      "Prasad / Completion Arrangements coordination",
    ],
  },
];

const YagyaDailyTimelineSection = () => {
  return (
    <section className="relative isolate overflow-hidden border-b border-veda-border bg-[#FFFff] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">

      {/* Subtle decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute left-1/2 top-20 h-[480px] w-[480px] -translate-x-1/2 rounded-full border border-[#D9B96F]/15" />
        <div className="absolute left-1/2 top-32 h-[380px] w-[380px] -translate-x-1/2 rounded-full border border-[#D9B96F]/15" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#FCA312]/[0.04] blur-3xl" />
        <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[#D9B96F]/[0.06] blur-3xl" />
      </div>

      <div className="mx-auto max-w-[1400px]">

        {/* Section Header */}
        <div className="mx-auto max-w-[780px] text-center">

          <h2
            className="font-serif text-[30px] font-semibold leading-[1.15] text-veda-text sm:text-[38px] lg:text-[46px]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            A Structured Ritual,{" "}
            <span className="text-veda-primary-hover">Day by Day</span>
          </h2>

          <p className="mx-auto mt-4 max-w-[700px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[16px]">
            Each day follows a disciplined schedule designed to systematically
            build acoustic and spiritual resonance.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative mt-10 lg:mt-12">

          {/* Connecting horizontal line: desktop only */}
          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-[25px] hidden h-[2px] bg-gradient-to-r from-[#D8B56B] via-[#B77920] to-[#D8B56B] lg:block"
          />

          {/* Timeline Cards */}
          <div className="relative grid grid-cols-1 gap-12 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-4 lg:gap-6">

            {scheduleStages.map((stage) => {
              const Icon = stage.icon;

              return (
                <div
                  key={stage.dayLabel}
                  className="relative flex min-w-0 flex-col pt-3"
                >

                  {/* Timeline Number */}
                  <div className="relative z-10 mx-auto mb-0 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border-2 border-[#D8B56B] bg-[#FFF9ED] text-[19px] font-semibold text-[#80551C] shadow-[0_4px_16px_rgba(183,121,32,0.13)] lg:mb-0">
                    {stage.number}
                  </div>

                  {/* Floating Icon */}
                  <div className="relative z-20 mx-auto -mb-[23px] flex h-[48px] w-[48px] items-center justify-center rounded-full border border-[#E4D0A5] bg-[#FFF9ED] text-[#A87526] shadow-sm">
                    <Icon size={23} strokeWidth={1.6} />
                  </div>

                  {/* Day Card */}
                  <article
                    className={`relative flex h-full min-h-[390px] flex-col rounded-[24px] border px-6 pb-7 pt-10 transition-all duration-300 sm:min-h-[410px] ${stage.isFinal
                      ? "border-[#6D4A25] bg-[#29190F] text-[#FFF8E9] shadow-[0_14px_35px_rgba(50,29,13,0.20)] hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(50,29,13,0.25)]"
                      : "border-[#DCCBA8] bg-white text-veda-text shadow-[0_8px_25px_rgba(69,49,22,0.06)] hover:-translate-y-1 hover:border-[#C49A4D] hover:shadow-[0_14px_30px_rgba(183,121,32,0.12)]"
                      }`}
                  >

                    {/* Day heading */}
                    <div
                      className={`flex items-center justify-between border-b pb-4 ${stage.isFinal
                        ? "border-[#80613B]"
                        : "border-[#E8DDC9]"
                        }`}
                    >
                      <span
                        className={`font-serif text-[19px] font-bold tracking-wide ${stage.isFinal
                          ? "text-[#E8BC70]"
                          : "text-[#A56522]"
                          }`}
                      >
                        {stage.dayLabel}
                      </span>

                      <Calendar
                        size={17}
                        strokeWidth={1.6}
                        className={
                          stage.isFinal
                            ? "text-[#C8A56D]"
                            : "text-[#8C826F]"
                        }
                      />
                    </div>

                    {/* Stage Title */}
                    <h3
                      className={`mt-5 font-serif text-[19px] font-semibold leading-snug ${stage.isFinal
                        ? "text-[#FFF3DE]"
                        : "text-veda-text"
                        }`}
                      style={{ fontFamily: '"Cormorant Garamond", serif' }}
                    >
                      {stage.title}
                    </h3>

                    {/* Ritual Points */}
                    <ul className="mt-5 flex flex-1 flex-col gap-3.5">
                      {stage.points.map((point, index) => (
                        <li
                          key={`${stage.dayLabel}-${index}`}
                          className="flex items-start gap-2.5"
                        >
                          <CheckCircle2
                            size={16}
                            strokeWidth={1.8}
                            className={`mt-[3px] shrink-0 ${stage.isFinal
                              ? "text-[#D8AD65]"
                              : "text-[#BD913F]"
                              }`}
                          />

                          <span
                            className={`text-[13px] leading-[1.55] sm:text-[13.5px] ${stage.isFinal
                              ? "text-[#F0E2CE]"
                              : "text-[#655D52]"
                              }`}
                          >
                            {point}
                          </span>
                        </li>
                      ))}
                    </ul>

                  </article>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};

export default YagyaDailyTimelineSection;
