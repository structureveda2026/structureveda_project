import { Sparkles, ArrowRight, MapPin, Calendar, Camera } from "lucide-react";
import { Link } from "react-router-dom";
import heroBgImg from "../../../../assets/images/puja/puja-kashi.webp.png";

/**
 * SECTION 2: HERO
 * Compact full-bleed Kashi ritual backdrop
 * with localized editorial left readability overlay.
 */
const UmbrellaHero = () => {
  const handleScrollToCategories = () => {
    const el = document.getElementById("ritual-categories");

    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative flex min-h-[520px] items-center overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-9 sm:min-h-[540px] sm:px-8 sm:py-11 lg:min-h-[560px] lg:px-10 lg:py-12 xl:px-12">
      {/* Layer 1: Full-Bleed Kashi Ritual Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-[position:center_45%] sm:bg-[position:right_15%_center] lg:bg-[position:right_10%_center]"
        style={{ backgroundImage: `url(${heroBgImg})` }}
      />

      {/* Layer 2: Directional Readability Gradient (Desktop Multi-Stop + Mobile Vertical Scrim) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, rgba(255, 248, 235, 0.96) 0%, rgba(255, 248, 235, 0.88) 38%, rgba(255, 248, 235, 0.34) 60%, rgba(255, 248, 235, 0) 80%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(255, 248, 235, 0.96) 0%, rgba(255, 248, 235, 0.9) 55%, rgba(255, 248, 235, 0.5) 100%)",
        }}
      />

      {/* Layer 3: Subtle Golden Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-veda-primary/10 blur-[130px]"
      />

      {/* Main Editorial Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px]">
        <div className="max-w-[620px] lg:max-w-[650px]">
          {/* Main Heading */}
          <h1 className="mt-3.5 max-w-[580px] font-serif text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] text-veda-text sm:text-[44px] lg:text-[50px] xl:text-[54px]">
            Authentic Vedic Puja &amp; Yagya,{" "}
            <span className="text-veda-primary-hover">
              Performed with Purpose
            </span>
          </h1>

          {/* Subheading */}
          <p className="mt-4 max-w-[560px] font-sans text-[15.5px] font-normal leading-relaxed text-veda-text/85 sm:text-[17px]">
            Experience traditional Vedic rituals performed by experienced Vedic
            Acharyas in the sacred land of Kashi, with online booking,
            personalized sankalp and transparent service.
          </p>

          {/* Primary and Secondary CTAs */}
          <div className="mt-6 flex flex-wrap items-center gap-3.5 sm:gap-4">
            <Link
              to="/yagya-puja/puja"
              className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.32)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_24px_rgba(252,163,18,0.42)] active:scale-[0.98]"
            >
              <span>Book Your Puja</span>

              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <button
              type="button"
              onClick={handleScrollToCategories}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-veda-border bg-veda-surface/95 px-6 py-3.5 text-[13.5px] font-semibold text-veda-text shadow-2xs transition-all duration-300 hover:border-veda-primary hover:bg-veda-surface hover:text-[#8A4B08]"
            >
              <span>Explore Puja &amp; Yagya</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UmbrellaHero;
