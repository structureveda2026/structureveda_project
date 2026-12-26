
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  Heart,
  Flame,
  Calendar,
  Compass,
  Sun,
  ArrowRight,
} from "lucide-react";

import {
  YAGYA_PURPOSE_CATEGORIES,
  YAGYA_CATALOGUE_LIST,
} from "../data/yagyaCatalogueData";

const YAGYA_ALL_PATH = "/yagya-puja/yagya/all";

const ICON_MAP = {
  Sparkles,
  Heart,
  Flame,
  Calendar,
  Compass,
  Sun,
};

const IMAGE_POSITION_MAP = {
  "maha-mrityunjaya-yagya": "object-center",
  "maha-lakshmi-kubera-yagya": "object-[center_35%]",
  "maha-ganapati-atharvashirsha-yagya": "object-[center_32%]",
  "durga-saptashati-chandi-homa": "object-[center_35%]",
  "navagraha-shanti-maha-yagya": "object-[center_55%]",
  "maha-rudra-yagya-kashi": "object-[center_42%]",
};

const findMatchingCategory = (purposeValue) =>
  YAGYA_PURPOSE_CATEGORIES.find(
    (category) =>
      category.title === purposeValue || category.id === purposeValue
  );

const YagyaPurposeSection = ({ selectedPurpose }) => {
  const navigate = useNavigate();

  const initialCategory = findMatchingCategory(selectedPurpose);

  const [activeCategoryId, setActiveCategoryId] = useState(
    initialCategory?.id || YAGYA_PURPOSE_CATEGORIES[0]?.id
  );

  // Keep the preview synchronized if the selected purpose changes externally.
  useEffect(() => {
    const matchingCategory = findMatchingCategory(selectedPurpose);

    if (matchingCategory) {
      setActiveCategoryId(matchingCategory.id);
    }
  }, [selectedPurpose]);

  const activeCategory =
    YAGYA_PURPOSE_CATEGORIES.find(
      (category) => category.id === activeCategoryId
    ) || YAGYA_PURPOSE_CATEGORIES[0];

  if (!activeCategory) return null;

  const matchingServices = YAGYA_CATALOGUE_LIST.filter(
    (service) =>
      service.purposeCategoryId === activeCategory.id ||
      service.purposeCategory === activeCategory.title
  );

  const primaryMatch = matchingServices[0] || null;

  const previewImage = primaryMatch?.image || null;

  const previewImagePosition =
    IMAGE_POSITION_MAP[primaryMatch?.slug] || "object-center";

  const durationBadge = primaryMatch?.durationDisplay || null;

  const handleExploreYagyas = () => {
    navigate(YAGYA_ALL_PATH);
  };

  return (
    <section className="relative overflow-hidden border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12">
      <div className="relative mx-auto max-w-[1280px]">

        {/* Section Heading */}
        <div className="mx-auto max-w-[720px] text-center">

          <h2
            className="mt-3 font-serif text-[30px] font-semibold leading-[1.14] sm:text-[36px] lg:text-[40px]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            <span className="text-veda-text">
              When a Structured Yagya{" "}
            </span>
            <span className="text-veda-primary-hover">
              Is Required
            </span>
          </h2>

          <p className="mx-auto mt-2.5 max-w-[650px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Multi-day Yagyas are arranged when a spiritual intention or
            ritual observance requires dedicated multi-day commitment.
          </p>
        </div>

        {/* Balanced Two-Column Layout */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:mt-9 lg:gap-6">

          {/* Left: Purpose Categories */}
          <div
            className="flex flex-col gap-2.5"
            role="group"
            aria-label="Yagya purpose categories"
          >
            {YAGYA_PURPOSE_CATEGORIES.map((category) => {
              const Icon = ICON_MAP[category.iconName] || Sparkles;
              const isSelected = activeCategory.id === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategoryId(category.id)}
                  aria-pressed={isSelected}
                  className={`group relative flex min-h-[58px] w-full items-center justify-between gap-3 overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:px-4 ${isSelected
                    ? "border-veda-primary bg-[#FFF5DF] shadow-[0_3px_12px_rgba(183,121,32,0.09)]"
                    : "border-veda-border bg-white/85 hover:border-veda-primary/70 hover:bg-white"
                    }`}
                >
                  {/* Selected Indicator */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-2 left-0 w-[3px] rounded-r-full transition-opacity ${isSelected
                      ? "bg-veda-primary opacity-100"
                      : "opacity-0"
                      }`}
                  />

                  <span className="flex min-w-0 items-center gap-3 pl-1">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${isSelected
                        ? "border-veda-primary/50 bg-veda-primary text-veda-text"
                        : "border-veda-border bg-veda-surface-tint text-veda-warning group-hover:border-veda-primary/50"
                        }`}
                    >
                      <Icon size={17} strokeWidth={1.8} />
                    </span>

                    <span
                      className={`font-serif text-[17px] font-semibold leading-tight transition-colors sm:text-[18px] ${isSelected
                        ? "text-veda-warning"
                        : "text-veda-text group-hover:text-veda-warning"
                        }`}
                      style={{ fontFamily: '"Cormorant Garamond", serif' }}
                    >
                      {category.title}
                    </span>
                  </span>

                  <ArrowRight
                    size={16}
                    className={`shrink-0 transition-transform duration-200 ${isSelected
                      ? "translate-x-0.5 text-veda-warning"
                      : "text-veda-muted group-hover:translate-x-1 group-hover:text-veda-warning"
                      }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Dynamic Category Preview */}
          <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-veda-border bg-white shadow-[0_5px_20px_rgba(43,36,29,0.05)]">

            {/* Preview Image */}
            {previewImage ? (
              <div className="relative h-[175px] shrink-0 overflow-hidden bg-[#21170E] sm:h-[190px] md:h-[175px] lg:h-[190px]">
                <img
                  src={previewImage}
                  alt={`${activeCategory.title} - ${primaryMatch?.name || "Vedic Yagya"}`}
                  className={`h-full w-full object-cover transition-opacity duration-300 ${previewImagePosition}`}
                  loading="lazy"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                />

                {durationBadge && (
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/65 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
                    <Calendar size={11} />
                    {durationBadge}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex h-[175px] shrink-0 items-center justify-center bg-veda-surface-tint sm:h-[190px] md:h-[175px] lg:h-[190px]">
                <Sparkles size={34} className="text-veda-primary" />
              </div>
            )}

            {/* Preview Details */}
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <div>
                <h3
                  className="font-serif text-[22px] font-semibold leading-tight text-veda-text sm:text-[24px]"
                  style={{ fontFamily: '"Cormorant Garamond", serif' }}
                >
                  {activeCategory.title}
                </h3>

                <p className="mt-1.5 text-[13px] leading-relaxed text-veda-muted sm:text-[13.5px]">
                  {activeCategory.description}
                </p>

                {/* Matching Yagya Services */}
                {matchingServices.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {matchingServices.slice(0, 3).map((service) => (
                      <span
                        key={service.id || service.slug}
                        className="inline-flex items-center rounded-full border border-veda-border bg-veda-surface-tint px-2.5 py-1 text-[10.5px] font-medium text-veda-warning"
                      >
                        {service.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* CTA */}
              <div className="mt-auto border-t border-veda-border/70 pt-3.5">
                <button
                  type="button"
                  onClick={handleExploreYagyas}
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-veda-primary px-5 py-2.5 text-[12.5px] font-semibold text-veda-text shadow-[0_4px_12px_rgba(252,163,18,0.2)] transition-all duration-200 hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <span>Explore Yagyas</span>
                  <ArrowRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YagyaPurposeSection;
