import {
  BookOpen,
  Flame,
  HeartHandshake,
  ScrollText,
  ShieldCheck,
  Sun,
} from "lucide-react";
import defaultSignificanceImg from "../../../assets/images/puja-ganga.jpg";

const pickBenefitIcon = (text = "") => {
  const t = text.toLowerCase();
  if (
    t.includes("protect") ||
    t.includes("dosha") ||
    t.includes("negativ") ||
    t.includes("shield")
  ) {
    return ShieldCheck;
  }
  if (
    t.includes("health") ||
    t.includes("peace") ||
    t.includes("harmony") ||
    t.includes("family") ||
    t.includes("tranquil")
  ) {
    return HeartHandshake;
  }
  if (
    t.includes("vitality") ||
    t.includes("prosper") ||
    t.includes("clarity") ||
    t.includes("growth") ||
    t.includes("success")
  ) {
    return Sun;
  }
  return Flame;
};

const getBenefitsGridClass = (count) => {
  if (count === 1) return "max-w-[540px] mx-auto grid-cols-1";
  if (count === 2) return "max-w-[900px] mx-auto grid-cols-1 sm:grid-cols-2";
  if (count === 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
};

const SIGNIFICANCE_ICONS = [BookOpen, ScrollText, Flame, Sun];

const PujaWhyMatters = ({ puja }) => {
  if (!puja) return null;

  const benefits = Array.isArray(puja.whyPerform) ? puja.whyPerform : [];
  const benefitTexts = new Set(
    benefits.map((b) =>
      `${b.title || ""} ${b.description || ""}`.trim().toLowerCase()
    )
  );
  const significance = Array.isArray(puja.significance)
    ? puja.significance.filter(
        (s) => s && !benefitTexts.has(String(s).trim().toLowerCase())
      )
    : [];

  if (benefits.length === 0 && significance.length === 0) return null;

  const significanceImage =
    (Array.isArray(puja.galleryImages) && puja.galleryImages.length > 2
      ? puja.galleryImages[2]
      : null) || defaultSignificanceImg;

  return (
    <section
      id="why-this-puja-matters"
      className="border-b border-veda-border bg-veda-surface px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Unified Section Header */}
        <div className="mx-auto mb-10 max-w-[680px] text-center sm:mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-veda-warning">
            BENEFITS &amp; SIGNIFICANCE
          </p>
          <h2 className="mt-2 font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-[38px]">
            Why This Puja Matters
          </h2>
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="h-[2px] w-12 rounded-full bg-veda-primary" />
            <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
          </div>
        </div>

        {/* Subsection A: Actual Benefits */}
        {benefits.length > 0 && (
          <div className={`grid gap-5 ${getBenefitsGridClass(benefits.length)}`}>
            {benefits.map((b, idx) => {
              const Icon = pickBenefitIcon(`${b.title || ""} ${b.description || ""}`);
              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-[20px] border border-veda-border bg-veda-surface-tint p-6 transition hover:border-veda-primary hover:shadow-[0_10px_26px_rgba(252,163,18,0.1)]"
                >
                  <div>
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-veda-border bg-veda-surface text-veda-primary">
                      <Icon size={20} strokeWidth={1.8} />
                    </div>

                    {b.title ? (
                      <>
                        <h3 className="font-serif text-[19px] font-semibold leading-snug text-veda-text">
                          {b.title}
                        </h3>
                        {b.description && (
                          <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
                            {b.description}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="font-serif text-[17px] font-medium leading-relaxed text-veda-text">
                        {b.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Subsection B: Spiritual Significance */}
        {significance.length > 0 && (
          <div
            className={`${
              benefits.length > 0 ? "mt-12 border-t border-veda-border pt-12" : ""
            } grid items-center gap-10 lg:grid-cols-12 lg:gap-12`}
          >
            <div className="lg:col-span-7 space-y-3.5">
              <h3 className="font-serif text-[24px] font-semibold text-veda-text sm:text-[28px]">
                Spiritual Significance
              </h3>

              <div className="space-y-3 pt-1">
                {significance.map((item, idx) => {
                  const Icon = SIGNIFICANCE_ICONS[idx % SIGNIFICANCE_ICONS.length];
                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-3.5 rounded-2xl border border-veda-border bg-veda-surface-tint p-4 sm:p-5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-veda-border bg-veda-surface text-veda-primary">
                        <Icon size={17} strokeWidth={1.8} />
                      </div>
                      <p className="text-[14.5px] leading-relaxed text-veda-muted">
                        {item}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface p-2 shadow-[0_12px_32px_rgba(80,60,30,0.06)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-[#241a12]">
                  <img
                    src={significanceImage}
                    alt={`Spiritual significance of ${puja.name}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = defaultSignificanceImg;
                    }}
                    className="h-full w-full object-cover object-center"
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b120a]/55 via-transparent to-transparent" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PujaWhyMatters;
