import { Sparkles, ArrowRight, MessageSquareQuote } from "lucide-react";
import { Link } from "react-router-dom";
import kashiGhatBgImg from "../../../../assets/images/path/cta-kashi-evening.webp";

/**
 * SECTION 14: FINAL CTA
 * Immersive Kashi Ganga Ghat banner with original Veda Structure content.
 */
const UmbrellaFinalCta = () => {
  const handleScrollToRituals = () => {
    const el = document.getElementById("ritual-categories");

    if (el) {
      el.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-veda-background px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-14"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="relative isolate flex min-h-[380px] items-center justify-center overflow-hidden rounded-[22px] border border-veda-border/80 bg-[#140c06] shadow-[0_14px_38px_rgba(20,12,6,0.16)] sm:min-h-[360px] lg:min-h-[390px]">
          {/* Full-Bleed Kashi Ganga Ghat Photograph */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-20 bg-cover bg-[position:65%_center] sm:bg-center"
            style={{
              backgroundImage: `url(${kashiGhatBgImg})`,
            }}
          />

          {/* Dark Readability Overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{
              background:
                "linear-gradient(90deg, rgba(20, 12, 6, 0.76) 0%, rgba(20, 12, 6, 0.62) 50%, rgba(20, 12, 6, 0.52) 100%)",
            }}
          />

          {/* Centered Content */}
          <div className="relative z-10 mx-auto flex max-w-[780px] flex-col items-center px-6 py-11 text-center sm:px-10 sm:py-12 lg:py-14">
            {/* Original Heading */}
            <h2
              id="final-cta-heading"
              className="mt-3 font-serif text-[34px] font-semibold leading-[1.12] tracking-[-0.01em] text-white sm:text-[40px] lg:text-[46px]"
            >
              Choose Your{" "}
              <span className="text-veda-secondary">Sacred Ritual</span>
            </h2>

            {/* Original Supporting Description */}
            <p className="mt-4 max-w-[660px] font-sans text-[15px] leading-relaxed text-white/90 sm:text-[16.5px]">
              Explore Puja, Yagya, Japa, Path, Homa, or Special Ceremonies, or
              speak with our Vedic team for guidance on auspicious dates,
              prescribed Shastric procedures, and family Gotra coordination.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3.5 sm:w-auto sm:flex-row sm:gap-4">
              {/* Explore Rituals */}
              <button
                type="button"
                onClick={handleScrollToRituals}
                className="group/btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 font-sans text-[14.5px] font-bold text-veda-text shadow-[0_4px_20px_rgba(252,163,18,0.34)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-veda-primary-hover hover:shadow-[0_6px_26px_rgba(252,163,18,0.46)] active:scale-[0.98] sm:w-auto"
              >
                <span>Explore Rituals</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover/btn:translate-x-1"
                />
              </button>

              {/* Talk to a Vedic Advisor */}
              <Link
                to="/astrologers"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/60 bg-transparent px-7 py-3.5 font-sans text-[14.5px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white/12 sm:w-auto"
              >
                <MessageSquareQuote size={16} className="text-veda-secondary" />
                <span>Talk to a Vedic Advisor</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UmbrellaFinalCta;
