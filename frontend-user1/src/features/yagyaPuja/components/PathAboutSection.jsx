import { useState } from "react";
import { ChevronDown } from "lucide-react";

const ABOUT_BULLETS = [
  {
    title: "Authentic Scripture & Swara",
    desc: "Verified Granth editions recited with classical Sanskrit pronunciation and meter.",
  },
  {
    title: "Personal & Family Sankalpa",
    desc: "Formal inclusion of your name, Gotra, and intention from Sankalpa to Aarti.",
  },
  {
    title: "Flexible Formats",
    desc: "Single-session, same-day extended, or multi-day Parayan schedules.",
  },
  {
    title: "Kashi or Remote",
    desc: "Performed in Varanasi with options to attend in person or participate remotely.",
  },
];

const PathAboutSection = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      id="about-path"
      className="border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Section Heading */}
        <div className="mb-10 text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
            <span className="text-veda-text">About </span>
            <span className="text-veda-primary">Path &amp; Recitation</span>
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
            id="about-path-content"
            className={`relative overflow-hidden ${
              isExpanded ? "max-h-none" : "max-h-[190px]"
            }`}
          >
            <h3 className="font-serif text-[19px] font-semibold leading-snug text-veda-text sm:text-[21px]">
              What Is Path &amp; Parayan?
            </h3>

            <div className="mt-4 flex flex-col gap-4 text-[14px] leading-7 text-veda-muted sm:text-[15px] sm:leading-8">
              <p>
                In the Vedic tradition, Path refers to the disciplined, unbroken
                recitation of scriptures, Stotras, and Puranic hymns following
                prescribed rules of pronunciation, meter, and devotion.
              </p>

              <p>
                From a focused Aditya Hridaya or Sundarkand session to a
                nine-day Ramcharitmanas Navah Parayan, each recitation is
                structured from Sankalpa to completion.
              </p>
              {ABOUT_BULLETS.map(({ title, desc }) => (
                <p key={title}>
                  <strong className="font-semibold text-veda-text">
                    {title}
                  </strong>{" "}
                  &mdash; {desc}
                </p>
              ))}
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
              aria-controls="about-path-content"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold text-veda-warning transition-colors hover:bg-veda-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>{isExpanded ? "See Less" : "See More"}</span>

              <ChevronDown
                size={16}
                className={`transition-transform duration-300 motion-reduce:transition-none ${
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

export default PathAboutSection;
