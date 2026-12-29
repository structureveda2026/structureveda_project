import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { base, primary } from "./catalogueConfig";
import cta from "../../../../assets/images/homa/shiva-rudra-homa-hero.jpg";
export default function DirectoryHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#201109] px-5 py-14 text-white sm:px-8 lg:px-12 lg:py-20">
      <img
        alt=""
        fetchPriority="high"
        src={cta}
        className="absolute inset-0 -z-20 size-full object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#150903]/95 via-[#251005]/80 to-[#210e04]/30" />
      <div className="mx-auto max-w-[1280px]">
        <nav className="mb-8 text-sm">
          <Link to={base}>Homa &amp; Havan</Link> / All Services
        </nav>
        <h1 className="max-w-3xl text-balance font-serif text-[38px] font-bold leading-[1.08] sm:text-5xl lg:text-[60px]">
          Discover All <span className="text-veda-primary">Homa Services</span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/95 sm:text-lg">
          With each mantra, the priest places an offering into the sacred fire.
          Choose a Homa for your Sankalp and explore how to participate.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a className={primary} href="#homa-services">
            Explore Homa Services <ArrowRight size={16} />
          </a>
          <a
            className="rounded-full border border-amber-200/70 px-6 py-3.5 text-sm font-semibold hover:bg-white/10"
            href="#homa-categories-showcase"
          >
            Browse Categories
          </a>
        </div>
      </div>
    </section>
  );
}
