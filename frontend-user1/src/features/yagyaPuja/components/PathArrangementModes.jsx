import { User, Users, Globe, Shield } from "lucide-react";

const PathArrangementModes = () => {
  const modes = [
    {
      title: "Individual",
      subtitle: "Personal Sankalpa",
      desc: "Sacred recitation undertaken for individual contemplation, spiritual study, or focused personal vow.",
      hindiNote: "Personal Sankalpa ke liye.",
      icon: User,
    },
    {
      title: "Family",
      subtitle: "Kula Sankalpa",
      desc: "Family members can be included in the opening prayers with their individual Gotras, Rashis, and names.",
      hindiNote: "Family members can be included where supported.",
      icon: Users,
    },
    {
      title: "Group / Community",
      subtitle: "Samuha Recitation",
      desc: "Where applicable, larger collective or community arrangements may be organized for major festivals.",
      hindiNote: "Where applicable, larger group arrangements may be available.",
      icon: Shield,
    },
    {
      title: "Remote Devotee",
      subtitle: "Remote Coordination",
      desc: "Selected recitation services may be arranged remotely where supported, without requiring travel to Kashi.",
      hindiNote: "Selected recitation services may be arranged remotely where supported.",
      icon: Globe,
    },
  ];

  return (
    <section className="border-b border-veda-border bg-veda-background px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Header */}
        <div className="mx-auto max-w-[760px] text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
            DEVOTIONAL FRAMEWORK
          </p>
          <h2 className="mt-2.5 font-serif text-[28px] font-semibold text-veda-text sm:text-[36px] lg:text-[40px]">
            A Path for Your Sankalpa
          </h2>
          <p className="mx-auto mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Whether for solitary contemplation, household protection, or larger auspicious gatherings, select the devotional scope appropriate for your requirement.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {modes.map((mode) => {
            const Icon = mode.icon;
            return (
              <div
                key={mode.title}
                className="flex flex-col justify-between rounded-[22px] border border-veda-border bg-veda-surface-tint p-6 shadow-[0_4px_16px_rgba(80,50,20,0.03)] transition duration-300 hover:border-veda-primary hover:shadow-[0_8px_24px_rgba(252,163,18,0.12)]"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-veda-surface border border-veda-border text-veda-warning">
                    <Icon size={20} />
                  </div>

                  <h3 className="mt-4 font-serif text-[20px] font-bold text-veda-text">
                    {mode.title}
                  </h3>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-warning">
                    {mode.subtitle}
                  </span>

                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-veda-muted">
                    {mode.desc}
                  </p>
                </div>

                <div className="mt-5 rounded-xl border border-veda-border bg-veda-surface p-2.5 text-[12px] italic text-veda-muted">
                  "{mode.hindiNote}"
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PathArrangementModes;
