import { Users, BookOpen, Clock, Calendar, ShieldCheck, ArrowRight, Settings } from "lucide-react";

const JapaPanditTeamSection = () => {
  const parameters = [
    {
      title: "Daily Capacity per Pandit",
      key: "japaCapacityPerPanditPerDay",
      desc: "Measured chanting speed ensuring unhurried, clear Sanskrit intonation.",
      icon: Clock,
    },
    {
      title: "Priest Squad Bounds",
      key: "minimumPandits / maximumPandits",
      desc: "Minimum and maximum scholars permissible for ritual sanctity.",
      icon: Users,
    },
    {
      title: "Required Shastric Skill",
      key: "requiredSkill / Veda Shakha",
      desc: "Authentic Shakha lineage trained specifically for the chosen mantra.",
      icon: BookOpen,
    },
    {
      title: "Allowed Completion Window",
      key: "allowedCompletionWindow",
      desc: "Allowable calendar days balancing daily hours with fatigue limits.",
      icon: Calendar,
    },
  ];

  return (
    <section className="border-b border-veda-border bg-veda-background px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Header */}
        <div className="mx-auto max-w-[820px] text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
            SCHOLAR COORDINATION
          </p>
          <h2 className="mt-2.5 font-serif text-[28px] font-semibold text-veda-text sm:text-[36px] lg:text-[40px]">
            The Required Chanting Team Is Calculated for Your Japa
          </h2>
          <p className="mx-auto mt-3 max-w-[680px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            The required number of Pandits depends on the selected Mantra, Japa count, prescribed chanting requirements and available daily capacity.
          </p>
        </div>

        {/* Visual Pipeline Flow */}
        <div className="mx-auto mt-10 max-w-[1000px] rounded-2xl border border-veda-border bg-veda-surface-tint p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-center text-[12px] font-bold text-veda-text">
            <span className="rounded-lg bg-veda-surface px-3 py-1.5 shadow-xs">Selected Mantra</span>
            <ArrowRight size={14} className="text-veda-primary-hover" />
            <span className="rounded-lg bg-veda-surface px-3 py-1.5 shadow-xs">Japa Count</span>
            <ArrowRight size={14} className="text-veda-primary-hover" />
            <span className="rounded-lg bg-veda-surface px-3 py-1.5 shadow-xs">Daily Capacity</span>
            <ArrowRight size={14} className="text-veda-primary-hover" />
            <span className="rounded-lg bg-veda-primary px-3 py-1.5 text-veda-text shadow-xs">Pandit Requirement</span>
            <ArrowRight size={14} className="text-veda-primary-hover" />
            <span className="rounded-lg bg-veda-surface px-3 py-1.5 shadow-xs">Schedule</span>
            <ArrowRight size={14} className="text-veda-primary-hover" />
            <span className="rounded-lg bg-veda-surface px-3 py-1.5 shadow-xs">Availability</span>
          </div>
        </div>

        {/* 4 Architectural Configuration Parameters */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {parameters.map((param) => {
            const Icon = param.icon;
            return (
              <div
                key={param.title}
                className="flex flex-col justify-between rounded-[20px] border border-veda-border bg-veda-surface-tint/60 p-5 shadow-[0_4px_16px_rgba(43,36,29,0.03)]"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-veda-surface text-veda-primary-hover border border-veda-border/60">
                    <Icon size={18} />
                  </div>
                  <h3 className="mt-3.5 font-serif text-[17px] font-bold text-veda-text">
                    {param.title}
                  </h3>
                  <code className="mt-1 block text-[11px] font-medium text-veda-warning">
                    {param.key}
                  </code>
                  <p className="mt-2 text-[13px] leading-relaxed text-veda-muted">
                    {param.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Shastric Integrity Note */}
        <div className="mx-auto mt-10 max-w-[820px] rounded-2xl border border-veda-border bg-veda-surface-tint p-4 text-center text-[13px] text-veda-muted">
          <p>
            <strong className="text-veda-text">Preserving Recitation Sanctity:</strong> Vedic chanting is never accelerated to cut days. If 1,25,000 recitations are undertaken over 11 days, the squad size is proportionally scaled up with certified Vedic scholars rather than compromising pronunciation precision.
          </p>
        </div>
      </div>
    </section>
  );
};

export default JapaPanditTeamSection;
