import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import comparePathImg from "../../../assets/images/path/compare-path.webp";
import compareJapaImg from "../../../assets/images/path/compare-japa.webp";
import comparePujaImg from "../../../assets/images/path/compare-puja.webp";
import compareYagyaImg from "../../../assets/images/path/compare-yagya.webp";
import { Reveal, PathImage } from "./motion/PathMotion";

const RITUAL_COLUMNS = [
  {
    name: "Path",
    focus: "Scripture & Stotra Recitation",
    method:
      "Continuous reading or chanting of traditional texts (e.g., Sundarkand, Gita, Rudri).",
    duration: "1.5 hours to 9 days",
    link: "/yagya-puja/path/all-services",
    linkLabel: "Explore Path",
    image: comparePathImg,
    alt: "Open scripture pothi on a wooden stand",
  },
  {
    name: "Japa",
    focus: "Mantra Repetition",
    method:
      "Counted repetition of a specific Vedic or Beej Mantra using a Japa Mala.",
    duration: "11,000 to 1,25,000+ chants",
    link: "/yagya-puja/japa",
    linkLabel: "Explore Japa",
    image: compareJapaImg,
    alt: "Traditional rudraksha Japa Mala beads",
  },
  {
    name: "Puja",
    focus: "Deity Worship & Archana",
    method:
      "Shodashopachara or Panchopachara worship with offerings, lamps, and prayers.",
    duration: "1 to 3 hours",
    link: "/yagya-puja/puja",
    linkLabel: "Explore Puja",
    image: comparePujaImg,
    alt: "Brass puja thali with diya, flowers, and kalash",
  },
  {
    name: "Yagya",
    focus: "Vedic Fire Offering",
    method:
      "Havan and Ahuti offerings into consecrated Agni with Vedic mantras.",
    duration: "Half day to multi-day",
    link: "/yagya-puja/yagya",
    linkLabel: "Explore Yagya",
    image: compareYagyaImg,
    alt: "Traditional havan kund with fire offerings",
  },
];

const PathComparisonSection = () => {
  return (
    <section className="border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div className="mx-auto max-w-[860px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-veda-warning">
              UNDERSTAND THE DIFFERENCE
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
              <span className="text-veda-primary">Path</span> vs Japa vs Puja vs{" "}
              Yagya
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-veda-muted">
              Different Hindu rituals follow different forms of worship and
              recitation.
            </p>
            <div
              aria-hidden="true"
              className="mx-auto mt-5 h-px w-28 bg-veda-border"
            >
              <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-veda-primary" />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RITUAL_COLUMNS.map((col, idx) => {
              const isHighlighted = idx === 0;
              return (
                <Link
                  to={col.link}
                  key={col.name}
                  className={`group flex h-full focus-visible:ring-2 focus-visible:ring-veda-focus flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                    isHighlighted
                      ? "border-veda-primary shadow-sm ring-1 ring-veda-primary/30"
                      : "border-veda-border hover:border-veda-secondary hover:shadow-sm"
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-veda-surface-tint">
                    <PathImage
                      src={col.image}
                      alt={col.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                    />
                    {isHighlighted && (
                      <span className="absolute left-3 top-3 rounded-full bg-veda-primary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-veda-text">
                        Current
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5 text-center">
                    <h3 className="font-serif text-[23px] font-semibold text-veda-text">
                      {col.name}
                    </h3>
                    <p className="mt-0.5 text-[12px] font-semibold uppercase tracking-wide text-veda-warning">
                      {col.focus}
                    </p>
                    <p className="mt-3 flex-1 text-[14px] leading-relaxed text-veda-muted">
                      {col.method}
                    </p>
                    <div className="mt-4 border-t border-veda-border/60 pt-3">
                      <span className="inline-block rounded-full bg-veda-surface-tint px-3 py-1 text-[12px] font-semibold text-veda-text">
                        {col.duration}
                      </span>
                    </div>
                    <span
                      className={`mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-veda-primary px-3 py-3 text-sm font-semibold text-veda-text transition-colors group-hover:bg-veda-secondary ${isHighlighted ? "bg-veda-primary" : "bg-veda-surface-tint"}`}
                    >
                      <span>{col.linkLabel}</span>
                      <ArrowRight
                        size={14}
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            {
              name: "Homa / Havan",
              description:
                "A fire-offering ritual in which offerings are made into the sacred fire along with prescribed mantras.",
              link: "/yagya-puja/homa",
            },
            {
              name: "Special Puja",
              description:
                "Occasion-based Vedic ceremonies including Shodasha Samskars, Birthday Puja, Pinda Daan, and Tirth Shradh.",
              link: "/yagya-puja/special-puja",
            },
          ].map(({ name, description, link }) => (
            <Link
              key={name}
              to={link}
              className="rounded-2xl border border-veda-border bg-veda-surface-tint p-5 hover:border-veda-primary focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span className="inline-flex items-center gap-2 font-serif text-xl font-semibold">
                Explore {name}
                <ArrowRight size={16} aria-hidden="true" />
              </span>
              <p className="mt-1 text-sm leading-relaxed text-veda-muted">
                {description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PathComparisonSection;
