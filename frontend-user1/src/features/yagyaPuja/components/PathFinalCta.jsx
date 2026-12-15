import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import ctaKashiEveningImg from "../../../assets/images/path/cta-kashi-evening.webp";
import { Reveal, PATH_EASE, VIEWPORT_ONCE } from "./motion/PathMotion";

const PathFinalCta = ({ onExploreClick }) => {
  const shouldReduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#1D1610] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
      <motion.img
        src={ctaKashiEveningImg}
        alt="Kashi stone ghats at evening dusk with glowing earthen diyas along the steps"
        loading="lazy"
        initial={shouldReduce ? false : { scale: 1.08 }}
        whileInView={{ scale: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: shouldReduce ? 0 : 1.1, ease: PATH_EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#1D140C]/65 via-[#1D140C]/50 to-[#1D140C]/40"
      />

      <div className="relative z-10 mx-auto max-w-[780px] text-center">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#FDC05D]">
            BEGIN YOUR SANKALPA
          </p>

          <h2 className="mt-3 font-serif text-[28px] font-semibold leading-tight text-white lg:text-[40px]">
            Begin Your Path in Kashi
          </h2>

          <p className="mx-auto mt-4 max-w-[600px] text-[16px] leading-relaxed text-white/85">
            Select a sacred scripture, choose your preferred arrangement and let our Vedic scholars in Kashi perform the recitation with traditional Sankalpa.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {onExploreClick ? (
              <button
                type="button"
                onClick={onExploreClick}
                className="group inline-flex items-center gap-2 rounded-full bg-[#FCA312] px-7 py-3.5 text-[15px] font-semibold text-[#2B241D] shadow-sm transition-colors duration-200 hover:bg-[#E9950B] cursor-pointer"
              >
                <span>Explore Path &amp; Recitations</span>
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            ) : (
              <Link
                to="/yagya-puja/path"
                className="group inline-flex items-center gap-2 rounded-full bg-[#FCA312] px-7 py-3.5 text-[15px] font-semibold text-[#2B241D] shadow-sm transition-colors duration-200 hover:bg-[#E9950B]"
              >
                <span>Explore Path &amp; Recitations</span>
                <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            )}

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-white/20"
            >
              <span>Talk to Us</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default PathFinalCta;
