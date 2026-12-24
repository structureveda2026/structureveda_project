import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const MANDALA_SPOKES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const CornerMandala = ({ className = "" }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 240 240"
    fill="none"
    className={className}
  >
    <circle
      cx="120"
      cy="120"
      r="110"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="4 6"
    />
    <circle cx="120" cy="120" r="84" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="120" cy="120" r="56" stroke="currentColor" strokeWidth="1" />
    <circle cx="120" cy="120" r="24" stroke="currentColor" strokeWidth="1.2" />
    {MANDALA_SPOKES.map((deg) => (
      <g key={deg} transform={`rotate(${deg} 120 120)`}>
        <path
          d="M120 16 C132 48, 132 76, 120 96 C108 76, 108 48, 120 16 Z"
          stroke="currentColor"
          strokeWidth="1"
        />
      </g>
    ))}
  </svg>
);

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

const CardCornerOrnaments = () => (
  <>
    {[
      "top-2.5 left-2.5",
      "top-2.5 right-2.5 -scale-x-100",
      "bottom-2.5 left-2.5 -scale-y-100",
      "bottom-2.5 right-2.5 -scale-x-100 -scale-y-100",
    ].map((pos) => (
      <svg
        key={pos}
        aria-hidden="true"
        viewBox="0 0 28 28"
        fill="none"
        className={`pointer-events-none absolute h-6 w-6 text-veda-primary/50 transition-opacity duration-300 group-hover:text-veda-primary/85 ${pos}`}
      >
        <path
          d="M2 18V5C2 3.3 3.3 2 5 2H18"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M6 12V7.5C6 6.7 6.7 6 7.5 6H12"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.6"
          strokeLinecap="round"
        />
        <circle cx="9.5" cy="9.5" r="1.4" fill="currentColor" />
      </svg>
    ))}
  </>
);

const PurposeArtwork = ({ artKey }) => {
  const stroke = "#8A4B08";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      fill="none"
      stroke={stroke}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-14 w-14 sm:h-16 sm:w-16"
    >
      {artKey === "marriage" && (
        <g>
          {/* Twin sacred wedding garlands / rings & blooming lotus */}
          <circle cx="32" cy="37" r="14" fill="#FFF8EB" stroke="#FCA312" strokeWidth="2" />
          <circle cx="48" cy="37" r="14" fill="#FFF8EB" fillOpacity="0.82" stroke="#8A4B08" strokeWidth="1.8" />
          <path d="M40 28C36 33 36 41 40 46C44 41 44 33 40 28Z" fill="#FDC05D" />
          <path d="M40 58C35 55 29 51 28 45C33 46 37 50 40 58Z" fill="#FFE6B8" />
          <path d="M40 58C45 55 51 51 52 45C47 46 43 50 40 58Z" fill="#FFE6B8" />
          <path d="M40 60C38 53 38 48 40 44C42 48 42 53 40 60Z" fill="#FCA312" />
          <circle cx="40" cy="20" r="2.2" fill="#FCA312" stroke="none" />
        </g>
      )}

      {artKey === "wealth" && (
        <g>
          {/* Sacred Kalash with mango leaves, coconut & auspicious Lakshmi lotus */}
          <path d="M40 26C35 20 35 14 40 12C45 14 45 20 40 26Z" fill="#FCA312" />
          <path d="M31 28C27 24 26 19 29 17C33 19 35 23 36 28Z" fill="#FDC05D" />
          <path d="M49 28C53 24 54 19 51 17C47 19 45 23 44 28Z" fill="#FDC05D" />
          <path d="M31 28H49L46 34C56 41 55 57 40 59C25 57 24 41 34 34Z" fill="#FFE6B8" />
          <path d="M33 34H47" />
          <path d="M29 44Q40 48 51 44" />
          <circle cx="40" cy="49" r="3.5" fill="#FCA312" />
          <circle cx="22" cy="54" r="3.5" fill="#FDC05D" />
          <circle cx="58" cy="54" r="3.5" fill="#FDC05D" />
        </g>
      )}

      {artKey === "home" && (
        <g>
          {/* Traditional temple-crowned home with welcoming toran and glowing diya */}
          <path d="M40 15L18 33H62L40 15Z" fill="#FDC05D" />
          <path d="M40 15V10" />
          <circle cx="40" cy="9" r="2" fill="#FCA312" stroke="none" />
          <rect x="23" y="33" width="34" height="27" rx="2" fill="#FFF8EB" />
          <path d="M34 60V45C34 41.5 36.7 39 40 39C43.3 39 46 41.5 46 45V60" fill="#FFE6B8" />
          <path d="M26 36Q33 41 40 36Q47 41 54 36" stroke="#FCA312" />
          <circle cx="40" cy="25" r="3" fill="#FFF8EB" />
          <path d="M16 60H64" />
        </g>
      )}

      {artKey === "graha" && (
        <g>
          {/* Celestial Navagraha planetary mandala with radiant Surya at center */}
          <circle cx="40" cy="40" r="23" stroke="#EAD8B8" strokeDasharray="3 3" />
          <circle cx="40" cy="40" r="14" stroke="#FDC05D" />
          <circle cx="40" cy="40" r="7.5" fill="#FCA312" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="40"
              y1="29"
              x2="40"
              y2="25"
              transform={`rotate(${deg} 40 40)`}
            />
          ))}
          <circle cx="40" cy="17" r="3" fill="#FFE6B8" />
          <circle cx="60" cy="29" r="2.8" fill="#FDC05D" />
          <circle cx="56" cy="57" r="3" fill="#FFE6B8" />
          <circle cx="22" cy="53" r="3.2" fill="#FDC05D" />
          <circle cx="21" cy="26" r="2.5" fill="#FFF8EB" />
        </g>
      )}

      {artKey === "protection" && (
        <g>
          {/* Ornate Vedic protection shield with radiant emblem */}
          <path
            d="M40 15L58 22V39C58 51 49.5 60 40 64C30.5 60 22 51 22 39V22L40 15Z"
            fill="#FFF8EB"
          />
          <path
            d="M40 20L53 25V39C53 48 46.8 55 40 58.5C33.2 55 27 48 27 39V25L40 20Z"
            fill="#FFE6B8"
            stroke="#FDC05D"
          />
          <circle cx="40" cy="38" r="8.5" fill="#FCA312" />
          <path d="M40 29V47M33 38H47" stroke="#FFF8EB" strokeWidth="2" />
        </g>
      )}

      {artKey === "education" && (
        <g>
          {/* Open Vedic Grantha scripture + sacred peacock feather */}
          <path d="M18 33Q29 29 40 36Q51 29 62 33V58Q50 54 40 60Q30 54 18 58Z" fill="#FFE6B8" />
          <path d="M40 36V60" />
          <path d="M23 39Q30 37 35 41M23 45Q30 43 35 47M45 41Q50 37 57 39M45 47Q50 43 57 45" />
          {/* Peacock feather quill */}
          <path d="M47 34C50 24 56 17 61 15" stroke="#8A4B08" />
          <ellipse cx="56" cy="21" rx="5.5" ry="7.5" transform="rotate(28 56 21)" fill="#FDC05D" />
          <circle cx="56" cy="21" r="2.6" fill="#8A4B08" stroke="none" />
        </g>
      )}

      {artKey === "family" && (
        <g>
          {/* Sacred lineage Kalpavriksha tree & warm family sanctuary */}
          <circle cx="40" cy="31" r="14" fill="#FFE6B8" />
          <circle cx="28" cy="36" r="9" fill="#FFF8EB" />
          <circle cx="52" cy="36" r="9" fill="#FFF8EB" />
          <path d="M40 34V57M40 43L33 37M40 43L47 37" />
          <path d="M28 59H52" />
          <circle cx="40" cy="28" r="3" fill="#FCA312" />
          <circle cx="27" cy="35" r="2" fill="#FDC05D" stroke="none" />
          <circle cx="53" cy="35" r="2" fill="#FDC05D" stroke="none" />
        </g>
      )}

      {artKey === "spiritual" && (
        <g>
          {/* Consecrated Havan Agni kund + sacred flame + Rudraksha japa loop */}
          <path
            d="M40 43C30 43 31 30 35 24C36 30 39 30 41 18C44 26 49 29 48 37C47 41 44 43 40 43Z"
            fill="#FCA312"
          />
          <path d="M40 41C36 39 37 32 41 27C44 33 44 39 40 41Z" fill="#FFF8EB" stroke="none" />
          <path d="M25 45H55L51 54H29L25 45Z" fill="#FDC05D" />
          <path d="M31 54H49L47 59H33L31 54Z" fill="#FFE6B8" />
          <circle cx="21" cy="34" r="2" fill="#FCA312" stroke="none" />
          <circle cx="59" cy="34" r="2" fill="#FCA312" stroke="none" />
          <circle cx="40" cy="13" r="1.8" fill="#FCA312" stroke="none" />
        </g>
      )}
    </svg>
  );
};

/**
 * SECTION 6: PURPOSE-BASED DISCOVERY
 * Eight illustrated intention cards on warm cream canvas guiding devotees to verified category routes.
 */
const UmbrellaPurposeDiscovery = () => {
  const purposes = [
    {
      id: "marriage-relationships",
      artKey: "marriage",
      title: "Marriage & Relationships",
      tagline: "Vivaha & Conjugal Harmony",
      description:
        "Appeasing relational obstacles, manglik dosha, and blessing lifelong companionship.",
      link: "/yagya-puja/puja/category/marriage-family-puja",
    },
    {
      id: "wealth-prosperity",
      artKey: "wealth",
      title: "Wealth & Prosperity",
      tagline: "Lakshmi & Business Growth",
      description:
        "Consecrated rituals to remove financial blockages and invite auspicious abundance.",
      link: "/yagya-puja/puja/category/lakshmi-prosperity-puja",
    },
    {
      id: "home-family",
      artKey: "home",
      title: "Home & Family",
      tagline: "Griha Shanti & Peace",
      description:
        "Purifying household energies, vastu harmony, and cultivating familial warmth.",
      link: "/yagya-puja/homa",
    },
    {
      id: "graha-shanti",
      artKey: "graha",
      title: "Graha Shanti",
      tagline: "Planetary Equilibrium",
      description:
        "Appeasing planetary transit periods (Dasha / Sade Sati) with Shastric ahutis.",
      link: "/yagya-puja/yagya/category/navagraha-planetary-yagya",
    },
    {
      id: "protection-peace",
      artKey: "protection",
      title: "Protection & Peace",
      tagline: "Abhaya & Shielding",
      description:
        "Dissolving negativity, anxiety, and invoking divine shielding for household members.",
      link: "/yagya-puja/puja/category/durga-shakti-puja",
    },
    {
      id: "education-career",
      artKey: "education",
      title: "Education & Career",
      tagline: "Vidya & Intellect",
      description:
        "Ganesha and Saraswati invocations for sharp focus, studies, and career advancement.",
      link: "/yagya-puja/puja/category/ganesh-puja",
    },
    {
      id: "family-children",
      artKey: "family",
      title: "Family & Children",
      tagline: "Samskar & Lineage",
      description:
        "Sacred milestones, Shodasha Samskars, birthday pujas, and ancestral gratitude.",
      link: "/yagya-puja/special-puja",
    },
    {
      id: "spiritual-practice",
      artKey: "spiritual",
      title: "Spiritual Practice",
      tagline: "Sadhana & Anushthan",
      description:
        "Disciplined mantra japa commitments and devotional chanting for inner clarity.",
      link: "/yagya-puja/japa",
    },
  ];

  return (
    <section
      id="purpose-discovery"
      aria-labelledby="purpose-discovery-heading"
      className="relative overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10 xl:px-10"
    >
      {/* Subtle Corner Mandala Decorations Behind Content */}
      <CornerMandala className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 select-none text-veda-primary opacity-[0.04] sm:-top-20 sm:-left-20 sm:h-72 sm:w-72 sm:opacity-[0.08]" />
      <CornerMandala className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 select-none text-veda-primary-hover opacity-[0.04] sm:-top-20 sm:-right-20 sm:h-72 sm:w-72 sm:opacity-[0.07]" />
      <CornerMandala className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 select-none text-veda-primary-hover opacity-[0.035] sm:-bottom-24 sm:-left-20 sm:h-72 sm:w-72 sm:opacity-[0.06]" />
      <CornerMandala className="pointer-events-none absolute -bottom-24 -right-24 h-56 w-56 select-none text-veda-primary opacity-[0.035] sm:-bottom-24 sm:-right-20 sm:h-72 sm:w-72 sm:opacity-[0.065]" />

      <div className="relative z-10 mx-auto max-w-[1280px]">
        {/* Section Header */}
        <header className="mx-auto max-w-[760px] text-center">
          <h2
            id="purpose-discovery-heading"
            className="font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[42px]"
          >
            What Would You Like to{" "}
            <span className="text-veda-primary">Perform a Puja For?</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[660px] font-sans text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
            Vedic rituals are traditionally aligned with specific life
            intentions. Select your focus area below to explore prescribed
            Shastric ceremonies.
          </p>
          <LotusDivider />
        </header>

        {/* 8 Illustrated Purpose Cards Grid (4x2 Desktop, 2x4 Tablet, 1-Col Mobile) */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {purposes.map((p) => (
            <Link
              key={p.id}
              to={p.link}
              className="group relative flex flex-col items-center overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface px-5 pt-6 pb-6 text-center shadow-[0_6px_24px_rgba(43,36,29,0.045)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:shadow-[0_14px_32px_rgba(252,163,18,0.14)]"
            >
              {/* Decorative Corner Flourishes */}
              <CardCornerOrnaments />

              {/* Top Centered Category Label */}
              <span className="relative z-10 inline-block rounded-full border border-veda-border bg-veda-surface-tint px-3.5 py-1 font-sans text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#8A4B08]">
                {p.tagline}
              </span>

              {/* Large Circular Golden Illustration Frame (92px-104px) */}
              <div className="relative z-10 mt-5 flex h-[92px] w-[92px] items-center justify-center rounded-full border-2 border-veda-secondary/75 bg-gradient-to-br from-veda-surface via-veda-surface-tint to-veda-secondary/30 p-2 shadow-[inset_0_2px_10px_rgba(252,163,18,0.12),0_4px_14px_rgba(43,36,29,0.05)] transition-transform duration-300 group-hover:scale-105 sm:h-[104px] sm:w-[104px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-veda-primary/35"
                />
                <PurposeArtwork artKey={p.artKey} />
              </div>

              {/* Card Heading */}
              <h3 className="relative z-10 mt-5 font-serif text-[21px] font-bold leading-snug text-veda-text transition-colors group-hover:text-veda-primary-hover sm:text-[22px]">
                {p.title}
              </h3>

              {/* Card Description */}
              <p className="relative z-10 mt-2.5 font-sans text-[13.5px] leading-relaxed text-veda-muted sm:text-[14px]">
                {p.description}
              </p>

              {/* Centered Button CTA Pill (non-nested inside Link) */}
              <div className="relative z-10 mt-auto pt-5">
                <span className="inline-flex items-center justify-center gap-1.5 rounded-full border border-veda-border bg-veda-surface-tint px-5 py-2.5 font-sans text-[13px] font-bold text-veda-text shadow-2xs transition-all duration-300 group-hover:border-veda-primary group-hover:bg-veda-primary">
                  <span>Explore Ceremonies</span>
                  <ArrowRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UmbrellaPurposeDiscovery;
