import { Sparkles, ArrowRight, ScrollText } from "lucide-react";

const PathFinalCta = ({ onExploreClick, onRequestCustomClick }) => {
  return (
    <section className="relative overflow-hidden bg-[#18110b] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
      {/* Subtle ambient glows */}
      <div
        className="pointer-events-none absolute -left-20 -top-20 h-[380px] w-[380px] rounded-full bg-veda-primary/15 blur-[100px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 -bottom-20 h-[380px] w-[380px] rounded-full bg-veda-secondary/10 blur-[100px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[920px] text-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 rounded-full border border-veda-primary/40 bg-veda-primary/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-veda-secondary">
          <Sparkles size={12} className="text-veda-primary" />
          <span>BEGIN YOUR SANKALPA</span>
        </div>

        {/* Heading */}
        <h2 className="mt-5 font-serif text-[32px] font-bold leading-tight text-veda-surface sm:text-[44px] lg:text-[48px]">
          Choose Your Path
        </h2>

        {/* Text */}
        <p className="mx-auto mt-4 max-w-[620px] text-[15px] leading-relaxed text-white/80 sm:text-[16.5px]">
          Select a sacred text, configure your preferred arrangement and begin your Path with Veda Structure.
        </p>

        {/* Buttons */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-2.5 rounded-full bg-veda-primary px-8 py-4 text-[14.5px] font-bold text-veda-text shadow-[0_10px_25px_rgba(252,163,18,0.3)] transition duration-300 hover:bg-veda-primary-hover hover:shadow-[0_14px_30px_rgba(252,163,18,0.4)] cursor-pointer"
          >
            <span>Explore Path</span>
            <ArrowRight size={16} />
          </button>

          <button
            type="button"
            onClick={onRequestCustomClick}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-4 text-[14.5px] font-semibold text-veda-surface transition duration-300 hover:border-veda-primary hover:bg-white/15 cursor-pointer"
          >
            <ScrollText size={16} className="text-veda-secondary" />
            <span>Request Custom Path</span>
          </button>
        </div>

        {/* Assurance Line */}
        <p className="mt-7 text-[12px] text-white/70">
          Authentic Granth lineage • Initiated Vedic scholars • Sankalpa by Gotra & Name
        </p>
      </div>
    </section>
  );
};

export default PathFinalCta;
