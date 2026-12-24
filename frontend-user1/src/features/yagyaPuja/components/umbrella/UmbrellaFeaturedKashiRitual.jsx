import { Sparkles, MapPin, ShieldCheck, ArrowRight, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import pujaGangaImg from "../../../../assets/images/puja-ganga.jpg";
import { PUJA_CATALOGUE_LIST } from "../../data/pujaCatalogueData";

/**
 * SECTION 9: FEATURED KASHI RITUAL
 * Highlights an authentic Kashi-native offering from PUJA_CATALOGUE_LIST using its real title and metadata.
 */
const UmbrellaFeaturedKashiRitual = () => {
  const featured =
    PUJA_CATALOGUE_LIST.find((p) => p.slug === "kashi-ganga-pujan") ||
    PUJA_CATALOGUE_LIST[0];

  return (
    <section className="relative border-b border-veda-border bg-veda-background px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20 xl:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Banner Container */}
        <div className="relative overflow-hidden rounded-[24px] border border-veda-border bg-veda-surface-tint shadow-[0_6px_26px_rgba(43,36,29,0.06)]">
          <div className="grid items-stretch lg:grid-cols-12">
            {/* Left Image Showcase */}
            <div className="relative min-h-[280px] overflow-hidden bg-[#1c1209] sm:min-h-[340px] lg:col-span-5 lg:min-h-[410px]">
              <img
                src={featured?.image || pujaGangaImg}
                alt={featured?.name || "Sacred Kashi Ceremony"}
                className="h-full w-full object-cover object-center"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent lg:hidden" />
              <div className="absolute top-4 left-4 rounded-full border border-veda-secondary/50 bg-[#160d06]/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-veda-secondary backdrop-blur-xs">
                Featured Kashi Offering
              </div>
            </div>

            {/* Right Editorial Copy & Action */}
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7 lg:p-12">
              <div className="inline-flex items-center gap-2 text-[#8A4B08]">
                <Sparkles size={13} className="text-veda-primary-hover" />
                <span className="font-sans text-[11px] font-bold uppercase tracking-[0.22em]">
                  {featured?.eyebrow || "SACRED KASHI RITUAL"}
                </span>
              </div>

              <h3 className="mt-2.5 font-serif text-[28px] font-bold leading-tight text-veda-text sm:text-[34px] lg:text-[38px]">
                {featured?.name || "Kashi Ganga Ghat Pujan & Aarti"}
              </h3>

              <p className="mt-3 font-sans text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
                {featured?.shortDescription}
              </p>

              {/* Badges */}
              <div className="mt-6 flex flex-wrap items-center gap-3 font-sans text-[13px] font-medium text-veda-text">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1.5">
                  <MapPin size={14} className="text-veda-primary-hover" />
                  <span>{featured?.location || "Kashi (Varanasi)"}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1.5">
                  <ShieldCheck size={14} className="text-veda-primary-hover" />
                  <span>{featured?.availableMode || "In-Person & Remote"}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1.5">
                  <Clock size={14} className="text-veda-primary-hover" />
                  <span>{featured?.duration || "2 Hours"}</span>
                </span>
              </div>

              {/* Price & Primary CTA */}
              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-veda-border pt-6">
                <div>
                  <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-veda-muted">
                    Starting Offering
                  </span>
                  <span className="font-serif text-[28px] font-bold text-veda-text">
                    {featured?.formattedPrice || "₹1,100"}
                  </span>
                </div>

                <Link
                  to={`/yagya-puja/puja/${featured?.slug || "kashi-ganga-pujan"}`}
                  className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 font-sans text-[14px] font-bold text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.32)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_24px_rgba(252,163,18,0.42)] active:scale-[0.98]"
                >
                  <span>View Ceremony Details</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UmbrellaFeaturedKashiRitual;
