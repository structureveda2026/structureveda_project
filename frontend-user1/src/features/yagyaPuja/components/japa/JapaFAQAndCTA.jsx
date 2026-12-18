import content from "../../data/japaLanding.json";
import JapaSection from "./JapaSection";
import { Link } from "react-router-dom";
import { ChevronDown, ArrowRight } from "lucide-react";
import banner from "../../../../assets/images/japa-planner-banner.jpg";

export default function JapaFAQAndCTA() {
  return (
    <>
      <JapaSection tint title="Frequently Asked" accent="Questions">
        <div className="grid items-start gap-4 md:grid-cols-2">
          {content.faq.map(({ title, description }) => (
            <details
              key={title}
              className="group rounded-xl border border-veda-border bg-veda-surface open:border-veda-primary"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-serif text-lg font-bold">
                {title}
                <ChevronDown
                  size={18}
                  className="shrink-0 text-veda-primary transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-veda-muted">
                {description}
              </p>
            </details>
          ))}
        </div>
      </JapaSection>
      <JapaSection>
        <div className="relative isolate overflow-hidden rounded-3xl bg-veda-text px-6 py-12 text-center text-white sm:py-16">
          <img
            src={banner}
            alt=""
            loading="lazy"
            className="absolute inset-0 -z-10 size-full object-cover opacity-30"
          />
          <h2 className="font-serif text-4xl font-semibold sm:text-[44px]">
            Begin Your <span className="text-veda-primary">Japa Sankalp</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed">
            {content.closing}
          </p>
          <Link
            to="/yagya-puja/japa/all"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-sm font-bold text-veda-text shadow-[0_4px_22px_rgba(252,163,18,0.38)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_28px_rgba(252,163,18,0.5)]"
          >
            Explore Japa Ceremonies <ArrowRight size={16} />
          </Link>
          <p className="mt-5 text-xs text-veda-surface-tint">
            Veda Structure · Ancient Wisdom. Modern Guidance.
          </p>
        </div>
      </JapaSection>
    </>
  );
}
