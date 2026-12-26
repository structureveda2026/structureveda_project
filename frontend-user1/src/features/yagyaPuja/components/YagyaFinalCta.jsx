
import { Flame, ArrowRight, MessageSquareQuote } from "lucide-react";
import { Link } from "react-router-dom";
import havanFireImg from "../../../assets/images/yagya_sacred_fire_card.jpg";
import kalashRitualImg from "../../../assets/images/samagri/samagri-purnahuti-coconut.jpg";

const YagyaFinalCta = ({ onExploreClick, isLandingPage = false }) => {
  const handleScrollToCatalogue = () => {
    if (onExploreClick) {
      onExploreClick();
      return;
    }

    const el = document.getElementById("yagya-catalogue");

    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className={isLandingPage
        ? "bg-veda-surface-tint px-5 py-10 sm:px-8 lg:px-10 xl:px-12"
        : "px-8 py-2 sm:px-6 sm:py-2 lg:px-20 lg:py-5"
      }>
      {/* Inset Hero Container */}
      <div className={`relative mx-auto ${isLandingPage ? "max-w-[1280px]" : "max-w-[1440px]"} overflow-hidden rounded-2xl border border-[#8F713E]/25 bg-[#21170F] shadow-[0_16px_50px_rgba(43,30,14,0.12)] sm:rounded-3xl`}>

        {/* Left Ritual Image */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[42%] overflow-hidden"
        >
          <img
            src={havanFireImg}
            alt=""
            className="h-full w-full object-cover object-[42%_55%] opacity-65 brightness-[0.9]"
            loading="lazy"
          />

          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(25,17,11,0.12) 0%, rgba(25,17,11,0.28) 58%, rgba(25,17,11,0.78) 100%)",
            }}
          />
        </div>

        {/* Right Kalash Image */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[42%] overflow-hidden"
        >
          <img
            src={kalashRitualImg}
            alt=""
            className="h-full w-full object-cover object-[52%_48%] opacity-65 brightness-[0.9]"
            loading="lazy"
          />

          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(270deg, rgba(25,17,11,0.12) 0%, rgba(25,17,11,0.28) 58%, rgba(25,17,11,0.78) 100%)",
            }}
          />
        </div>

        {/* Soft Center Background: Reduced Dark Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(25,17,11,0.08) 0%, rgba(25,17,11,0.38) 28%, rgba(25,17,11,0.58) 50%, rgba(25,17,11,0.38) 72%, rgba(25,17,11,0.08) 100%)",
          }}
        />

        {/* Subtle Warm Center Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9B6527]/10 blur-[100px]"
        />

        {/* Content */}
        <div className="relative z-10 mx-auto flex min-h-[390px] max-w-[760px] flex-col items-center justify-center px-5 py-16 text-center sm:min-h-[420px] sm:px-10 sm:py-20 lg:min-h-[450px] lg:py-24">

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF63]/45 bg-[#21170F]/55 px-4 py-2 backdrop-blur-sm">
            <Flame size={14} className="text-[#E6B85C]" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E4C27E] sm:text-[11px]">
              Begin Your Sankalpa
            </span>
          </div>

          {/* Heading */}
          <h2
            className="mt-6 font-serif text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFF8EB] sm:text-[46px] lg:text-[58px]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            Choose Your Yagya
          </h2>

          {/* Description */}
          <p className="mx-auto mt-5 max-w-[570px] text-[15px] leading-[1.75] text-[#F1E5D2] sm:text-[17px] lg:text-[18px]">
            Select your Yagya, choose an available duration and begin your
            Sankalpa with Veda Structure.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4">

            <button
              type="button"
              onClick={handleScrollToCatalogue}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-semibold text-veda-text shadow-[0_6px_20px_rgba(252,163,18,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-veda-primary-hover hover:shadow-[0_9px_24px_rgba(252,163,18,0.32)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
            >
              <span>Explore Yagya</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>

            <Link
              to="/astrologers"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF63]/55 bg-[#21170F]/45 px-7 py-3.5 text-[14px] font-medium text-[#FFF8EB] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E6B85C] hover:bg-[#3A2919]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
            >
              <MessageSquareQuote
                size={16}
                className="shrink-0 text-[#E6B85C]"
              />
              <span>Talk to a Vedic Expert</span>
            </Link>

          </div>
        </div>
      </div>
    </section>
  );
};

export default YagyaFinalCta;
