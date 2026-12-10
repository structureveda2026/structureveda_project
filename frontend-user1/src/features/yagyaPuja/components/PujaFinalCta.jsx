import { Sparkles, ArrowRight, MessageSquareQuote } from "lucide-react";
import { Link } from "react-router-dom";
import pujaFinalCtaImg from "../../../assets/images/puja/puja-final-cta.webp.png";

const PujaFinalCta = ({ onExploreClick }) => {
  return (
    <section className="relative overflow-hidden bg-[#18110b] px-5 py-10 text-center sm:px-8 sm:py-10 lg:px-10 lg:py-14 xl:px-12">
      {/* Background Image with Deep Warm Scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src={pujaFinalCtaImg}
          alt="Consecrated sacred Agni and Puja offerings"
          className="h-full w-full object-cover object-center opacity-30"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#18110b] via-[#18110b]/80 to-[#18110b]/90" />
      </div>

      {/* Ambient Warm Golden Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[450px] w-[550px] rounded-full bg-veda-primary/15 blur-[140px] z-0" />

      <div className="relative z-10 mx-auto w-full max-w-[1280px]">
        <div className="mx-auto max-w-[840px]">
          {/* H2 */}
          <h2 className="mt-4 font-serif text-[34px] font-semibold leading-tight text-veda-surface sm:text-[44px] lg:text-[50px]">
            Choose Your <span className="text-veda-primary">Puja</span>
          </h2>

          {/* Supporting Text */}
          <p className="mx-auto mt-4 max-w-[620px] font-serif text-[16px] leading-relaxed text-white/80 sm:text-[18px]">
            Select a traditional Puja, configure your requirements and begin
            your sacred ritual arrangement with Veda Structure.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {onExploreClick ? (
              <button
                type="button"
                onClick={onExploreClick}
                className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_22px_rgba(252,163,18,0.38)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_28px_rgba(252,163,18,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <span>Explore Vedic Pujas</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            ) : (
              <Link
                to="/yagya-puja/puja/all"
                className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_22px_rgba(252,163,18,0.38)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_28px_rgba(252,163,18,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <span>Explore Vedic Pujas</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            )}

            <Link
              to="/astrologers"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 py-3.5 text-[13.5px] font-semibold text-veda-surface backdrop-blur-md transition-all duration-300 hover:border-veda-primary hover:bg-white/15 hover:text-veda-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <MessageSquareQuote size={15} className="text-veda-primary" />
              <span>Talk to a Vedic Expert</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PujaFinalCta;
