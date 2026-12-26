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
                Puja is a traditional form of Hindu worship offered to the
                Divine with devotion, respect, and a spirit of gratitude. It may
                include the invocation of a deity, offering of flowers, fruits,
                water, incense, lamps, mantras, and prayers according to the
                prescribed tradition.
              </p>

              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                Different pujas are performed for different deities, festivals,
                life occasions, and spiritual intentions. Some are performed
                regularly, while others are associated with specific tithis,
                festivals, or family traditions.
              </p>

              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                At Veda Structure, we help devotees explore traditional puja
                services performed in Kashi, one of the most revered pilgrimage
                destinations in Hindu tradition.
              </p>

              <p className="text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
                Whether you wish to participate in a daily puja, a festival
                ceremony, or a special worship dedicated to a particular deity,
                you can explore the available offerings and choose according to
                your faith and requirements.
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
