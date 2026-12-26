import { useState } from "react";
import { ChevronDown } from "lucide-react";

const YagyaAboutSection = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      id="about-yagya"
      className="border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Section Heading */}
        <div className="mb-10 text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
            <span className="text-veda-text">About </span>
            <span className="text-veda-primary">Yagya</span>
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

        {/* Single-Column Editorial Content */}
        <div className="mx-auto">
          <div
            id="about-yagya-content"
            className={`relative overflow-hidden transition-[max-height] duration-500 ease-in-out ${
              isExpanded ? "max-h-[1200px]" : "max-h-[190px]"
            }`}
          >
            <h3 className="font-serif text-[19px] font-semibold leading-snug text-veda-text sm:text-[21px]">
              What Is Yagya?
            </h3>

            <div className="mt-4 flex flex-col gap-4">
              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                Yagya is an ancient Vedic fire ceremony centered around
                consecrated Agni, disciplined mantra recitation, and prescribed
                sacred offerings (ahutis) performed according to Shastric
                tradition. Guided by a clear Sankalpa, every Yagya aligns
                devotional intention with structured Vedic ritual observance.
              </p>

              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                Unlike shorter daily worship, a Vedic Yagya is traditionally
                organized over multiple consecutive days—commonly 3, 5, 7, 9,
                or 11 days—with trained Vedic Acharyas and Purohits conducting
                altar consecration, committed mantra avartans, and continuous
                Havan oblations leading up to Purnahuti.
              </p>

              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                At Veda Structure, traditional Yagya ceremonies are coordinated
                in Kashi, one of the most revered pilgrimage centers in Hindu
                tradition, using pure desi cow ghee, prescribed samidha wood,
                authentic herbal samagri, and verified ritual schedules.
              </p>

              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                Whether you visit Kashi in person or participate remotely by
                submitting your Name, Gotra, and Nakshatra for daily Sankalpa,
                you can explore available Yagya categories and offerings
                according to your faith and spiritual goals.
              </p>
            </div>

            {!isExpanded && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-veda-background via-veda-background/75 to-transparent"
              />
            )}
          </div>

          {/* See More / See Less */}
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-controls="about-yagya-content"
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

export default YagyaAboutSection;
