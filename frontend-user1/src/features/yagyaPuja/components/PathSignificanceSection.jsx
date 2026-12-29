import { BookOpen, Ear, Sunrise } from "lucide-react";
import priest from "../../../assets/images/path/about-kashi-priest.webp";

const themes = [
  {
    title: "Devotional remembrance",
    Icon: Lotus,
    description:
      "Each verse offers a moment to remember the divine and reflect on the prayer behind your Sankalp.",
  },
  {
    title: "Spiritual discipline",
    Icon: Sunrise,
    description:
      "Returning to a sacred text at a regular time gives prayer a steady place in daily life.",
  },
  {
    title: "Sacred listening",
    Icon: Ear,
    description:
      "Even when you are not chanting, you can follow the rhythm of each verse and listen for its meaning.",
  },
  {
    title: "Traditional recitation",
    Icon: BookOpen,
    description:
      "Scholars follow the pronunciation, pitch and metre passed down with the text.",
  },
];

function Lotus({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 32"
      className={className}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      fill="none"
    >
      <path d="M20 25Q7 16 20 2Q33 16 20 25ZM14 11Q10 8 5 8Q5 22 20 25Q35 22 35 8Q30 8 26 11M7 17L1 16Q5 29 20 25Q35 29 39 16L33 17M20 25Q17 31 9 29M20 25Q23 31 31 29" />
    </svg>
  );
}

function Ornament({ small = false }) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-2 text-[#c58b35]"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-current" />
      <span className="size-1.5 rotate-45 bg-current" />
      <Lotus className={small ? "w-5" : "w-8"} />
      <span className="size-1.5 rotate-45 bg-current" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-current" />
    </div>
  );
}

function Mandala({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-100 -100 200 200"
      className={
        "pointer-events-none absolute w-72 text-veda-warning opacity-[.09] lg:w-[460px] " +
        className
      }
      fill="none"
      stroke="currentColor"
      strokeWidth=".6"
    >
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i} transform={`rotate(${18 * i})`}>
          <path d="M0 16Q-16 36 0 55Q16 36 0 16ZM0 51Q-17 65 0 97Q17 65 0 51ZM0 58Q-10 72 0 87Q10 72 0 58Z" />
          <circle cy="70" r="3" />
        </g>
      ))}
      {[15, 43, 46, 59, 81, 83].map((r) => (
        <circle key={r} r={r} />
      ))}
    </svg>
  );
}

function Arch() {
  const outline =
    "M100 1 C75 26 1 22 1 111 V383 Q1 399 17 399 H183 Q199 399 199 383 V111 C199 22 125 26 100 1Z";
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 -z-10 size-full drop-shadow-[0_5px_7px_rgba(114,73,16,.09)]"
      viewBox="0 0 200 400"
      preserveAspectRatio="none"
      stroke="#dab370"
    >
      <path d={outline} fill="#fffefa" vectorEffect="non-scaling-stroke" />
      <path
        d={outline}
        transform="translate(7 10) scale(.93 .955)"
        fill="none"
        strokeOpacity=".65"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default function PathSignificanceSection() {
  return (
    <section
      id="path-significance"
      aria-labelledby="path-significance-title"
      className="relative isolate scroll-mt-40 overflow-hidden border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      <Mandala className="-right-36 -top-36 lg:-right-48 lg:-top-48" />
      <Mandala className="-bottom-40 -left-40 lg:-bottom-56 lg:-left-56" />
      <div className="relative mx-auto max-w-[1280px]">
        <header className="text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface-tint px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-veda-warning shadow-sm sm:text-xs">
            <span className="size-1.5 rotate-45 bg-veda-primary" />
            Sacred Tradition &amp; Practice
            <span className="size-1.5 rotate-45 bg-veda-primary" />
          </p>
          <h2
            id="path-significance-title"
            className="mt-3 text-balance font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]"
          >
            Significance of{" "}
            <span className="text-veda-primary">Sacred Recitation</span>
          </h2>
          <p className="mt-2 text-balance text-[15px] leading-relaxed text-veda-muted sm:text-base">
            Four spiritual pillars passed down through classical Sanatana
            discipline.
          </p>
          <div className="mx-auto mt-4 max-w-[260px]">
            <Ornament />
          </div>
        </header>
        <div className="mt-12 grid items-stretch gap-6 xl:grid-cols-[1.48fr_4.24fr] xl:gap-8">
          <figure className="relative mx-auto aspect-[3/4] w-full max-w-[305px] rounded-t-full rounded-b-2xl border border-[#d7ac66] bg-white p-2 shadow-md xl:aspect-auto xl:min-h-[436px] xl:max-w-none">
            <img
              src={priest}
              loading="lazy"
              alt="A priest reading scripture on the ghats of Kashi"
              className="absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] rounded-t-full rounded-b-lg object-cover ring-1 ring-[#d7ac66]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-3 rounded-t-full rounded-b-lg border-4 border-double border-[#ffdfaa]/80"
            />
            <span className="absolute left-1/2 top-0 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#d7ac66] bg-veda-surface-tint text-veda-warning shadow-md">
              <BookOpen size={26} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <figcaption className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/30 bg-black/55 px-3 py-1 text-xs text-white backdrop-blur-sm">
              Authentic Recitations &middot; Kashi Ghats
            </figcaption>
          </figure>
          <ul className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:pt-6">
            {themes.map(({ title, Icon, description }, index) => (
              <li
                key={title}
                className="relative isolate mx-auto flex w-full max-w-[320px] flex-col items-center px-6 pb-7 pt-12 text-center lg:px-5"
              >
                <Arch />
                <span className="grid size-8 place-items-center rounded-full border border-veda-border bg-veda-surface-tint text-xs font-bold text-veda-warning shadow-sm">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mt-6 grid size-[72px] place-items-center rounded-full border border-veda-primary bg-gradient-to-br from-veda-surface-tint to-veda-secondary/40 text-veda-warning ring-1 ring-veda-border ring-offset-4">
                  <Icon
                    className="w-10"
                    size={40}
                    strokeWidth={1.35}
                    aria-hidden="true"
                  />
                </span>
                <h3 className="mt-5 text-balance font-serif text-[21px] font-bold leading-tight text-veda-text">
                  {title}
                </h3>
                <p className="mb-5 mt-3 text-sm leading-relaxed text-veda-muted">
                  {description}
                </p>
                <div className="mt-auto w-28 opacity-70">
                  <Ornament small />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
