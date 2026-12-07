
import {
  BookOpen,
  Users,
  CalendarDays,
  Package,
  HeartHandshake,
  Laptop,
  ArrowUpRight,
} from "lucide-react";

const YagyaWhyVedaStructure = () => {
  const features = [
    {
      number: "01",
      title: "Defined Ritual Configuration",
      desc: "Clear Shastric specifications detailing presiding deities, mantra commitments, and the traditional sequence of each ritual.",
      icon: BookOpen,
    },
    {
      number: "02",
      title: "Pandit Coordination",
      desc: "Dedicated coordination of Vedic Purohits with attention to traditional chanting, ritual procedures, and required expertise.",
      icon: Users,
    },
    {
      number: "03",
      title: "Multi-Day Scheduling",
      desc: "Organized scheduling of daily ritual sessions across consecutive days, aligned with the selected Yagya configuration.",
      icon: CalendarDays,
    },
    {
      number: "04",
      title: "Samagri Management",
      desc: "Planned coordination of sacred wood, herbal offerings, Samidha, and other ritual materials according to the requirements.",
      icon: Package,
    },
    {
      number: "05",
      title: "Sankalpa Details",
      desc: "Structured collection of family Gotra, Nakshatra, Rashi, and personal ritual intentions for the Sankalpa.",
      icon: HeartHandshake,
    },
    {
      number: "06",
      title: "Digital Booking & Updates",
      desc: "A convenient booking experience with organized coordination, ritual progress updates, and completion information.",
      icon: Laptop,
    },
  ];

  return (
    <section className="relative isolate overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-6 sm:px-8 sm:py-10 lg:px-12">
      {/* Subtle decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border border-[#D9B66B]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-28 h-96 w-96 rounded-full border border-[#D9B66B]/20"
      />

      <div className="relative mx-auto max-w-[1280px]">
        {/* Section Header */}
        <div className="mx-auto max-w-[760px] text-center">

          <h2 className="font-serif text-[30px] font-semibold leading-[1.15] text-veda-text sm:text-[38px] lg:text-[44px]">
            A Structured Approach to{" "}
            <span className="text-veda-primary-hover">
              Vedic Yagya
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-[720px] text-[14px] leading-[1.8] text-veda-muted sm:text-[16px]">
            A multi-day Yagya involves more than selecting a ritual. It
            requires careful planning of duration, scheduling, Pandit
            coordination, Samagri, Sankalpa, and completion arrangements.
            Veda Structure brings these elements together in one organized
            experience.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;

            return (
              <article
                key={feat.number}
                className="group relative flex min-h-[220px] flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface p-6 shadow-[0_3px_14px_rgba(43,36,29,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary/70 hover:shadow-[0_14px_32px_rgba(183,121,32,0.10)] sm:p-7"
              >
                {/* Top accent */}
                <div className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-veda-primary to-[#E8C77E] transition-transform duration-300 group-hover:scale-x-100" />

                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#EAD8B8] bg-[#FFF5E4] text-veda-primary-hover transition-all duration-300 group-hover:border-veda-primary/50 group-hover:bg-veda-primary group-hover:text-veda-text">
                    <Icon size={21} strokeWidth={1.7} />
                  </div>

                  <span className="font-serif text-[22px] font-medium text-[#D9C7A5]/70 transition-colors group-hover:text-veda-primary">
                    {feat.number}
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="font-serif text-[19px] font-semibold leading-snug text-veda-text sm:text-[21px]">
                    {feat.title}
                  </h3>

                  <p className="mt-2.5 text-[13px] leading-[1.8] text-veda-muted sm:text-[13.5px]">
                    {feat.desc}
                  </p>
                </div>

                <div className="mt-auto flex justify-end pt-4">
                  <ArrowUpRight
                    size={17}
                    strokeWidth={1.7}
                    className="text-[#C4A36A] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-veda-primary-hover"
                  />
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom supporting statement */}
        <div className="mx-auto mt-10 flex max-w-[760px] items-center justify-center gap-3 text-center">
          <span className="h-px flex-1 bg-[#E7D8BB]" />
          <p className="text-[11px] font-medium tracking-wide text-veda-muted sm:text-[12px]">
            Thoughtful planning. Traditional practices. Organized arrangements.
          </p>
          <span className="h-px flex-1 bg-[#E7D8BB]" />
        </div>
      </div>
    </section>
  );
};

export default YagyaWhyVedaStructure;
