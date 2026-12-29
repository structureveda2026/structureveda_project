import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { all } from "./catalogueConfig";
import { intentions, hasPurpose } from "../../data/homaIntentions";
export default function HomaPurpose({ services }) {
  return (
    <section
      aria-labelledby="homa-purpose-title"
      className="border-b border-veda-border bg-white px-5 py-12 sm:px-8 lg:px-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2
            id="homa-purpose-title"
            className=" font-serif text-[30px] font-semibold leading-tight sm:text-4xl lg:text-[40px]"
          >
            Explore Homa by <span className="text-veda-primary">Purpose</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-veda-muted">
            Every Homa is performed with a specific Sankalp and traditional
            Vedic procedure. Explore ceremonies according to your devotional
            intention, family observance or auspicious occasion.
          </p>
          <div
            aria-hidden="true"
            className="mx-auto mt-6 h-px w-32 bg-veda-border"
          >
            <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-veda-primary" />
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-5">
          {intentions.map(({ slug, title, action, image, Icon }) => {
            const matches = services.filter((service) =>
              hasPurpose(service, slug),
            );
            return (
              <Link
                key={slug}
                to={all + "?purpose=" + slug}
                className="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-veda-border bg-white text-center shadow-[0_5px_18px_rgba(87,50,12,0.06)] transition duration-300 hover:border-veda-primary hover:shadow-lg focus-visible:ring-2 focus-visible:ring-veda-focus motion-safe:hover:-translate-y-1 sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] xl:w-[calc(20%-16px)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-veda-surface-tint">
                  <img
                    src={image}
                    loading="lazy"
                    alt=""
                    className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                  {matches.length > 0 && (
                    <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {matches.length}{" "}
                      {matches.length === 1 ? "ceremony" : "ceremonies"}
                    </span>
                  )}
                </div>
                <div className="relative mx-auto -mt-6 grid size-12 place-items-center rounded-full border-4 border-white bg-veda-surface-tint text-veda-warning shadow-sm">
                  <Icon size={22} strokeWidth={1.65} />
                </div>
                <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                  <h3 className="text-balance font-serif text-[21px] pb-4 font-bold leading-tight sm:min-h-[2.5em]">
                    {title}
                  </h3>
                  <span className="mt-auto flex items-center justify-center gap-1.5 border-t border-veda-border pt-4 text-[12px] font-bold text-veda-warning">
                    {action}
                    <ArrowRight
                      size={14}
                      className="shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
