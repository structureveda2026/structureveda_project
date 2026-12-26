import { useId } from "react";
import content from "../../data/japaLanding.json";
import mala from "../../../../assets/images/p-mala.jpg";

const arch =
  "M220 30C184 76 93 57 75 143Q25 166 25 248V477Q25 497 45 497H395Q415 497 415 477V248Q415 166 365 143C347 57 256 76 220 30Z";

function Lotus({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M24 29Q9 17 24 2Q39 17 24 29Z" fill="#FFE6AC" />
      <path d="M17 14Q13 10 6 9Q7 25 24 29Q41 25 42 9Q35 10 31 14" />
      <path d="M9 19L1 17Q6 32 24 29Q42 32 47 17L39 19" />
    </svg>
  );
}

function MalaPortrait() {
  const id = useId();

  return (
    <figure className="relative mx-auto flex h-full w-full max-w-[470px] items-center justify-center px-2 pb-3 sm:px-4">
      <svg
        role="img"
        aria-label="Traditional Vedic Japa Mala with 108 beads"
        viewBox="0 0 440 522"
        preserveAspectRatio="xMidYMid meet"
        className="block w-full max-h-[560px] drop-shadow-[0_8px_12px_rgba(101,66,23,0.10)]"
      >
        <defs>
          <clipPath id={id}>
            <path d={arch} />
          </clipPath>

          <pattern
            id={`${id}-flowers`}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <g stroke="#BD862D" fill="none" strokeWidth=".8">
              <path d="M8 8Q2 4 8 0Q14 4 8 8Q12 2 16 8Q12 14 8 8Q14 12 8 16Q2 12 8 8Q4 14 0 8Q4 2 8 8" />
              <circle cx="8" cy="8" r="1.4" fill="#BD862D" />
            </g>
          </pattern>
        </defs>

        <g strokeLinejoin="round">
          <path d={arch} fill="#FFF8E7" stroke="#C89848" strokeWidth="34" />

          <path d={arch} fill="none" stroke="#FFF9E9" strokeWidth="31" />

          <path
            d={arch}
            fill="none"
            stroke={`url(#${id}-flowers)`}
            strokeWidth="28"
          />

          <path d={arch} fill="none" stroke="#C18D39" strokeWidth="9" />

          <path d={arch} fill="none" stroke="#FFF0BE" strokeWidth="6" />

          <image
            href={mala}
            width="467"
            height="467"
            x="-13.5"
            y="30"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${id})`}
          />

          <path d={arch} stroke="#AB7427" strokeWidth="1.5" fill="none" />
        </g>

        <path
          d="M220 2Q200 20 220 30Q240 20 220 2Z"
          stroke="#B47D2D"
          strokeWidth="1.5"
          fill="#FFF6DC"
        />

        <path d="M220 10L216 19L220 24L224 19Z" fill="#D9952D" />
      </svg>
    </figure>
  );
}

const symbols = [
  <path
    key="prayer"
    d="M12 17V4Q10 1 9 6L6 14L2 17L6 22L12 17L18 22L22 17L18 14L15 6Q14 1 12 4M9 14L10 10M15 14L14 10M4 16L8 20M20 16L16 20"
  />,

  <path
    key="focus"
    d="M12 2C15 7 19 12 12 14C5 12 10 7 12 2ZM3 14Q12 18 21 14Q19 21 12 21Q5 21 3 14ZM3 6L6 9M21 6L18 9"
  />,

  <path
    key="mantra"
    d="M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20M5 9L9 10M5 13L9 14M15 10L19 9M15 14L19 13"
  />,

  <g key="meditation">
    <circle cx="12" cy="5" r="2.5" />
    <path d="M3 15Q6 15 8 11Q12 6 16 11Q18 15 21 15M9 13L8 16L16 20Q20 22 21 19Q21 17 15 16L12 18L8 20Q4 22 3 19Q3 17 8 16M15 16V13" />
  </g>,

  <g key="mala">
    <circle
      cx="12"
      cy="10"
      r="7.5"
      strokeWidth="2.8"
      strokeDasharray=".55 2.59"
    />
    <path d="M12 17L9 22H15Z" />
  </g>,
];

export default function JapaSignificanceSection() {
  return (
    <section
      id="japa-significance"
      aria-labelledby="japa-significance-title"
      className="w-full border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Row 1: Centered Section Heading and Introduction */}
        <div className="mx-auto max-w-[850px] text-center">
          <h2
            id="japa-significance-title"
            className="font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-4xl lg:text-[42px]"
          >
            Significance of <span className="text-veda-primary">Japa</span>
            <Lotus className="ml-2 inline-block w-8 align-middle text-veda-primary sm:w-9" />
          </h2>

          <p className="mx-auto mt-4 max-w-[800px] text-[15px] leading-[1.8] text-veda-muted sm:text-base lg:text-[17px]">
            {content.significance[0]}
          </p>
        </div>

        {/* Row 2: Image Left + Significance Content Right */}
        <div className="mt-10 grid items-center gap-8 md:mt-12 md:grid-cols-2 md:gap-10 lg:gap-14 xl:gap-16">
          {/* Left: Decorative Japa Mala Image */}
          <div className="flex h-full min-h-[360px] items-center justify-center md:min-h-[440px] lg:min-h-[500px]">
            <MalaPortrait />
          </div>

          {/* Right: Traditional Significance and Benefits */}
          <div className="flex h-full flex-col justify-center">
            <h3 className="mb-5 font-serif text-[21px] font-semibold leading-tight text-veda-text sm:text-[23px] lg:text-[25px]">
              {content.significance[1]}
            </h3>

            <ul className="space-y-2.5 sm:space-y-3">
              {content.benefits.map((line, i) => (
                <li
                  key={line}
                  className="group flex items-center gap-3 rounded-xl border border-veda-border bg-veda-surface px-3 py-3 text-sm font-medium leading-relaxed text-veda-text transition-all duration-200 hover:border-veda-primary hover:shadow-[0_6px_18px_rgba(252,163,18,0.1)] sm:gap-4 sm:px-4 lg:py-3.5 lg:text-[15px]"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-veda-primary/35 bg-veda-surface-tint text-veda-primary transition-transform duration-200 group-hover:scale-105">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="size-[21px]"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {symbols[i]}
                    </svg>
                  </span>

                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
