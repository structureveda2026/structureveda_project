import content from "../../data/japaLanding.json";
import JapaSection from "./JapaSection";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import japa from "../../../../assets/images/japa-anushthan-planner.jpg";
import puja from "../../../../assets/images/puja-ganesh.jpg";
import yagya from "../../../../assets/images/yagya_sacred_fire_card.jpg";

function Scripture() {
  return (
    <g fill="#fff9dc">
      <path
        d="M20 53Q42 49 60 59Q78 49 100 53V94Q77 90 60 98Q43 90 20 94Z"
        fill="#c97a24"
      />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(120 0) scale(-1 1)" : undefined}>
          <path d="M60 94Q46 86 24 89V47Q45 44 60 53Z" />
          <path
            d="M30 55q12-2 23 3m-23 4q12-2 23 3m-23 4q12-2 23 3m-23 4q12-2 18 1"
            stroke="#c38a40"
            strokeWidth="1.5"
          />
        </g>
      ))}
    </g>
  );
}

const benefits = [
  [
    "Authentic Kashi Tradition",
    <g key="kashi">
      <circle cx="80" cy="36" r="15" fill="#ffc552" stroke="none" />
      <path d="M45 25V9l18 5-18 5" fill="#e86a16" />
      {[
        [45, 0, 1],
        [78, 27, 0.62],
        [19, 40, 0.45],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-16 60Q-12 39 0 24Q12 39 16 60Z" fill="#efa137" />
          <path d="M-5 59L0 30 5 59M-9 42H9M-12 50H12" />
          <path d="M-20 58H20V64H-20ZM-16 64H16V82H-16Z" fill="#fff2bb" />
          <path d="M-6 82V73Q0 63 6 73V82" fill="#984717" />
        </g>
      ))}
      <path d="M9 82H94M14 87H87M20 92H78M32 99q7 3 14 0t14 0t14 0M47 105h21" />
      <path d="M75 79q21 5 34-4l-8 11H84Z" fill="#ea8123" />
    </g>,
  ],
  [
    "Complete Clarity",
    <g key="clarity">
      <Scripture />
      <path d="M80 57l21 23" strokeWidth="9" />
      <path d="M80 57l21 23" stroke="#ee9224" strokeWidth="5" />
      <circle cx="66" cy="43" r="22" fill="#ffc14c" />
      <circle cx="66" cy="43" r="17" fill="#fff8de" />
      <path d="M56 44l7 7 13-16" strokeWidth="4" stroke="#d56b16" />
    </g>,
  ],
  [
    "Flexible Options",
    <g key="family">
      {[
        [32, 0, 1],
        [88, 0, 1],
        [60, 28, 0.72],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            d="M-22 79Q-21 52 0 52T22 79Z"
            fill={x === 88 ? "#db5c29" : "#ffbc43"}
          />
          <circle cy="38" r="14" fill="#ffdb9f" />
          <path
            d="M-14 38Q-15 20 0 21T14 38Q6 36 2 29Q-5 36-14 38Z"
            fill="#85431e"
          />
          <path d="M0 38v4" stroke="#e34919" />
          <path d="M-11 73L0 57 11 73 0 79ZM0 57V79" fill="#fff3cc" />
        </g>
      ))}
      <path d="M37 88H83L75 100H45Z" fill="#e68b2b" />
      <path
        d="M52 88Q45 80 54 72L56 78Q63 72 60 63Q78 80 68 88Z"
        fill="#ffab21"
      />
    </g>,
  ],
  [
    "Global Accessibility",
    <g key="world">
      <circle cx="51" cy="54" r="37" fill="#fff0b3" />
      <ellipse cx="51" cy="54" rx="18" ry="37" />
      <path d="M14 54h74M51 17v74M21 33q30 15 60 0M21 75q30-15 60 0" />
      <rect x="56" y="51" width="47" height="44" rx="6" fill="#fffaf0" />
      <path d="M56 64H103V56Q103 51 97 51H62Q56 51 56 56Z" fill="#ff9c25" />
      <path d="M66 46v10M93 46v10M69 78l7 7 13-14" strokeWidth="3.5" />
    </g>,
  ],
  [
    "Personalized Sankalp",
    <g key="sankalp">
      <path d="M45 24H92Q99 24 99 31V84H45Z" fill="#fff6d7" />
      <path
        d="M45 24H92q-6 0-6 11H39Q39 24 45 24ZM53 82h51q0 10-8 10H53Z"
        fill="#f9bf59"
      />
      <path d="M66 45h24M67 52h23M69 59h21M72 73q6-14 7-5t11-2" />
      <path d="M24 57Q15 40 38 25Q58 41 50 57" fill="#cc7834" />
      <path
        d="M36 63Q17 63 10 45Q30 44 36 63Q50 42 65 44Q60 62 36 63Z"
        fill="#9aa343"
      />
      <path
        d="M20 60H55Q50 64 56 70Q68 81 51 94H24Q7 81 19 70Q25 65 20 60Z"
        fill="#ffc04e"
      />
      <path d="M17 59H58M19 68H56M23 94H52" strokeWidth="4" />
      <path d="M37 73l6 7-6 7-6-7Z" fill="#d94e19" />
    </g>,
  ],
  [
    "100% Transparency",
    <g key="shield">
      <Scripture />
      <path
        d="M60 14Q73 24 89 25V45Q89 65 60 80Q31 65 31 45V25Q47 24 60 14Z"
        fill="#f5a528"
      />
      <path
        d="M60 22Q72 30 82 31V45Q82 62 60 72Q38 62 38 45V31Q49 30 60 22Z"
        fill="#fff8d6"
      />
      <path
        d="M46 40l3 3 6-7M46 52l3 3 6-7M60 40h13M60 52h13"
        strokeWidth="3"
      />
    </g>,
  ],
];

function Corner({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="-110 -110 220 220"
      className={`pointer-events-none absolute w-72 text-veda-warning opacity-[0.08] lg:w-[28rem] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth=".7"
    >
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 22.5})`}
          d="M0 24Q-26 55 0 100Q26 55 0 24ZM0 44Q-13 61 0 87Q13 61 0 44Z"
        />
      ))}
      <circle r="24" />
      <circle r="102" />
      <circle r="106" strokeDasharray="1 3" />
    </svg>
  );
}

const images = [japa, puja, yagya];

export default function JapaArrangementsSection() {
  return (
    <>
      <section
        id="japa-advantage"
        aria-labelledby="advantage-title"
        className="relative isolate overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 xl:px-12"
      >
        <Corner className="-left-32 -top-32 lg:-left-52 lg:-top-52" />
        <Corner className="-bottom-32 -right-32 lg:-bottom-52 lg:-right-52" />
        <div className="relative mx-auto max-w-[1280px]">
          <header className="mb-8 text-center sm:mb-10">
            <p className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-veda-warning sm:text-xs">
              <span className="size-1.5 rotate-45 border border-current" />
              The Veda Structure Advantage
              <span className="size-1.5 rotate-45 border border-current" />
            </p>
            <h2
              id="advantage-title"
              className="mt-3 text-balance font-serif text-[29px] font-semibold leading-tight sm:text-4xl lg:text-[40px]"
            >
              Why Participate Through{" "}
              <span className="text-veda-primary">Veda Structure?</span>
            </h2>
            <div
              aria-hidden="true"
              className="my-3 flex items-center justify-center gap-2 text-veda-primary"
            >
              <span className="h-px w-16 bg-gradient-to-l from-current to-transparent" />
              <svg
                viewBox="0 0 40 22"
                className="w-9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M20 20Q7 11 20 1Q33 11 20 20ZM20 20Q4 20 2 7Q14 7 20 20Q26 7 38 7Q36 20 20 20Z" />
              </svg>
              <span className="h-px w-16 bg-gradient-to-r from-current to-transparent" />
            </div>
            <p className="mx-auto max-w-2xl text-balance text-[15px] leading-relaxed text-veda-muted">
              Connecting devotees worldwide with authentic, transparent Vedic
              rituals and traditional sacred practices in Kashi.
            </p>
          </header>
          <ul className="grid auto-rows-fr gap-5 md:grid-cols-2 lg:grid-cols-3 xl:gap-6">
            {content.reasons.map((line, i) => {
              const [label, illustration] = benefits[i];
              return (
                <li
                  key={line}
                  className="relative flex flex-col items-center rounded-[56px_56px_18px_18px] border border-[#e6bc76] bg-white px-5 pb-6 pt-5 text-center shadow-[0_5px_15px_rgba(130,77,12,.06)] transition duration-300 hover:border-veda-primary hover:shadow-md motion-safe:hover:-translate-y-1"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1 rounded-[51px_51px_14px_14px] border border-[#f6e6c9]"
                  />
                  <span className="absolute right-6 top-5 grid size-9 place-items-center rounded-full border border-[#dba64c] bg-veda-surface-tint font-serif text-lg font-bold text-[#975311]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="mb-4 rounded-full border border-[#efc780] p-1">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 120 120"
                      className="size-28 rounded-full bg-gradient-to-b from-[#fff5da] to-[#ffe09a] xl:size-32"
                      stroke="#934914"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    >
                      <circle
                        cx="60"
                        cy="60"
                        r="56"
                        stroke="#d19334"
                        strokeWidth="1"
                        strokeDasharray="1 5"
                      />
                      {illustration}
                    </svg>
                  </div>
                  <h3 className="my-auto max-w-[340px] text-balance font-serif text-[21px] font-bold leading-tight text-veda-text xl:text-[23px]">
                    {line}
                  </h3>
                  <p className="mt-4 flex items-center gap-2 text-[13px] font-semibold text-veda-warning">
                    <span className="h-px w-5 bg-veda-border" />
                    {label}
                    <span className="h-px w-5 bg-veda-border" />
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <JapaSection tint title="Japa vs Puja vs" accent="Yagya">
        <div className="grid gap-6 md:grid-cols-3">
          {content.comparison.map(({ title, description }, i) => (
            <Link
              key={title}
              to={
                i === 0
                  ? "/yagya-puja/japa/all"
                  : "/yagya-puja/" + title.toLowerCase()
              }
              className="flex flex-col overflow-hidden rounded-2xl border border-veda-border bg-white hover:border-veda-primary"
            >
              <img
                src={images[i]}
                alt=""
                loading="lazy"
                className="h-40 w-full object-cover"
              />
              <h3 className="mx-5 mt-4 font-serif text-2xl font-bold">
                {title}
              </h3>
              <p className="mx-5 mt-1 flex-1 text-sm leading-relaxed text-veda-muted">
                {description}
              </p>
              <span className="m-5 flex items-center gap-2 text-sm font-bold text-veda-warning">
                Explore {title} <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-center text-sm leading-relaxed text-veda-muted">
          {content.comparisonNote}
        </p>
      </JapaSection>
    </>
  );
}
