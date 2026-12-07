import { BookOpen, MapPin } from "lucide-react";
import defaultPujaAboutImage from "../../../assets/images/puja/puja-devotional-altar.webp.png";

const PujaAbout = ({ puja }) => {
  if (!puja) return null;

  const shortIntro = (puja.shortDescription || "").trim();
  const fullDesc = (puja.fullDescription || "").trim();
  const hasDistinctFull = Boolean(fullDesc && fullDesc !== shortIntro);
  const primaryText = shortIntro || fullDesc;

  if (!primaryText) return null;

  const aboutImage =
    (Array.isArray(puja.galleryImages) && puja.galleryImages.length > 1
      ? puja.galleryImages[1]
      : null) || defaultPujaAboutImage;

  return (
    <section
      id="about-puja"
      className="border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* LEFT: Ceremony Editorial Image */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-[24px] border border-veda-border bg-veda-surface p-2 shadow-[0_12px_34px_rgba(80,60,30,0.06)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[#241a12]">
                <img
                  src={aboutImage}
                  alt={`About ${puja.name}`}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = defaultPujaAboutImage;
                  }}
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b120a]/60 via-transparent to-transparent" />
                {(puja.temple || puja.location) && (
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10">
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-[11.5px] font-medium text-[#f5e8d2] backdrop-blur-sm">
                      <MapPin size={12} className="shrink-0 text-veda-primary" />
                      <span className="truncate">
                        {puja.temple || puja.location}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Editorial Overview */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-veda-warning">
              <BookOpen size={14} className="text-veda-primary" />
              <span>SACRED OVERVIEW</span>
            </div>

            <h2 className="mt-2.5 font-serif text-[30px] font-semibold leading-[1.16] text-veda-text sm:text-[38px]">
              About the Puja
            </h2>

            <div className="mt-4 flex items-center gap-2">
              <span className="h-[2px] w-12 rounded-full bg-veda-primary" />
              <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
            </div>

            <div className="mt-5 space-y-4 text-[15px] leading-[1.78] text-veda-muted sm:text-[16px]">
              <p className="font-medium text-veda-text">{primaryText}</p>
              {hasDistinctFull && <p>{fullDesc}</p>}
            </div>

            {(puja.deity || puja.occasion) && (
              <div className="mt-6 flex flex-wrap gap-3 border-t border-veda-border pt-5 text-[13px]">
                {puja.deity && (
                  <div className="rounded-xl border border-veda-border bg-veda-surface px-4 py-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                      Presiding Deity:{" "}
                    </span>
                    <span className="font-semibold text-veda-text">
                      {puja.deity}
                    </span>
                  </div>
                )}
                {puja.occasion && (
                  <div className="rounded-xl border border-veda-border bg-veda-surface px-4 py-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                      Auspicious Occasion:{" "}
                    </span>
                    <span className="font-semibold text-veda-text">
                      {puja.occasion}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PujaAbout;
