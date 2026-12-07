
import {
  Package,
  Flame,
  Sparkles,
  Flower2,
  Wheat,
  Droplets,
  Gift,
  Box,
  ArrowUpRight,
} from "lucide-react";

const categories = [
  {
    title: "Yagya Samagri",
    desc: "Core ceremonial wood, herbs & sacred sticks",
    icon: Package,
    defaultStatus: "Included",
  },
  {
    title: "Havan Samagri",
    desc: "108-herb aromatic oblation blends",
    icon: Flame,
    defaultStatus: "Included",
  },
  {
    title: "Mantra-related Offerings",
    desc: "Lotus seeds, bilva fruits & guggul",
    icon: Sparkles,
    defaultStatus: "Included",
  },
  {
    title: "Flowers",
    desc: "Fresh sacred blossoms & garlands",
    icon: Flower2,
    defaultStatus: "Included",
  },
  {
    title: "Dhanya",
    desc: "Navadhanya grains for planetary deities",
    icon: Wheat,
    defaultStatus: "Included",
  },
  {
    title: "Ghrita",
    desc: "Pure Desi Cow Ghee for Agni ahutis",
    icon: Droplets,
    defaultStatus: "Included",
  },
  {
    title: "Special Offerings",
    desc: "Customized silver coins & silk fabrics",
    icon: Gift,
    defaultStatus: "Optional",
  },
  {
    title: "Other Ritual Requirements",
    desc: "Kalash, panchapatra & arghya sets",
    icon: Box,
    defaultStatus: "Additional",
  },
];

const statusStyles = {
  Included: "bg-[#EAF3E9] text-[#477448] border-[#D6E7D4]",
  Optional: "bg-[#FFF3DF] text-[#A66A19] border-[#F0DDB8]",
  Additional: "bg-[#F2ECF7] text-[#79518D] border-[#E5D9ED]",
};

const YagyaSamagriSection = () => {
  return (
    <section className="relative isolate overflow-hidden border-b border-veda-border bg-[#FFF8EB] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">

      {/* Subtle decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#E9C982]/10 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-[#FCA312]/[0.06] blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D8B56B]/10" />
      </div>

      <div className="mx-auto max-w-[1280px]">

        {/* Section Header */}
        <div className="mx-auto max-w-[800px] text-center">

          <h2
            className="font-serif text-[29px] font-semibold leading-[1.18] text-veda-text sm:text-[36px] lg:text-[43px]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            Traditional Samagri,{" "}
            <span className="text-veda-primary-hover">
              Arranged According to the Ritual
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-[710px] text-[14px] leading-[1.8] text-veda-muted sm:text-[15.5px]">
            Every Yagya may require a specific combination of Samagri and
            offerings. The applicable Samagri is determined according to
            the selected Yagya configuration.
          </p>

          {/* Decorative divider */}
          <div className="mt-3 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-[#DCC28F]" />
            <span className="h-2 w-2 rotate-45 border border-[#B77920] bg-[#FCEACB]" />
            <span className="h-px w-12 bg-[#DCC28F]" />
          </div>
        </div>

        {/* Samagri Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">

          {categories.map((cat, index) => {
            const Icon = cat.icon;

            return (
              <article
                key={cat.title}
                className="group relative flex min-h-[190px] flex-col overflow-hidden rounded-[20px] border border-[#E7D8BB] bg-white/95 p-5 shadow-[0_4px_16px_rgba(69,49,22,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#CDA65B] hover:shadow-[0_14px_30px_rgba(183,121,32,0.11)] sm:p-6"
              >

                {/* Top accent */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#B77920] via-[#FCA312] to-[#E8C77F] transition-transform duration-300 group-hover:scale-x-100"
                />

                {/* Card top row */}
                <div className="flex items-center justify-between gap-3">

                  <div className="flex h-12 w-12 items-center justify-center rounded-[15px] border border-[#EEDDBB] bg-[#FFF7E8] text-[#B77920] transition-all duration-300 group-hover:border-[#E6C17A] group-hover:bg-[#FCEACB] group-hover:text-[#925C15]">
                    <Icon size={21} strokeWidth={1.7} />
                  </div>

                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.09em] ${statusStyles[cat.defaultStatus]}`}
                  >
                    {cat.defaultStatus}
                  </span>
                </div>

                {/* Card content */}
                <div className="mt-5 flex flex-1 flex-col">
                  <h3
                    className="font-serif text-[19px] font-semibold leading-snug text-veda-text transition-colors duration-300 group-hover:text-[#986219]"
                    style={{ fontFamily: '"Cormorant Garamond", serif' }}
                  >
                    {cat.title}
                  </h3>

                  <p className="mt-2 text-[12.5px] leading-[1.7] text-veda-muted sm:text-[13px]">
                    {cat.desc}
                  </p>
                </div>

                {/* Bottom decorative element */}
                <div className="mt-5 flex items-center justify-between border-t border-[#EEE5D5] pt-3">
                  <span className="text-[10px] font-medium tracking-wide text-[#9A8A73]">
                    RITUAL ESSENTIAL
                  </span>

                  <ArrowUpRight
                    size={15}
                    className="text-[#B77920] opacity-50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  />
                </div>

              </article>
            );
          })}

        </div>
      </div>
    </section>
  );
};

export default YagyaSamagriSection;
