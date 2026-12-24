import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import panditTeamImg from "../../../../assets/images/puja/puja-pandit.webp.png";

const LotusDivider = () => (
  <div
    aria-hidden="true"
    className="mx-auto mt-6 flex items-center justify-center gap-3 text-veda-primary"
  >
    <span className="h-px w-12 bg-gradient-to-r from-transparent to-veda-primary/60 sm:w-16" />
    <svg viewBox="0 0 36 24" fill="none" className="h-5 w-8 text-veda-primary">
      <path
        d="M18 3C15.8 7.6 15.8 12.6 18 17C20.2 12.6 20.2 7.6 18 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path
        d="M18 17C14.2 15.2 11.2 11.4 10.2 6.8C13.8 7.8 16.5 11.6 18 17Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M18 17C21.8 15.2 24.8 11.4 25.8 6.8C22.2 7.8 19.5 11.6 18 17Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M18 17.5C13.6 17.5 9.2 15.4 5.8 12.2C9.8 11.8 14 13.8 18 17.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M18 17.5C22.4 17.5 26.8 15.4 30.2 12.2C26.2 11.8 22 13.8 18 17.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M11 20.5H25"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
    <span className="h-px w-12 bg-gradient-to-l from-transparent to-veda-primary/60 sm:w-16" />
  </div>
);

const WhyFeatureArtwork = ({ artKey }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 80 80"
    fill="none"
    stroke="#B45309"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-14 w-14 sm:h-15 sm:w-15"
  >
    {artKey === "scope" && (
      <g>
        {/* Itemized checklist document with golden verification ticks */}
        <rect x="21" y="15" width="38" height="50" rx="5" fill="#FFF8EB" />
        <rect x="30" y="11" width="20" height="7" rx="3.5" fill="#FDC05D" />
        <path d="M29 30L32 33L37 27" stroke="#FCA312" strokeWidth="2.1" />
        <path d="M41 30H52" />
        <path d="M29 41L32 44L37 38" stroke="#FCA312" strokeWidth="2.1" />
        <path d="M41 41H52" />
        <path d="M29 52L32 55L37 49" stroke="#FCA312" strokeWidth="2.1" />
        <path d="M41 52H49" />
      </g>
    )}

    {artKey === "sankalp" && (
      <g>
        {/* Sankalpa parchment scroll & writing quill */}
        <path d="M20 22H52V56C52 60 48.5 63 44.5 63H20V22Z" fill="#FFF8EB" />
        <rect x="17" y="17" width="38" height="7" rx="3.5" fill="#FDC05D" />
        <path d="M26 32H44M26 39H44M26 46H38" stroke="#B45309" />
        <circle cx="31" cy="54" r="4" fill="#FCA312" />
        {/* Sacred quill */}
        <path
          d="M44 54L59 24C61 20 64 22 62 27L48 56L42 58L44 54Z"
          fill="#FFE6B8"
          stroke="#B45309"
        />
      </g>
    )}

    {artKey === "updates" && (
      <g>
        {/* Photo & video recording frame with live lotus / lens */}
        <rect x="14" y="22" width="42" height="36" rx="6" fill="#FFF8EB" />
        <path d="M56 32L66 26V54L56 48V32Z" fill="#FDC05D" />
        <circle cx="35" cy="40" r="10.5" fill="#FFE6B8" stroke="#FCA312" />
        <path d="M32 35.5L41 40L32 44.5V35.5Z" fill="#FCA312" stroke="#B45309" />
        <circle cx="22" cy="29" r="2" fill="#FCA312" stroke="none" />
      </g>
    )}

    {artKey === "prasad" && (
      <g>
        {/* Consecrated Prasad package with sacred ribbon & kalash seal */}
        <rect x="19" y="31" width="42" height="31" rx="4" fill="#FFF8EB" />
        <rect x="16" y="24" width="48" height="9" rx="3" fill="#FDC05D" />
        <path d="M40 24V62" stroke="#FCA312" strokeWidth="3" />
        <path d="M19 46H61" stroke="#EAD8B8" />
        <path d="M40 24C34 15 26 16 28 22C30 25 36 24 40 24Z" fill="#FFE6B8" />
        <path d="M40 24C46 15 54 16 52 22C50 25 44 24 40 24Z" fill="#FFE6B8" />
        <circle cx="40" cy="46" r="4.5" fill="#FCA312" />
      </g>
    )}
  </svg>
);

const DIFFERENTIATORS = [
  {
    number: "01",
    artKey: "scope",
    subtitle: "No Hidden Ambiguities",
    title: "Clear Itemized Scope",
    description:
      "Every ritual displays exact duration, officiating Acharya count, included samagri items, and upfront Dakshina before you book.",
  },
  {
    number: "02",
    artKey: "sankalp",
    subtitle: "Personalized Intention",
    title: "Dedicated Gotra Sankalpa",
    description:
      "Your family names, ancestral gotra, nakshatra, and specific prayer intention are formally invoked by the presiding Acharya.",
  },
  {
    number: "03",
    artKey: "updates",
    subtitle: "Transparent Coordination",
    title: "Photo & Video Updates",
    description:
      "Remote participants receive recorded Sankalp clips and timely ritual progress updates directly from the performance venue.",
  },
  {
    number: "04",
    artKey: "prasad",
    subtitle: "Home Delivery",
    title: "Sanctified Prasad Dispatch",
    description:
      "Where included in the offering, consecrated prasad, sacred raksha sutra, and bhasma are carefully packed and dispatched.",
  },
];

/**
 * SECTION 7: WHY VEDA STRUCTURE
 * Pure white section canvas showcasing one featured Kashi clarity card (40%)
 * paired with a 2x2 grid of four illustrated differentiator cards (60%).
 */
const UmbrellaWhyVeda = () => {
  return (
    <section
      id="why-veda-structure"
      aria-labelledby="why-veda-heading"
      className="relative border-b border-veda-border bg-veda-background px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10 xl:px-12"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Section Heading */}

        <header className="mx-auto max-w-[760px] text-center">
          <h2
            id="why-veda-heading"
            className="font-serif text-[26px] font-semibold leading-tight text-veda-text sm:text-[32px] lg:text-[36px]"
          >
            Why Perform Your Ritual with{" "}
            <span className="text-veda-primary">Veda Structure?</span>
          </h2>

          <p className="mx-auto mt-2 max-w-[620px] font-sans text-[13px] leading-relaxed text-veda-muted sm:text-[14px]">
            Uniting classical Sanatana Gurukul discipline with transparent,
            structured coordination for devotees in India and worldwide.
          </p>

          <div className="mt-3">
            <LotusDivider />
          </div>
        </header>


        {/* Main 2-Column Layout: ~40% Left Featured Card | ~60% Right 2x2 Grid */}
        <div className="mt-12 grid items-stretch gap-7 lg:mt-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
          {/* LEFT FEATURED CARD (~40%) */}
          <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface-tint/70 p-4 shadow-[0_8px_28px_rgba(43,36,29,0.055)] transition-all duration-300 hover:border-veda-primary hover:shadow-[0_14px_34px_rgba(252,163,18,0.12)] sm:p-5">
            {/* Double-line subtle gold inner border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-[16px] border border-veda-primary/25 transition-colors duration-300 group-hover:border-veda-primary/45"
            />

            {/* Top Wide Featured Image */}
            <div className="relative z-10 aspect-[16/10] w-full overflow-hidden rounded-t-[15px] rounded-b-xl border border-veda-border bg-veda-surface">
              <img
                src={panditTeamImg}
                alt="Traditional Vedic Acharyas performing ritual"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15"
              />
              <span className="absolute top-3.5 left-3.5 rounded-full border border-veda-secondary/65 bg-veda-text/85 px-3.5 py-1 font-sans text-[10.5px] font-bold uppercase tracking-[0.16em] text-veda-secondary backdrop-blur-xs">
                PERFORMED IN KASHI • SHASTRI EXECUTION
              </span>
            </div>

            {/* Content Area */}
            <div className="relative z-10 flex flex-1 flex-col px-2 pt-6 pb-2">
              <h3 className="font-serif text-[25px] font-bold leading-snug text-veda-text sm:text-[27px] lg:text-[28px]">
                Shastric Discipline Meets Modern Clarity
              </h3>

              <p className="mt-3 font-sans text-[14.5px] leading-relaxed text-veda-muted sm:text-[15px]">
                Whether you attend in Kashi or participate remotely with your
                family, every ceremony follows transparent scheduling, authentic
                mantra recitation, and verifiable Sankalp documentation.
              </p>

              <div className="mt-auto pt-7">
                <Link
                  to="/yagya-puja/puja/all-services"
                  className="group/btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 font-sans text-[14px] font-bold text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.3)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_24px_rgba(252,163,18,0.4)] active:scale-[0.99] sm:w-auto"
                >
                  <span>Browse All Puja Offerings</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover/btn:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </article>

          {/* RIGHT 2x2 FEATURE CARDS GRID (~60%) */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
            {DIFFERENTIATORS.map((item) => (
              <article
                key={item.number}
                className="group relative flex h-full flex-col items-center overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface-tint/60 px-6 pt-12 pb-7 text-center shadow-[0_6px_22px_rgba(43,36,29,0.045)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:bg-veda-surface hover:shadow-[0_12px_30px_rgba(252,163,18,0.13)]"
              >
                {/* Upper-Left Numbered Gold Ribbon + Top Eyebrow Label */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-5 z-10 flex h-11 w-9 items-start justify-center bg-gradient-to-b from-veda-primary to-veda-secondary pt-2 font-serif text-[14px] font-bold text-veda-text shadow-2xs"
                  style={{
                    clipPath:
                      "polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)",
                  }}
                >
                  {item.number}
                </div>

                <div className="w-full pl-11 text-left">
                  <span className="inline-block font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-veda-warning">
                    {item.subtitle}
                  </span>
                </div>

                {/* Circular Golden Illustration Frame */}
                <div className="relative z-10 mt-5 flex h-24 w-24 items-center justify-center rounded-full border-2 border-veda-secondary/75 bg-gradient-to-br from-veda-surface via-veda-surface-tint to-veda-secondary/35 p-2 shadow-[inset_0_2px_10px_rgba(252,163,18,0.12),0_4px_14px_rgba(43,36,29,0.05)] transition-transform duration-300 group-hover:scale-105">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-veda-primary/40"
                  />
                  <WhyFeatureArtwork artKey={item.artKey} />
                </div>

                {/* Centered Card Heading & Description */}
                <h3 className="mt-5 font-serif text-[20px] font-bold leading-snug text-veda-text sm:text-[22px]">
                  {item.title}
                </h3>

                <p className="mt-2.5 font-sans text-[14px] leading-relaxed text-veda-muted">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default UmbrellaWhyVeda;
