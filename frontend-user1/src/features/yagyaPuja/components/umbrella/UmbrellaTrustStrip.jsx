import sacredKashiImg from "../../../../assets/images/Book_With_Veda_Structure/Sacred Kashi.png";
import traditionalVidhiImg from "../../../../assets/images/Book_With_Veda_Structure/Traditional Vidhi.png";
import experiencedAcharyasImg from "../../../../assets/images/Book_With_Veda_Structure/Experienced Acharyas.png";
import prasadConfirmationImg from "../../../../assets/images/Book_With_Veda_Structure/Prasad & Confirmation.png";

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

const SACRED_STANDARDS = [
  {
    number: "01",
    title: "Sacred Kashi Origin",
    subtitle: "Performed at consecrated Kashi shrines and Ganga ghats",
    image: sacredKashiImg,
    alt: "Sacred Kashi temple and ghat heritage illustration",
  },
  {
    number: "02",
    title: "Authentic Vedic Vidhi",
    subtitle: "Disciplined Shastric mantra chanting and samagri",
    image: traditionalVidhiImg,
    alt: "Authentic Vedic sacred fire ritual vidhi illustration",
  },
  {
    number: "03",
    title: "Gurukul Acharyas",
    subtitle: "Conducted by experienced Vedic practitioners",
    image: experiencedAcharyasImg,
    alt: "Experienced Vedic Acharya illustration",
  },
  {
    number: "04",
    title: "Verified Ritual Updates",
    subtitle: "Gotra Sankalp recording and completion updates",
    image: prasadConfirmationImg,
    alt: "Ritual confirmation and sacred prasad verification illustration",
  },
];

/**
 * SECTION 3: SACRED STANDARDS (UmbrellaTrustStrip)
 * Spacious four-pillar showcase on warm cream canvas with corner mandalas,
 * centered editorial heading, lotus ornament divider, and gold-framed pillar cards.
 */
const UmbrellaTrustStrip = () => {
  return (
    <section
      id="sacred-standards"
      aria-labelledby="sacred-standards-heading"
      className="relative overflow-hidden border-b border-veda-border bg-[#fffff] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20 xl:px-12"
    >
      {/* Subtle Corner Mandala Motifs */}
      <CornerMandala className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 select-none text-veda-primary opacity-[0.04] sm:-top-20 sm:-left-20 sm:h-72 sm:w-72 sm:opacity-[0.08]" />
      <CornerMandala className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 select-none text-veda-primary-hover opacity-[0.04] sm:-top-20 sm:-right-20 sm:h-72 sm:w-72 sm:opacity-[0.07]" />
      <CornerMandala className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 select-none text-veda-primary-hover opacity-[0.035] sm:-bottom-24 sm:-left-20 sm:h-72 sm:w-72 sm:opacity-[0.06]" />
      <CornerMandala className="pointer-events-none absolute -bottom-24 -right-24 h-56 w-56 select-none text-veda-primary opacity-[0.035] sm:-bottom-24 sm:-right-20 sm:h-72 sm:w-72 sm:opacity-[0.065]" />

      <div className="relative z-10 mx-auto max-w-[1280px]">
        {/* Section Heading */}
        <header className="mx-auto max-w-[740px] text-center">
          <h2
            id="sacred-standards-heading"
            className=" font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[42px]"
          >
            Built on <span className="text-veda-primary">Sacred Trust</span>{" "}
            &amp; Authentic Tradition
          </h2>

          <p className="mx-auto mt-3.5 max-w-[640px] font-sans text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
            Four core pillars ensuring every puja and yagya is performed with
            absolute Vedic fidelity.
          </p>

          <LotusDivider />
        </header>

        {/* Four Sacred Standards Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-7">
          {SACRED_STANDARDS.map((item) => (
            <article
              key={item.number}
              className="group relative flex flex-col items-center overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface px-6 pt-10 pb-8 text-center shadow-[0_8px_28px_rgba(43,36,29,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:shadow-[0_14px_34px_rgba(252,163,18,0.14)]"
            >
              {/* Inner Double-Line Gold Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-[15px] border border-veda-border/75 transition-colors duration-300 group-hover:border-veda-primary/45"
              />

              {/* Numbered Golden Corner Ribbon */}
              <div
                aria-hidden="true"
                className="absolute top-0 right-6 z-10 flex h-11 w-9 items-start justify-center bg-gradient-to-b from-veda-primary to-veda-secondary pt-2 font-serif text-[14px] font-bold tracking-wide text-veda-text shadow-2xs"
                style={{
                  clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)",
                }}
              >
                {item.number}
              </div>

              {/* Circular Golden Illustration Frame */}
              <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-2 border-veda-secondary/75 bg-gradient-to-br from-veda-surface via-veda-surface-tint to-veda-secondary/35 p-2 shadow-[inset_0_2px_10px_rgba(252,163,18,0.14),0_4px_14px_rgba(43,36,29,0.05)] transition-transform duration-300 group-hover:scale-105 sm:h-28 sm:w-28">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-veda-primary/40"
                />
                <img
                  src={item.image}
                  alt={item.alt}
                  className="relative z-10 h-14 w-14 object-contain sm:h-16 sm:w-16"
                  loading="lazy"
                />
              </div>

              {/* Card Title & Description */}
              <h3 className="relative z-10 mt-6 font-serif text-[21px] font-bold leading-snug text-veda-text sm:text-[22px]">
                {item.title}
              </h3>

              <p className="relative z-10 mt-2.5 max-w-[240px] font-sans text-[14px] leading-relaxed text-veda-muted">
                {item.subtitle}
              </p>

              {/* Bottom Decorative Gold Divider */}
              <div
                aria-hidden="true"
                className="relative z-10 mt-auto flex items-center justify-center gap-2 pt-6"
              >
                <span className="h-[1.5px] w-7 rounded-full bg-gradient-to-r from-transparent to-veda-primary/70 transition-all duration-300 group-hover:w-9" />
                <span className="h-1.5 w-1.5 rotate-45 bg-veda-primary" />
                <span className="h-[1.5px] w-7 rounded-full bg-gradient-to-l from-transparent to-veda-primary/70 transition-all duration-300 group-hover:w-9" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UmbrellaTrustStrip;
