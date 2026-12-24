import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import pujaRudrabhishekImg from "../../../../assets/images/puja-rudrabhishek.jpg";
import pujaMrityunjayaImg from "../../../../assets/images/puja-mrityunjaya.jpg";
import cMantraImg from "../../../../assets/images/c-mantra.jpg";
import pathHeroImg from "../../../../assets/images/path/hero-path.webp";
import homaCeremonyImg from "../../../../assets/images/homa/homa-hero-kashi-ceremony.jpg";
import specialPujaHeroImg from "../../../../assets/images/special-puja-hero.jpg";

/**
 * SECTION 4: CHOOSE THE RITUAL THAT MATCHES YOUR PURPOSE
 * Six individual fully clickable stream cards in a balanced 3-column, 2-row grid.
 */
const RITUAL_STREAMS = [
  {
    id: "puja",
    eyebrow: "PUJA",
    badge: "Individual & Family",
    title: "Daily & Special Puja",
    description:
      "Authentic deity worship conducted with Shukla Yajurveda vidhi, personalized Gotra Sankalp, and pure samagri.",
    ctaLabel: "Explore Puja",
    to: "/yagya-puja/puja",
    image: pujaRudrabhishekImg,
    alt: "Daily and special Vedic Pujas",
  },
  {
    id: "yagya",
    eyebrow: "YAGYA",
    badge: "Vedic Anushthan",
    title: "Multi-day Vedic Yagya",
    description:
      "Consecrated sacred fire ceremonies officiated by qualified Vedic Acharyas for collective peace and cosmic alignment.",
    ctaLabel: "Explore Yagya",
    to: "/yagya-puja/yagya",
    image: pujaMrityunjayaImg,
    alt: "Multi-day ceremonial Vedic Yagya",
  },
  {
    id: "japa",
    eyebrow: "JAPA",
    badge: "Mantra Anushthan",
    title: "Sacred Mantra Japa",
    description:
      "Disciplined mantra chanting commitments with fixed recitation counts conducted by qualified scholars in Kashi or remotely.",
    ctaLabel: "Explore Japa",
    to: "/yagya-puja/japa",
    image: cMantraImg,
    alt: "Disciplined mantra japa chanting",
  },
  {
    id: "path",
    eyebrow: "PATH",
    badge: "Scriptural Recitation",
    title: "Shastric Path & Parayan",
    description:
      "Complete sacred scripture and stotra recitations including Sundarkand, Durga Saptashati, and Rudri Path by Acharya teams.",
    ctaLabel: "Explore Path",
    to: "/yagya-puja/path",
    image: pathHeroImg,
    alt: "Sacred scriptural recitation and Path",
  },
  {
    id: "homa",
    eyebrow: "HOMA / HAVAN",
    badge: "Fire Offerings",
    title: "Fire Rituals & Offerings",
    description:
      "Purifying sacred fire ahutis with pure cow ghee and traditional herbs to cleanse domestic spaces and planetary energies.",
    ctaLabel: "Explore Homa",
    to: "/yagya-puja/homa",
    image: homaCeremonyImg,
    alt: "Purifying fire offerings and samagri",
  },
  {
    id: "special-puja",
    eyebrow: "SPECIAL PUJA",
    badge: "Samskars & Kshetra",
    title: "Samskars & Sacred Milestones",
    description:
      "Prescribed Shodasha Samskars, Birthday Pujas, Pinda Daan, and Tirth Shradh ceremonies rooted in ancestral tradition.",
    ctaLabel: "Explore Special Puja",
    to: "/yagya-puja/special-puja",
    image: specialPujaHeroImg,
    alt: "Special Vedic ceremonies and Shodasha Samskars",
  },
];

const UmbrellaRitualCategories = () => {
  return (
    <section
      id="ritual-categories"
      className="relative border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20 xl:px-12"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Section Header */}
        <div className="text-center">
          <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[34px] lg:text-[40px]">
            Choose the Ritual That{" "}
            <span className="text-veda-primary">Matches Your Purpose</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[680px] font-sans text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
            Explore our foundational Vedic offerings, structured to guide you
            from personal devotion and planetary harmony to grand multi-day
            ceremonies.
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-6 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/40 sm:w-14" />
            <span className="text-[12px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/40 sm:w-14" />
          </div>
        </div>

        {/* 6 Primary Discovery Cards Grid (3x2 on desktop, 2x3 on tablet, 1 col mobile) */}

        {/* 6 Primary Discovery Cards Grid */}
        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {RITUAL_STREAMS.map((stream, index) => (
            <Link
              key={stream.id}
              to={stream.to}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-veda-border bg-veda-background transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary/70 hover:shadow-[0_16px_35px_rgba(43,36,29,0.10)]"
            >
              {/* Image */}
              <div className="relative aspect-[16/10] overflow-hidden bg-veda-surface-tint">
                <img
                  src={stream.image}
                  alt={stream.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Image overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#21150B]/75 via-[#21150B]/10 to-transparent" />

                {/* Category badge */}
                <span className="absolute left-5 top-5 rounded-full border border-white/40 bg-[#21150B]/65 px-3.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md">
                  {stream.badge}
                </span>

                {/* Image index */}
                <span className="absolute bottom-4 right-5 font-serif text-3xl font-semibold text-white/80">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col px-6 pb-6 pt-6 sm:px-7">
                <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-veda-primary-hover">
                  {stream.eyebrow}
                </span>

                <h3 className="mt-2 font-serif text-[23px] font-semibold leading-tight text-veda-text transition-colors duration-300 group-hover:text-veda-primary-hover">
                  {stream.title}
                </h3>

                <p className="mt-3 flex-1 font-sans text-[14px] leading-[1.75] text-veda-muted">
                  {stream.description}
                </p>

                {/* CTA */}
                <div className="mt-6 flex items-center justify-between border-t border-veda-border/70 pt-4">
                  <span className="font-sans text-[13px] font-bold text-veda-text transition-colors group-hover:text-veda-primary-hover">
                    {stream.ctaLabel}
                  </span>

                  <span className="flex size-9 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-primary-hover transition-all duration-300 group-hover:border-veda-primary group-hover:bg-veda-primary group-hover:text-white">
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UmbrellaRitualCategories;
