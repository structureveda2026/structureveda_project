import { Sparkles, ArrowRight, MessageSquareCheck } from "lucide-react";
import { Link } from "react-router-dom";

const JapaFinalCta = ({ onExploreClick, onRequestCustomClick }) => {
  return (
    <section className="relative overflow-hidden bg-[#18110b] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
      {/* Subtle background glow */}
      <div
        className="pointer-events-none absolute -left-20 -top-20 h-[380px] w-[380px] rounded-full bg-veda-primary/14 blur-[100px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 -bottom-20 h-[380px] w-[380px] rounded-full bg-veda-secondary/10 blur-[100px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[920px] text-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-veda-secondary">
          <Sparkles size={12} className="text-veda-primary" />
          <span>BEGIN YOUR SANKALPA</span>
        </div>

        {/* Heading */}
        <h2 className="mt-5 font-serif text-[32px] font-bold leading-tight text-veda-surface sm:text-[44px] lg:text-[48px]">
          Begin Your Mantra Japa
        </h2>

        {/* Text */}
        <p className="mx-auto mt-4 max-w-[620px] text-[15px] leading-relaxed text-white/80 sm:text-[16.5px]">
          Choose your Mantra, select the available Japa count and arrange your chanting with Veda Structure.
        </p>

        {/* Buttons */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-2.5 rounded-full bg-veda-primary px-8 py-4 text-[14.5px] font-bold text-veda-text shadow-[0_8px_24px_rgba(252,163,18,0.35)] transition duration-300 hover:bg-veda-primary-hover hover:shadow-[0_12px_28px_rgba(252,163,18,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
          >
            <span>Explore Japa</span>
            <ArrowRight size={16} />
          </button>

          <button
            type="button"
            onClick={onRequestCustomClick}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 py-4 text-[14.5px] font-semibold text-veda-surface transition duration-300 hover:border-veda-primary hover:bg-white/15 hover:text-veda-secondary cursor-pointer"
          >
            <MessageSquareCheck size={16} className="text-veda-primary" />
            <span>Request Custom Japa</span>
          </button>
        </div>

        {/* Assurance Note */}
        <p className="mt-7 text-[12px] text-white/70">
          Transparent counts • Dedicated initiated Vedic scholars • Sankalpa by Gotra &amp; Name
        </p>
      </div>
    </section>
  );
};

export default JapaFinalCta;
