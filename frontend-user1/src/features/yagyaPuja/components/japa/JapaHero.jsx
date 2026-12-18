import { ArrowRight, BookOpen, MapPin, Users, Globe } from "lucide-react";
import content from "../../data/japaLanding.json";
import hero from "../../../../assets/images/japa-hero-bg.jpg";
import JapaAboutSection from "./JapaAboutSection";

const icons = [MapPin, Users, Globe];

export default function JapaHero() {
  return (
    <>
      <section className="border-b border-veda-border bg-gradient-to-br from-veda-surface-tint via-veda-surface-tint/60 to-veda-background px-5 py-8 sm:px-8 lg:px-10 lg:py-10 xl:px-12">
        <div className="mx-auto grid max-w-[1280px] items-center gap-8 md:grid-cols-[1.4fr_1fr] lg:gap-14">
          <div>
            <h1 className="text-balance font-serif text-4xl font-semibold leading-[1.08] text-veda-text sm:text-5xl lg:text-[58px]">
              Traditional Vedic Japa{" "}
              <span className="text-veda-primary">
                &amp; Mantra Chanting in Kashi
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed">
              {content.hero[0]}
            </p>
            <p className="mt-4 max-w-xl border-l-2 border-veda-secondary pl-4 text-sm leading-6 text-veda-muted">
              {content.hero[1]}
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm font-bold">
              <a
                href="#japa-categories-showcase"
                className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-6 py-3 text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.3)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_24px_rgba(252,163,18,0.42)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                Explore Japa Services{" "}
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
              <a
                href="#japa-significance"
                className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-3 text-veda-text shadow-2xs transition-all duration-300 hover:border-veda-primary hover:bg-veda-surface-tint hover:text-veda-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <BookOpen size={16} className="text-veda-primary" /> How Japa
                Works
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-veda-text">
              {content.highlights.map((label, i) => {
                const Icon = icons[i];
                return (
                  <li key={label} className="flex items-center gap-1.5">
                    <Icon size={15} className="text-veda-primary" />
                    {label}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-[440px] rounded-t-[50%] rounded-b-2xl border border-veda-secondary bg-veda-surface/70 p-1.5 shadow-lg">
            <img
              src={hero}
              alt=""
              fetchPriority="high"
              className="h-52 w-full rounded-t-[50%] rounded-b-xl object-cover object-[70%_center] md:h-[380px] lg:h-[414px]"
            />
          </div>
        </div>
      </section>
      <JapaAboutSection />
    </>
  );
}
