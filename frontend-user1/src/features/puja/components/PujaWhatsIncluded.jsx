import {
  CircleCheck,
  Flame,
  Gift,
  ScrollText,
  UserCheck,
  Video,
} from "lucide-react";

const pickIncludedIcon = (text = "") => {
  const t = text.toLowerCase();
  if (t.includes("video") || t.includes("live") || t.includes("photo") || t.includes("stream")) {
    return Video;
  }
  if (t.includes("prasad") || t.includes("box") || t.includes("dispatch") || t.includes("deliver")) {
    return Gift;
  }
  if (t.includes("sankalp") || t.includes("gotra") || t.includes("chant")) {
    return ScrollText;
  }
  if (t.includes("priest") || t.includes("acharya") || t.includes("brahmin")) {
    return UserCheck;
  }
  if (t.includes("samagri") || t.includes("vidhi") || t.includes("ritual")) {
    return Flame;
  }
  return CircleCheck;
};

const getGridClass = (count) => {
  if (count === 1) return "max-w-[520px] mx-auto grid-cols-1";
  if (count === 2) return "max-w-[900px] mx-auto grid-cols-1 md:grid-cols-2";
  if (count === 3) return "max-w-[1160px] mx-auto grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
  return "max-w-[1300px] mx-auto grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
};

const PujaWhatsIncluded = ({ items = [] }) => {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <section
      id="whats-included"
      className="border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mx-auto mb-10 max-w-[680px] text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-veda-warning">
            RITUAL DELIVERABLES
          </p>
          <h2 className="mt-2 font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-[38px]">
            What&apos;s Included
          </h2>
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="h-[2px] w-12 rounded-full bg-veda-primary" />
            <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
          </div>
        </div>

        <div className={`grid gap-4 ${getGridClass(items.length)}`}>
          {items.map((item, idx) => {
            const Icon = pickIncludedIcon(item);
            return (
              <div
                key={idx}
                className="flex h-full items-start gap-3.5 rounded-2xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-[0_6px_18px_rgba(80,60,30,0.04)] transition hover:border-veda-primary"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-veda-border bg-veda-surface-tint text-veda-primary">
                  <Icon size={18} strokeWidth={1.8} />
                </div>
                <p className="pt-0.5 text-[14.5px] font-medium leading-relaxed text-veda-text">
                  {item}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PujaWhatsIncluded;
