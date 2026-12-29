import { useState } from "react";
import { ChevronDown } from "lucide-react";

const PujaAboutSection = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      id="about-puja"
      className="border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20 xl:px-12"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Section Heading */}
        <div className="mb-10 text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
            <span className="text-veda-text">About </span>
            <span className="text-veda-primary">Puja</span>
          </h2>

          <div
            aria-hidden="true"
            className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
            <span className="text-[12px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
          </div>
        </div>

        {/* About Content */}
        <div className="mx-auto">
          <div
            id="about-puja-content"
            className={`relative overflow-hidden transition-[max-height] duration-500 ease-in-out ${
              isExpanded ? "max-h-[1200px]" : "max-h-[190px]"
            }`}
          >
            <h3 className="font-serif text-[19px] font-semibold leading-snug text-veda-text sm:text-[21px]">
              What Is Puja?
            </h3>

            {/* Single Column Content */}
            <div className="mt-4 flex flex-col gap-4">
              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                Puja is a traditional form of Hindu worship performed to express
                devotion, gratitude and reverence towards the divine. Following
                Vedic traditions, it involves sacred mantras, offerings, prayers
                and prescribed rituals performed with श्रद्धा (devotion) and
                Sankalp (sacred intention).
              </p>

              <h3 className="font-serif text-[19px] font-semibold leading-snug text-veda-text sm:text-[21px]">
                Why Is Puja Performed?
              </h3>
              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                Puja is performed to seek divine blessings, express gratitude,
                mark important occasions and pray for peace, prosperity and
                well-being. Each Puja follows specific traditional rituals
                associated with the deity and the devotee's spiritual intention.
              </p>

              <h3 className="font-serif text-[19px] font-semibold leading-snug text-veda-text sm:text-[21px]">
                Experience Traditional Puja in Kashi
              </h3>
              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                At Veda Structure, we arrange traditional Puja ceremonies in the
                sacred city of Kashi (Varanasi), performed by experienced Vedic
                Pandits according to prescribed rituals. Devotees can participate
                through a personal Sankalp, with arrangements for the Puja and
                ritual proceedings coordinated by our team.
              </p>

              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                <strong className="text-veda-text">
                  Preserving Vedic traditions. Bringing the spiritual experience
                  of Kashi closer to you.
                </strong>
              </p>
            </div>

            {!isExpanded && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-veda-surface-tint via-veda-surface-tint/75 to-transparent"
              />
            )}
          </div>

          {/* See More / See Less */}
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-controls="about-puja-content"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold text-veda-primary transition-colors hover:bg-veda-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>{isExpanded ? "See Less" : "See More"}</span>

              <ChevronDown
                size={16}
                className={`transition-transform duration-300 ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PujaAboutSection;
