import { useState } from "react";
import { Link } from "react-router-dom";
import content from "../../data/japaLanding.json";
import JapaSection from "./JapaSection";
import { ArrowRight, Check } from "lucide-react";
import kashi from "../../../../assets/images/puja-kashi.jpg";

function ParticipationIcon({ mode }) {
  return (
    <span
      aria-hidden="true"
      className="my-3 flex w-full items-center justify-center gap-2 text-veda-primary"
    >
      <span className="h-px max-w-16 flex-1 bg-gradient-to-r from-transparent to-veda-border" />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 88"
        className="h-20 w-auto motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle
          cx="50"
          cy="44"
          r="39"
          fill="white"
          stroke="#EAD8B8"
          strokeWidth="1"
        />
        <circle
          cx="50"
          cy="44"
          r="34"
          fill="#FFF8EB"
          stroke="#FDC05D"
          strokeDasharray="1 5"
          strokeWidth="1"
        />
        <path
          d="M10 29l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM89 47l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"
          fill="#FCA312"
          stroke="white"
          strokeWidth="1"
        />

        {mode === "Individual" && (
          <g>
            <circle cx="50" cy="30" r="8" fill="#FDC05D" />
            <path d="M33 53q2-12 17-12t17 12" fill="white" />
            <path
              d="M50 66Q30 65 28 49q14 0 22 17Q58 49 72 49 70 65 50 66Z"
              fill="#FDC05D"
            />
            <path d="M50 66Q36 55 50 43 64 55 50 66Z" fill="white" />
          </g>
        )}
        {mode === "Family" && (
          <g>
            <circle cx="38" cy="33" r="7" fill="#FDC05D" />
            <circle cx="62" cy="33" r="7" fill="#FDC05D" />
            <path
              d="M27 57v-5a11 11 0 0 1 22 0h2a11 11 0 0 1 22 0v5Z"
              fill="white"
            />
            <circle cx="50" cy="47" r="6" fill="#FDC05D" />
            <path d="M39 64a11 11 0 0 1 22 0Z" fill="#FDC05D" />
          </g>
        )}
        {mode === "Group" && (
          <g>
            <circle cx="34" cy="38" r="6" fill="#FDC05D" />
            <circle cx="66" cy="38" r="6" fill="#FDC05D" />
            <path
              d="M25 58v-4a9 9 0 0 1 18 0v4ZM57 58v-4a9 9 0 0 1 18 0v4Z"
              fill="white"
            />
            <circle cx="50" cy="31" r="8" fill="#FDC05D" />
            <path d="M38 63V52a12 12 0 0 1 24 0v11Z" fill="#FDC05D" />
            <path d="M50 60q-8-3 0-13 8 10 0 13Z" fill="white" />
          </g>
        )}
      </svg>
      <span className="h-px max-w-16 flex-1 bg-gradient-to-l from-transparent to-veda-border" />
    </span>
  );
}

export default function JapaParticipationSection() {
  const [selected, setSelected] = useState(null);
  return (
    <>
      <JapaSection
        id="participate-in-japa"
        tint
        title="Participate in"
        accent={<span className="text-veda-primary">Japa</span>}
        intro="Select a participation mode based on your personal Sankalp and devotional practice."
      >
        <fieldset className="grid min-w-0 auto-rows-fr gap-5 md:grid-cols-4 lg:grid-cols-3 lg:gap-6">
          <legend className="sr-only">Japa participation mode</legend>
          {content.participation.map(({ title, description }, i) => {
            const mode = title.split(" ")[0];
            return (
              <label
                key={title}
                className="group relative flex cursor-pointer md:col-span-2 md:last:col-start-2 lg:col-span-1 lg:last:col-start-auto"
              >
                <input
                  className="peer sr-only"
                  type="radio"
                  name="japa-participation"
                  value={mode}
                  checked={selected === mode}
                  onChange={() => setSelected(mode)}
                  aria-label={title}
                  aria-describedby={`japa-mode-${i}`}
                />
                <span
                  className={`flex w-full flex-col items-center rounded-2xl border bg-veda-surface px-5 pb-5 pt-6 text-center shadow-[0_4px_18px_rgba(43,36,29,0.06)] transition duration-200 group-hover:border-veda-primary group-hover:shadow-[0_12px_28px_rgba(252,163,18,0.14)] peer-checked:border-veda-primary peer-checked:ring-1 peer-checked:ring-veda-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-veda-focus motion-safe:group-hover:-translate-y-1 xl:px-8 ${i === 1 ? "border-veda-primary/70" : "border-veda-border"}`}
                >
                  <span className="rounded-full border border-veda-border bg-veda-surface-tint px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-veda-primary-hover">
                    {String(i + 1).padStart(2, "0")} &middot; {mode}
                  </span>
                  <ParticipationIcon mode={mode} />
                  <span
                    role="heading"
                    aria-level={3}
                    className="font-serif text-[22px] sm:text-[24px] xl:text-[26px] font-bold leading-tight text-veda-text"
                  >
                    {title}
                  </span>
                  <span
                    id={`japa-mode-${i}`}
                    className="mb-6 mt-2 max-w-xs text-pretty text-[15px] leading-relaxed text-veda-muted"
                  >
                    {description}
                  </span>
                  <span className="mt-auto flex w-full items-center justify-center gap-2 border-t border-veda-border pt-4 text-sm font-bold text-veda-primary-hover transition-colors group-hover:text-veda-primary">
                    {selected === mode ? (
                      <>
                        Selected {mode} <Check size={17} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Select {mode}{" "}
                        <ArrowRight
                          size={17}
                          aria-hidden="true"
                          className="transition-transform motion-safe:group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>
        <Link
          to="/yagya-puja/japa/all"
          className="group mx-auto mt-7 flex w-fit items-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-sm font-bold text-veda-text shadow-[0_4px_16px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover hover:shadow-[0_6px_22px_rgba(252,163,18,0.38)] focus-visible:outline-offset-4 sm:mt-9"
        >
          Choose Your Japa{" "}
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform motion-safe:group-hover:translate-x-1"
          />
        </Link>
      </JapaSection>
      <JapaSection>
        <div className="grid items-center gap-7 md:grid-cols-[3fr_2fr] lg:gap-16">
          <div className="space-y-3 text-[15px] leading-7 text-veda-muted">
            <h2 className="mb-5 font-serif text-4xl font-semibold text-veda-text lg:text-[40px]">
              Online Japa{" "}
              <span className="text-veda-primary">Participation</span>
            </h2>
            {content.online.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <img
            src={kashi}
            alt="Temple in Kashi"
            loading="lazy"
            className="h-52 w-full rounded-2xl rounded-tr-[110px] object-cover md:h-72"
          />
        </div>
      </JapaSection>
    </>
  );
}
