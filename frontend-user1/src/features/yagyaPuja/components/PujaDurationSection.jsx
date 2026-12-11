import { Link } from "react-router-dom";
import { Clock, Info, Check, ArrowRight } from "lucide-react";
import sankalpImg from "../../../assets/images/puja/puja-sankalpa.webp.png";
import ritualSetupImg from "../../../assets/images/puja/puja-ritual-setup.webp.png";
import altarImg from "../../../assets/images/puja/puja-devotional-altar.webp.png";

const PujaDurationSection = ({ selectedDuration, onSelectDuration }) => {
  const durations = [
    {
      hours: "2 HOURS",
      filterVal: "2 Hours",
      title: "Essential Vidhi",
      subtitle: "For selected Puja services.",
      description:
        "Prescribed for standard household invocations, daily Gotra Sankalp archana, and focused single-deity Vedic rituals.",
      image: sankalpImg,
      imageAlt:
        "Devotee taking Sankalpa at the beginning of an Essential Vidhi Puja",
    },
    {
      hours: "3 HOURS",
      filterVal: "3 Hours",
      title: "Detailed Shastric Vidhi",
      subtitle: "For selected detailed ritual arrangements.",
      description:
        "Accommodates comprehensive panchamrit abhishekam, extended Vedic Suktam avartans, and dedicated havan offerings.",
      image: ritualSetupImg,
      imageAlt:
        "Authentic consecrated Vedic ritual setup with kalash, flowers and lamps for Detailed Vidhi",
    },
    {
      hours: "5 HOURS",
      filterVal: "5 Hours",
      title: "Extended Mahapuja Vidhi",
      subtitle: "For selected extended Puja procedures.",
      description:
        "Designed for intricate Navagraha shanti, multi-priest anushthan, elaborate mandalas, and complete purnahuti vidhi.",
      image: altarImg,
      imageAlt:
        "Sacred devotional altar arranged for an Extended Mahapuja Vedic ceremony",
    },
  ];

  const handleDurationClick = (item, isSelected) => {
    if (onSelectDuration) {
      onSelectDuration(isSelected ? "All Durations" : item.filterVal);
    }
    const el = document.getElementById("puja-catalogue");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10 xl:px-12">
      <div className="mx-auto w-full max-w-[1280px]">
        {/* ── Section Header ── */}
        <div className="mb-10 text-center lg:mb-12">
          {/* Two-color heading */}
          <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
            Choose Your Puja <span className="text-veda-primary">Duration</span>
          </h2>

          {/* Description */}
          <p className="mx-auto mt-3.5 max-w-[600px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Available duration depends strictly upon the selected Puja and its
            prescribed Shastric requirements.
          </p>

          {/* Divider */}
          <div
            aria-hidden="true"
            className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
            <span className="text-[12px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
          </div>
        </div>

        {/* ── Three Duration Cards ── */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {durations.map((item) => {
            const isSelected = selectedDuration === item.filterVal;

            return (
              <div
                key={item.hours}
                className={`group flex flex-col overflow-hidden rounded-[20px] border shadow-[0_6px_22px_rgba(43,36,29,0.06)] transition-all duration-300 ${
                  isSelected
                    ? "border-veda-primary bg-veda-surface shadow-[0_10px_28px_rgba(252,163,18,0.16)]"
                    : "border-veda-border bg-veda-surface hover:-translate-y-1 hover:border-veda-primary hover:shadow-[0_14px_30px_rgba(252,163,18,0.14)]"
                }`}
              >
                {/* Card Image */}
                <div className="relative h-[140px] w-full overflow-hidden sm:h-[150px]">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  {/* Selected indicator ribbon — top right */}
                  {isSelected && (
                    <div className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-veda-primary shadow-md">
                      <Check size={14} className="text-veda-text" />
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col px-5 py-5 sm:px-6">
                  {/* Duration Badge */}
                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] transition-colors duration-250 ${
                      isSelected
                        ? "border-veda-primary bg-veda-surface text-veda-primary"
                        : "border-veda-border bg-veda-surface-tint text-veda-primary group-hover:border-veda-primary/60"
                    }`}
                  >
                    <Clock size={11} />
                    {item.hours}
                  </span>

                  {/* Title */}
                  <h3
                    className={`mt-3 font-serif text-[19px] font-bold leading-snug transition-colors duration-250 sm:text-[20px] ${
                      isSelected
                        ? "text-veda-primary"
                        : "text-veda-text group-hover:text-veda-primary"
                    }`}
                  >
                    {item.title}
                  </h3>

                  {/* Subtitle */}
                  <p className="mt-1.5 text-[12px] font-semibold text-veda-primary">
                    {item.subtitle}
                  </p>

                  {/* Description */}
                  <p className="mt-3 flex-1 text-[13px] leading-[1.65] text-veda-muted">
                    {item.description}
                  </p>

                  {/* Bottom action */}
                  <div className="mt-5 border-t border-veda-border/60 pt-4">
                    {onSelectDuration ? (
                      <button
                        type="button"
                        onClick={() => handleDurationClick(item, isSelected)}
                        className="group/btn flex w-full cursor-pointer items-center justify-between text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus focus-visible:ring-offset-2"
                        aria-pressed={isSelected}
                        aria-label={
                          isSelected
                            ? `Clear ${item.hours} duration filter`
                            : `Explore ${item.hours} Pujas`
                        }
                      >
                        <span
                          className={`text-[12.5px] font-semibold transition-colors duration-200 ${
                            isSelected
                              ? "text-veda-primary"
                              : "text-veda-primary group-hover/btn:text-veda-text"
                          }`}
                        >
                          {isSelected
                            ? "Clear Duration Filter"
                            : `Explore ${item.hours}`}
                        </span>
                        {!isSelected && (
                          <ArrowRight
                            size={14}
                            className="text-veda-primary transition-transform duration-200 group-hover/btn:translate-x-1"
                          />
                        )}
                      </button>
                    ) : (
                      <Link
                        to="/yagya-puja/puja/all"
                        className="group/btn flex w-full items-center justify-between text-left text-[13px] font-bold text-veda-primary transition-colors duration-200 hover:text-veda-text focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus focus-visible:ring-offset-2"
                      >
                        <span>Explore {item.hours}</span>
                        <ArrowRight
                          size={14}
                          className="transition-transform duration-200 group-hover/btn:translate-x-1"
                        />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PujaDurationSection;
