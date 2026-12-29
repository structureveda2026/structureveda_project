import { ArrowRight, Flame, BookOpen } from "lucide-react";
import hero from "../../../../assets/images/homa/kashi-agni-hero.jpg";
export default function HomaHero() {
  return (
    <section
      aria-labelledby="homa-title"
      className="relative isolate overflow-hidden bg-[#0c0b08] text-white"
    >
      <div className="relative h-[min(66vw,340px)] lg:absolute lg:inset-0 lg:h-auto">
        <img
          src={hero}
          alt=""
          fetchPriority="high"
          className="absolute right-0 top-0 size-full object-cover object-[96%_top] lg:w-auto lg:max-w-none lg:object-contain lg:object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b08] via-transparent to-transparent lg:bg-[linear-gradient(90deg,#0c0b08_0%,rgba(12,11,8,.84)_24%,rgba(12,11,8,.65)_44%,transparent_62%)]" />
      </div>
      <div className="relative mx-auto flex max-w-[1680px] items-center px-5 pb-9 sm:px-10 lg:min-h-[clamp(490px,36.5vw,580px)] lg:py-6 xl:px-16">
        <div className="mx-auto -mt-9 w-full max-w-xl text-center lg:mx-0 lg:mt-0 lg:w-[50%] lg:max-w-none lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-veda-secondary/30 bg-veda-secondary/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-veda-secondary sm:text-xs">
            <Flame size={15} className="fill-veda-primary" />
            Sacred Fire Ceremonies &middot; Kashi
          </p>
          <h1
            id="homa-title"
            className="mt-3 font-serif text-[clamp(32px,8vw,54px)] font-bold leading-[1.01] tracking-tight lg:text-[clamp(42px,4.1vw,64px)]"
          >
            Traditional <span className="block">Homa &amp; Havan</span>{" "}
            <span className="block pb-1 text-veda-secondary">
              Ceremonies in Kashi
            </span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
            With each mantra, the priest places an offering into the sacred
            fire. Choose a Homa for your Sankalp and explore how to participate.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3 lg:justify-start">
            <a
              href="#homa-services"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-transparent bg-veda-primary px-5 text-sm font-bold text-veda-text shadow-sm transition-colors hover:bg-veda-secondary"
            >
              Explore Homa Services <ArrowRight size={16} />
            </a>
            <a
              href="#homa-process"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/50 bg-black/20 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              <BookOpen size={16} />
              How Homa Works
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
