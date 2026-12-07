import { Heart, BookOpen, Users, Sparkles, Calendar, Scroll, ArrowRight } from "lucide-react";
import { PATH_PURPOSE_CATEGORIES } from "../data/pathCatalogueData";

const iconMap = {
  Heart: Heart,
  BookOpen: BookOpen,
  Users: Users,
  Sparkles: Sparkles,
  Calendar: Calendar,
  Scroll: Scroll,
};

const PathPurposeSection = ({ selectedPurpose, onSelectPurpose }) => {
  return (
    <section className="border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Header */}
        <div className="mx-auto max-w-[760px] text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
            PURPOSE & INTENTION
          </p>
          <h2 className="mt-2.5 font-serif text-[28px] font-semibold text-veda-text sm:text-[36px] lg:text-[40px]">
            Find a Path According to Your Purpose
          </h2>
          <p className="mx-auto mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            In the Vedic tradition, each sacred scripture is selected with reverence to support personal devotion, family tranquility, or auspicious milestones.
          </p>
        </div>

        {/* 6 Structured Purpose Cards Grid */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PATH_PURPOSE_CATEGORIES.map((cat) => {
            const Icon = iconMap[cat.iconName] || BookOpen;
            const isSelected = selectedPurpose === cat.id;

            return (
              <div
                key={cat.id}
                onClick={() => onSelectPurpose && onSelectPurpose(isSelected ? "All" : cat.id)}
                className={`group relative flex cursor-pointer flex-col justify-between rounded-[22px] border p-6 transition-all duration-300 ${
                  isSelected
                    ? "border-veda-primary bg-veda-surface shadow-[0_10px_30px_rgba(252,163,18,0.16)] ring-2 ring-veda-focus"
                    : "border-veda-border bg-veda-surface shadow-[0_4px_16px_rgba(80,50,20,0.03)] hover:-translate-y-1 hover:border-veda-primary hover:bg-veda-surface hover:shadow-[0_8px_24px_rgba(252,163,18,0.12)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                        isSelected
                          ? "bg-veda-primary text-veda-text"
                          : "bg-veda-surface-tint text-veda-warning group-hover:bg-veda-primary group-hover:text-veda-text"
                      }`}
                    >
                      <Icon size={20} />
                    </div>

                    <span className="text-[11px] font-bold uppercase tracking-wider text-veda-warning">
                      PURPOSE
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-[19px] font-bold text-veda-text group-hover:text-veda-primary-hover">
                    {cat.title}
                  </h3>

                  <p className="mt-2 text-[13.5px] leading-relaxed text-veda-muted">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 text-[12px] font-semibold text-veda-warning group-hover:text-veda-primary-hover">
                  <span>Filter Recitations</span>
                  <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PathPurposeSection;
