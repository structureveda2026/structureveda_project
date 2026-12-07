import { BookOpen, CircleCheck, Flame, ScrollText, Sun } from "lucide-react";

const STEP_ICONS = [ScrollText, Flame, BookOpen, Sun, CircleCheck];

const getGridClass = (count) => {
  if (count === 1) return "max-w-[460px] mx-auto grid-cols-1";
  if (count === 2) return "max-w-[880px] mx-auto grid-cols-1 sm:grid-cols-2";
  if (count === 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
};

const PujaProcedure = ({ steps = [] }) => {
  const normalized = (Array.isArray(steps) ? steps : [])
    .map((s, idx) => {
      const num = String(idx + 1).padStart(2, "0");
      if (typeof s === "string") {
        const t = s.trim();
        return t ? { step: num, title: t, description: "" } : null;
      }
      if (s && typeof s === "object") {
        const title = String(s.title || s.name || "").trim();
        const description = String(s.description || "").trim();
        if (!title && !description) return null;
        return {
          step: String(s.step || num),
          title,
          description,
        };
      }
      return null;
    })
    .filter(Boolean);

  if (normalized.length === 0) return null;

  const totalLabel = String(normalized.length).padStart(2, "0");

  return (
    <section
      id="puja-process"
      className="border-b border-veda-border bg-veda-surface px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mx-auto mb-10 max-w-[680px] text-center sm:mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-veda-warning">
            SACRED RITUAL SEQUENCE
          </p>
          <h2 className="mt-2 font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-[38px]">
            How the Puja is Performed
          </h2>
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="h-[2px] w-12 rounded-full bg-veda-primary" />
            <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
          </div>
        </div>

        <div className={`grid gap-5 ${getGridClass(normalized.length)}`}>
          {normalized.map((step, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            const stepNum = String(step.step || idx + 1).padStart(2, "0");

            return (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-[22px] border border-veda-border bg-veda-surface-tint p-6 shadow-[0_8px_22px_rgba(80,60,30,0.05)] transition hover:-translate-y-0.5 hover:border-veda-primary"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-[26px] font-bold text-veda-warning">
                      {stepNum}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-veda-border bg-veda-surface text-veda-primary">
                      <Icon size={18} strokeWidth={1.8} />
                    </div>
                  </div>

                  {step.title && (
                    <h3 className="mt-4 font-serif text-[19px] font-semibold leading-snug text-veda-text">
                      {step.title}
                    </h3>
                  )}

                  {step.description && (
                    <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
                      {step.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 border-t border-veda-border pt-3 text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Step {stepNum} of {totalLabel}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PujaProcedure;
