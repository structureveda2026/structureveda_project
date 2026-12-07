
import {
  Users,
  Sliders,
  Calendar,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const YagyaPanditTeamSection = () => {
  const steps = [
    {
      label: "Selected Yagya",
      desc: "Core ritual specifications and deity vidhi",
      icon: CheckCircle2,
    },
    {
      label: "Duration",
      desc: "Multi-day commitment of 3, 5, 7, 9 or 11 days",
      icon: Calendar,
    },
    {
      label: "Ritual Configuration",
      desc: "Target mantra count and ahuti volume",
      icon: Sliders,
    },
    {
      label: "Pandit Requirement",
      desc: "Minimum and recommended priest requirements",
      icon: Users,
    },
    {
      label: "Availability",
      desc: "Priest team scheduling and verification",
      icon: Calendar,
    },
    {
      label: "Booking Confirmation",
      desc: "Dedicated ceremony team assignment",
      icon: CheckCircle2,
    },
  ];

  return (
    <section className="border-b border-veda-border bg-veda-background px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-[1280px]">

        {/* Section Heading */}
        <div className="mx-auto max-w-[850px] text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
            PRIESTHOOD ALLOCATION
          </p>

          <h2 className="mt-3 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
            The Required Pandit Team Is{" "}
            <span className="text-veda-primary-hover">
              Calculated
            </span>{" "}
            for Your Yagya
          </h2>

          <p className="mx-auto mt-4 max-w-[680px] text-[14px] leading-relaxed text-veda-muted sm:text-[16px]">
            The number of Pandits required depends on the selected Yagya,
            duration and configured ritual requirements.
          </p>
        </div>

        {/* Process Flow */}
        <div className="mt-12 lg:mt-14">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {steps.map((item, idx) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="group relative flex min-h-[205px] flex-col rounded-2xl border border-veda-border bg-veda-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:shadow-[0_8px_24px_rgba(252,163,18,0.09)]"
                >
                  {/* Step Number and Icon */}
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 min-w-8 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint px-2 text-[11px] font-bold text-veda-warning">
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-veda-surface-tint text-veda-primary-hover transition-colors duration-300 group-hover:bg-veda-primary group-hover:text-veda-text">
                      <Icon size={19} strokeWidth={1.8} />
                    </div>
                  </div>

                  {/* Step Content */}
                  <div className="mt-5">
                    <h3 className="font-serif text-[16px] font-semibold leading-snug text-veda-text">
                      {item.label}
                    </h3>

                    <p className="mt-2 text-[12.5px] leading-[1.7] text-veda-muted">
                      {item.desc}
                    </p>
                  </div>

                  {/* Bottom Accent */}
                  <div className="mt-auto flex items-center gap-1.5 pt-5">
                    <span className="h-1 w-7 rounded-full bg-veda-primary transition-all duration-300 group-hover:w-11" />
                    <span className="h-1 w-1 rounded-full bg-veda-border" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Structured Capacity Model */}
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-veda-border bg-veda-surface-tint/60 px-5 py-5 sm:flex-row sm:items-center sm:gap-5 sm:px-7">
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-veda-surface text-veda-primary-hover">
              <Users size={18} />
            </div>

            <h3 className="text-[13px] font-bold text-veda-text">
              Structured Capacity Model
            </h3>
          </div>

          <div className="hidden h-9 w-px shrink-0 bg-veda-border sm:block" />

          <p className="text-[12.5px] leading-relaxed text-veda-muted sm:text-[13px]">
            Rather than arbitrary rules, priest requirements are calculated
            based on{" "}
            <span className="font-semibold text-veda-text">
              minimum Pandits
            </span>
            ,{" "}
            <span className="font-semibold text-veda-text">
              recommended Acharyas
            </span>
            ,{" "}
            <span className="font-semibold text-veda-text">
              specific Veda skillsets
            </span>{" "}
            and{" "}
            <span className="font-semibold text-veda-text">
              daily ritual hours
            </span>
            .
          </p>
        </div>

      </div>
    </section>
  );
};

export default YagyaPanditTeamSection;
