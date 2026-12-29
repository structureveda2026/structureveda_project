import {
  ArrowRight,
  MapPin,
  BookOpen,
  CalendarClock,
  ScrollText,
  Users,
  Landmark,
  MessagesSquare,
} from "lucide-react";
import whyKashiImg from "../../../assets/images/path/why-kashi-ghat.webp";
const REASONS = [
  {
    Icon: BookOpen,
    label: "Scripture",
    title: "Authentic Scripture Selection",
    desc: "Traditional Granth editions, verified chapter divisions, and classical Samput arrangements.",
  },
  {
    Icon: CalendarClock,
    label: "Scheduling",
    title: "Structured Scheduling",
    desc: "Clear single-session or multi-day chapter plans tailored to the length of the chosen text.",
  },
  {
    Icon: ScrollText,
    label: "Scholars",
    title: "Trained Vedic Scholars",
    desc: "Pandits experienced in Sanskrit pronunciation, Swara, and traditional recitation discipline.",
  },
  {
    Icon: Users,
    label: "Sankalpa",
    title: "Personal & Family Sankalpa",
    desc: "Formal inclusion of your name, Gotra, and family members in the opening Sankalpa.",
  },
  {
    Icon: Landmark,
    label: "Kashi",
    title: "Performed in Kashi",
    desc: "Coordinated in Varanasi with options to attend in person or participate remotely.",
  },
  {
    Icon: MessagesSquare,
    label: "Coordination",
    title: "Clear Coordination",
    desc: "Transparent Dakshina, inclusions, and completion updates from booking to Aarti.",
  },
];

function ApproachLabel() {
  return (
    <div className="mx-auto w-fit text-[#bd873b]">
      <svg
        aria-hidden="true"
        className="mx-auto -mb-px w-10"
        viewBox="0 0 42 26"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="#f8e5bd"
      >
        <path d="M21 25Q5 25 1 13L10 14M21 25Q37 25 41 13L32 14M21 25Q7 24 9 5Q21 10 21 25Q21 10 33 5Q35 24 21 25Z" />
        <path d="M21 25Q9 16 21 1Q33 16 21 25Z" fill="#fff8e5" />
      </svg>
      <div className="flex items-center gap-2">
        {[false, true].map((right) => (
          <svg
            key={String(right)}
            aria-hidden="true"
            viewBox="0 0 90 24"
            className={
              right ? "order-last w-10 rotate-180 sm:w-20" : "w-10 sm:w-20"
            }
            fill="none"
            stroke="currentColor"
          >
            <path d="M0 12H55M66 12a3 3 0 1 1-3-3c6 0 8 11 15 5s1-11-1-7c-1 4 9 5 13 5M77 14q11-1 8 5t-4-1" />
          </svg>
        ))}
        <p className="rounded-full border border-current bg-gradient-to-b from-veda-surface-tint to-[#f8e5bd] px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#8e591e]">
          <span aria-hidden="true">?</span> Our Approach{" "}
          <span aria-hidden="true">?</span>
        </p>
      </div>
    </div>
  );
}

export default function PathWhyVedaStructure({
  onProcessClick,
  compact = false,
}) {
  if (compact)
    return (
      <section className="border-b border-veda-border bg-white px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-[1280px]">
          <header className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-veda-secondary">
              Our approach
            </p>
            <h2 className="mt-3 font-serif text-[30px] font-semibold leading-tight sm:text-[40px]">
              Why Choose{" "}
              <span className="text-veda-primary">Veda Structure</span>
            </h2>
            <p className="mt-3 text-veda-muted">
              From choosing a scripture to the closing Aarti, here is how we
              arrange your Path.
            </p>
          </header>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {REASONS.map(({ Icon, title, desc }, i) => (
              <article
                key={title}
                className="rounded-2xl border border-veda-border bg-veda-surface-tint p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-xl border border-veda-border bg-white p-3 text-veda-secondary">
                    <Icon size={22} />
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-serif text-2xl text-veda-secondary/50"
                  >
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-veda-muted">
                  {desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );

  return (
    <section
      aria-labelledby="path-approach"
      className="relative border-b border-veda-border bg-veda-surface-tint px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      <div className="relative mx-auto max-w-[1280px]">
        <header className="mx-auto mb-8 max-w-[880px] text-center lg:mb-10">
          <ApproachLabel />
          <h2
            id="path-approach"
            className="mt-3 text-balance font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]"
          >
            Why Participate Through{" "}
            <span className="text-veda-primary">Veda Structure</span>
          </h2>
          <p className="mt-3 text-balance text-[15px] leading-relaxed text-veda-muted sm:text-base">
            Uniting classical Sanatana Gurukul discipline with transparent,
            structured coordination for devotees worldwide.
          </p>
        </header>
        <div className="grid gap-6 lg:grid-cols-[2fr_3fr] xl:gap-8">
          <figure className="relative flex min-h-[320px] flex-col justify-between gap-24 p-5 drop-shadow-md sm:min-h-[360px] sm:p-6">
            <svg
              aria-hidden="true"
              className="absolute inset-0 size-full"
              viewBox="0 0 500 360"
              preserveAspectRatio="none"
              fill="#fffaf0"
              stroke="#d5ab62"
              strokeWidth="2"
            >
              <path
                vectorEffect="non-scaling-stroke"
                d="M16 1H484Q484 16 499 16V344Q484 344 484 359H16Q16 344 1 344V16Q16 16 16 1Z"
              />
            </svg>
            <div
              className="absolute inset-2 overflow-hidden border border-[#d5ab62]"
              style={{
                mask: "radial-gradient(circle at 0 0, transparent 11px, black 12px) top left, radial-gradient(circle at 100% 0, transparent 11px, black 12px) top right, radial-gradient(circle at 0 100%, transparent 11px, black 12px) bottom left, radial-gradient(circle at 100% 100%, transparent 11px, black 12px) bottom right",
                maskSize: "51% 51%",
                maskRepeat: "no-repeat",
              }}
            >
              <img
                src={whyKashiImg}
                alt="Historic Kashi stone ghats along the Ganga at golden hour"
                loading="lazy"
                className="absolute inset-0 size-full object-cover"
              />
            </div>
            <span className="relative inline-flex w-fit items-center gap-1.5 rounded-full border border-white bg-white/85 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#905619] shadow-sm backdrop-blur">
              <MapPin size={15} aria-hidden="true" />
              Sacred Kashi Tradition
            </span>
            {onProcessClick && (
              <figcaption className="relative">
                <button
                  type="button"
                  onClick={onProcessClick}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/95 px-5 py-3 text-sm font-semibold text-veda-text shadow-sm transition hover:bg-veda-secondary focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  Learn About Our Process{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </figcaption>
            )}
          </figure>
          <ul className="grid auto-rows-fr gap-4 sm:grid-cols-2">
            {REASONS.map(({ title, desc, Icon, label }, i) => (
              <li
                key={title}
                className="relative flex items-start gap-3 overflow-hidden rounded-2xl border border-veda-border bg-white px-4 pb-4 pt-8 shadow-[0_5px_14px_rgba(101,69,17,.10)] transition-colors hover:border-veda-primary/60"
              >
                <span className="absolute right-0 top-0 rounded-bl-xl bg-veda-surface-tint px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#91591c]">
                  {String(i + 1).padStart(2, "0")} ? {label}
                </span>
                <span className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-veda-secondary bg-veda-surface-tint text-veda-warning shadow-[0_4px_10px_rgba(200,133,34,.22)] xl:size-14">
                  <Icon size={28} strokeWidth={1.45} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-serif text-[19px] font-bold leading-tight text-veda-text">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-veda-muted">
                    {desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
