import { Link } from "react-router-dom";
import { ArrowDown, ChevronRight } from "lucide-react";
import banner from "../../../assets/images/path/hero-path.webp";
import ghats from "../../../assets/images/path/why-kashi-ghat.webp";

export default function PathDirectoryHero({ categories = false }) {
  const label = categories ? "All Path Categories" : "All Path Services";
  return (
    <section className="relative isolate overflow-hidden bg-[#1D1208] px-5 text-white sm:px-8 lg:px-10 xl:px-12">
      <img
        src={categories ? ghats : banner}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-20 size-full object-cover object-[68%_center]"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#180e06]/95 via-[#180e06]/80 to-[#180e06]/45 md:to-[#180e06]/20" />
      <div className="mx-auto max-w-[1280px] pt-7">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-white/90"
        >
          <Link className="hover:underline" to="/">
            Home
          </Link>
          <ChevronRight size={14} />
          <Link className="hover:underline" to="/yagya-puja/path">
            Path
          </Link>
          <ChevronRight size={14} />
          <span
            aria-current="page"
            className="font-semibold text-veda-secondary"
          >
            {label}
          </span>
        </nav>
        <div className="py-14 sm:py-20 lg:pb-24">
          <h1 className="font-serif text-[36px] font-bold leading-[1.12] tracking-tight text-white sm:text-[46px] lg:text-[58px]">
            {categories ? "Explore Path by " : "Discover Sacred "}
            <span className="text-veda-primary">
              {categories ? "Category" : "Path Ceremonies"}
            </span>
          </h1>
          <div aria-hidden="true" className="my-6 flex items-center gap-3">
            <span className="h-px w-14 bg-veda-primary" />
            <span className="size-2 rotate-45 bg-veda-primary" />
            <span className="h-px w-14 bg-white/40" />
          </div>
          <p className="max-w-xl text-base leading-relaxed text-white/95 sm:text-lg">
            {categories
              ? "Browse Vedic scriptures, Stotras and Puranic Parayans by tradition. Choose a category to see the recitations available in Kashi."
              : "Find a recitation for your Sankalpa. Compare sacred texts, schedules and ways to participate in Kashi or from home."}
          </p>
          <a
            href={categories ? "#categories-grid" : "#path-catalogue-heading"}
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-veda-primary px-7 py-3.5 text-sm font-bold text-veda-text shadow-[0_6px_24px_#fca31240] transition-colors hover:bg-veda-secondary"
          >
            {categories ? "Browse Categories" : "Explore All Paths"}
            <ArrowDown size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
