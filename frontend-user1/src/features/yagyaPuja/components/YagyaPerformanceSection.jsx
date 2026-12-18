import { Info, Sparkle } from "lucide-react";

const PERFORMANCE_STEPS = [
  {
    number: "01",
    title: "Preparation",
    description:
      "The ritual space, Homa Kund, and required samagri are arranged according to the ceremony.",
  },
  {
    number: "02",
    title: "Sankalp",
    description:
      "The intention and relevant participant details are stated according to the prescribed tradition.",
  },
  {
    number: "03",
    title: "Invocation and Worship",
    description:
      "The relevant deities are invoked and worshipped through prescribed prayers and ritual offerings.",
  },
  {
    number: "04",
    title: "Agni Establishment",
    description:
      "The sacred fire is prepared and established according to the ritual procedure.",
  },
  {
    number: "05",
    title: "Mantra Recitation and Ahuti",
    description:
      "Prescribed mantras are recited while offerings are made into the sacred fire.",
  },
  {
    number: "06",
    title: "Completion",
    description:
      "The ceremony concludes with the appropriate prayers and completion rituals according to the tradition.",
  },
];

const StageIllustration = ({ index }) => {
  const common = {
    viewBox: "0 0 220 120",
    fill: "none",
    className: "relative mx-auto w-full max-w-[176px]",
    xmlns: "http://www.w3.org/2000/svg",
  };

  switch (index) {
    case 0:
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="kundGold" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#E6A45B" />
              <stop offset="1" stopColor="#A94E28" />
            </linearGradient>
            <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#FFE6A4" />
              <stop offset="1" stopColor="#C68A30" />
            </linearGradient>
          </defs>

          <path
            d="M110 9V19M75 17L81 25M145 17L139 25"
            stroke="#D9A64F"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity=".7"
          />

          <path
            d="M67 47H153L143 66H77L67 47Z"
            fill="url(#kundGold)"
            stroke="#94502B"
            strokeWidth="1.5"
          />
          <path
            d="M77 66H143L135 82H85L77 66Z"
            fill="#B96837"
            stroke="#94502B"
            strokeWidth="1.5"
          />
          <path d="M85 48H135L128 60H92L85 48Z" fill="#65361F" />
          <path d="M92 48L110 58L128 48" stroke="#E9B66B" strokeWidth="1.5" />

          <path
            d="M26 67Q43 57 60 67L55 81Q43 87 31 81L26 67Z"
            fill="url(#brass)"
            stroke="#9A6726"
            strokeWidth="1.5"
          />
          <ellipse
            cx="43"
            cy="67"
            rx="17"
            ry="6"
            fill="#F8E4B5"
            stroke="#9A6726"
            strokeWidth="1.5"
          />
          <circle cx="43" cy="65" r="4" fill="#EAAE3B" />

          <path
            d="M160 67Q177 57 194 67L189 81Q177 87 165 81L160 67Z"
            fill="url(#brass)"
            stroke="#9A6726"
            strokeWidth="1.5"
          />
          <ellipse
            cx="177"
            cy="67"
            rx="17"
            ry="6"
            fill="#F8E4B5"
            stroke="#9A6726"
            strokeWidth="1.5"
          />
          <circle cx="177" cy="64" r="4" fill="#D98B35" />

          <path
            d="M43 37Q31 48 36 58Q43 65 50 58Q55 48 43 37Z"
            fill="url(#brass)"
            stroke="#966322"
            strokeWidth="1.3"
          />
          <path d="M43 37Q34 29 42 23Q47 29 43 37Z" fill="#688D46" />
          <path d="M43 37Q50 27 53 34" stroke="#557B38" strokeWidth="2" />

          <path
            d="M174 51Q185 59 196 51Q193 64 185 64Q177 64 174 51Z"
            fill="#D99A37"
            stroke="#966322"
            strokeWidth="1.3"
          />
          <path d="M185 34Q194 44 185 52Q176 44 185 34Z" fill="#F9A52A" />
          <path d="M185 40Q190 46 185 50Q180 46 185 40Z" fill="#FFF0B3" />

          <g fill="#E9A44B">
            <circle cx="83" cy="91" r="4" />
            <circle cx="94" cy="96" r="4" />
            <circle cx="106" cy="91" r="4" />
            <circle cx="118" cy="96" r="4" />
            <circle cx="130" cy="91" r="4" />
          </g>
          <g fill="#F1C3A7">
            <circle cx="89" cy="87" r="3" />
            <circle cx="112" cy="86" r="3" />
            <circle cx="124" cy="87" r="3" />
          </g>
        </svg>
      );

    case 1:
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="scrollPaper" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#FFF9E9" />
              <stop offset="1" stopColor="#EFD7A7" />
            </linearGradient>
            <linearGradient id="scrollGold" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#F6D68B" />
              <stop offset="1" stopColor="#B8792C" />
            </linearGradient>
          </defs>

          <path
            d="M55 27Q55 19 64 19H148Q157 19 157 27V83H64Q55 83 55 75V27Z"
            fill="url(#scrollPaper)"
            stroke="#A97937"
            strokeWidth="1.6"
          />
          <path
            d="M55 27Q42 27 42 39Q42 51 55 51V27Z"
            fill="url(#scrollGold)"
            stroke="#A97937"
            strokeWidth="1.4"
          />
          <path
            d="M157 51Q170 51 170 63Q170 75 157 75V51Z"
            fill="url(#scrollGold)"
            stroke="#A97937"
            strokeWidth="1.4"
          />
          <path
            d="M75 38H137M75 48H130M75 58H138M75 68H119"
            stroke="#C39A5A"
            strokeWidth="2"
            strokeLinecap="round"
          />

          <path
            d="M177 65Q164 78 173 91Q184 101 195 91Q204 78 191 65Z"
            fill="url(#scrollGold)"
            stroke="#98652B"
            strokeWidth="1.5"
          />
          <path
            d="M176 67L184 54L192 67"
            fill="#71964B"
            stroke="#50773A"
            strokeWidth="1.5"
          />
          <path d="M184 54Q178 44 184 38Q190 45 184 54Z" fill="#71964B" />
          <path d="M171 73H197" stroke="#FBE8B7" strokeWidth="2" />

          <path
            d="M24 72Q37 65 50 72L47 91Q37 96 27 91L24 72Z"
            fill="#D9A64F"
            stroke="#966322"
            strokeWidth="1.4"
          />
          <ellipse
            cx="37"
            cy="72"
            rx="13"
            ry="5"
            fill="#F8E5BB"
            stroke="#966322"
            strokeWidth="1.3"
          />
          <path
            d="M30 66L37 57L44 66"
            stroke="#A87836"
            strokeWidth="2"
            strokeLinecap="round"
          />

          <path
            d="M32 31L35 37L41 40L35 43L32 49L29 43L23 40L29 37L32 31Z"
            fill="#E9B75D"
            opacity=".8"
          />
          <circle cx="185" cy="23" r="3" fill="#D8A044" />
        </svg>
      );

    case 2:
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="hands" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#F5C79C" />
              <stop offset="1" stopColor="#C98251" />
            </linearGradient>
            <linearGradient id="bell" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#FBE4A0" />
              <stop offset="1" stopColor="#C48B2E" />
            </linearGradient>
          </defs>

          <circle cx="110" cy="51" r="39" fill="#F9E8C5" opacity=".55" />
          <circle
            cx="110"
            cy="51"
            r="32"
            stroke="#D8B56F"
            strokeDasharray="3 5"
            opacity=".7"
          />

          <path
            d="M110 20C99 34 91 49 91 69L102 78L110 72V20Z"
            fill="url(#hands)"
            stroke="#98603B"
            strokeWidth="1.5"
          />
          <path
            d="M110 20C121 34 129 49 129 69L118 78L110 72V20Z"
            fill="#E9B384"
            stroke="#98603B"
            strokeWidth="1.5"
          />
          <path
            d="M110 20V72M101 31L106 54M119 31L114 54"
            stroke="#FBE1C1"
            strokeWidth="1.5"
            opacity=".9"
          />
          <path
            d="M92 69Q110 82 128 69L125 84Q110 94 95 84L92 69Z"
            fill="#DDA14E"
            stroke="#9D6928"
            strokeWidth="1.4"
          />
          <path d="M100 80H120" stroke="#FFE7A9" strokeWidth="2" />

          <path
            d="M39 42Q40 31 51 31Q62 31 63 42L68 67H34L39 42Z"
            fill="url(#bell)"
            stroke="#9A6926"
            strokeWidth="1.5"
          />
          <path d="M36 57H66M40 47H62" stroke="#FBE8B9" strokeWidth="1.5" />
          <circle
            cx="51"
            cy="27"
            r="5"
            fill="#D49C3B"
            stroke="#986322"
            strokeWidth="1.2"
          />
          <path
            d="M51 67V75"
            stroke="#9A6926"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M44 75H58"
            stroke="#9A6926"
            strokeWidth="2"
            strokeLinecap="round"
          />

          <path
            d="M153 69Q171 83 190 69Q185 86 171 86Q158 86 153 69Z"
            fill="#D99A37"
            stroke="#966322"
            strokeWidth="1.3"
          />
          <path d="M171 47Q182 58 171 69Q160 58 171 47Z" fill="#F9A52A" />
          <path d="M171 52Q177 59 171 66Q165 59 171 52Z" fill="#FFF0B3" />
        </svg>
      );

    case 3:
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="fireGold" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#FFD96B" />
              <stop offset=".55" stopColor="#F49A32" />
              <stop offset="1" stopColor="#B95B28" />
            </linearGradient>
            <linearGradient id="fireBrick" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#D58A4B" />
              <stop offset="1" stopColor="#884321" />
            </linearGradient>
          </defs>

          <circle cx="110" cy="53" r="43" fill="#F9E7BE" opacity=".5" />
          <circle
            cx="110"
            cy="53"
            r="34"
            stroke="#D6AD62"
            strokeDasharray="3 5"
          />

          <path
            d="M66 75H154L145 91H75L66 75Z"
            fill="url(#fireBrick)"
            stroke="#8B4C27"
            strokeWidth="1.5"
          />
          <path
            d="M76 75L86 62H134L144 75"
            fill="#A85C31"
            stroke="#884321"
            strokeWidth="1.5"
          />
          <path d="M83 82H137" stroke="#F3C17B" strokeWidth="2" />
          <path
            d="M92 72Q81 54 101 34Q99 54 110 61Q121 43 119 29Q145 56 128 73Z"
            fill="url(#fireGold)"
          />
          <path
            d="M104 70Q98 57 109 45Q110 59 117 63Q120 54 119 49Q132 68 117 74Z"
            fill="#FFF0AE"
          />
          <path d="M110 42Q104 54 110 62Q116 54 110 42Z" fill="#FFF9D9" />

          <path
            d="M40 78Q50 67 60 78Q57 89 50 89Q43 89 40 78Z"
            fill="#D8A34B"
            stroke="#9A6726"
            strokeWidth="1.2"
          />
          <path
            d="M160 78Q170 67 180 78Q177 89 170 89Q163 89 160 78Z"
            fill="#D8A34B"
            stroke="#9A6726"
            strokeWidth="1.2"
          />

          <path
            d="M110 13V23M76 24L83 31M144 24L137 31"
            stroke="#D8A34B"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 4:
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="bookPages" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#FFF9E9" />
              <stop offset="1" stopColor="#E8D2A3" />
            </linearGradient>
            <linearGradient id="bookCover" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#DDB56A" />
              <stop offset="1" stopColor="#9A632B" />
            </linearGradient>
          </defs>

          <path
            d="M110 33Q79 17 49 30V82Q80 68 110 87Q140 68 171 82V30Q140 17 110 33Z"
            fill="url(#bookPages)"
            stroke="#9D713B"
            strokeWidth="1.8"
          />
          <path
            d="M110 33V87"
            stroke="#A77A40"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M60 41Q83 33 99 43M60 53Q83 45 99 55M60 65Q83 57 99 67"
            stroke="#C5A16A"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M121 43Q144 33 160 41M121 55Q144 45 160 53M121 67Q144 57 160 65"
            stroke="#C5A16A"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          <path
            d="M35 75Q45 65 55 75L52 91Q45 96 38 91L35 75Z"
            fill="url(#bookCover)"
            stroke="#91632E"
            strokeWidth="1.3"
          />
          <ellipse
            cx="45"
            cy="75"
            rx="10"
            ry="4"
            fill="#F6E3B6"
            stroke="#91632E"
            strokeWidth="1.2"
          />

          <path
            d="M174 79Q185 68 196 79L192 94Q185 99 178 94L174 79Z"
            fill="#D6A34C"
            stroke="#91632E"
            strokeWidth="1.3"
          />
          <ellipse
            cx="185"
            cy="79"
            rx="11"
            ry="4"
            fill="#F8E7C1"
            stroke="#91632E"
            strokeWidth="1.2"
          />

          <path
            d="M27 27L31 35L39 39L31 43L27 51L23 43L15 39L23 35L27 27Z"
            fill="#E5AD4C"
          />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="completionGold" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#F5D68B" />
              <stop offset="1" stopColor="#BD7B29" />
            </linearGradient>
          </defs>

          <circle cx="110" cy="55" r="42" fill="#F9EAC9" opacity=".5" />
          <circle
            cx="110"
            cy="55"
            r="34"
            stroke="#D7B16B"
            strokeDasharray="3 5"
          />

          <path
            d="M94 42Q70 9 75 31Q77 47 99 50"
            fill="#70954A"
            stroke="#4D7536"
            strokeWidth="1.5"
          />
          <path
            d="M126 42Q150 9 145 31Q143 47 121 50"
            fill="#71964A"
            stroke="#4D7536"
            strokeWidth="1.5"
          />
          <path
            d="M104 39Q94 11 110 19Q126 11 116 39"
            fill="#85A553"
            stroke="#587A3B"
            strokeWidth="1.4"
          />

          <path
            d="M98 27Q110 15 122 27L120 48Q110 59 100 48L98 27Z"
            fill="#8A552E"
            stroke="#59351E"
            strokeWidth="1.5"
          />
          <path d="M103 31Q110 26 117 31" stroke="#C28A50" strokeWidth="1.5" />
          <circle cx="106" cy="42" r="2" fill="#4D2E1B" />
          <circle cx="114" cy="42" r="2" fill="#4D2E1B" />

          <path
            d="M80 58Q110 48 140 58L133 91Q110 106 87 91L80 58Z"
            fill="url(#completionGold)"
            stroke="#946323"
            strokeWidth="1.6"
          />
          <path d="M84 63Q110 72 136 63" stroke="#FFF0BE" strokeWidth="2" />
          <path d="M86 84Q110 94 134 84" stroke="#A76C26" strokeWidth="1.3" />
          <path d="M89 57Q110 50 131 57" stroke="#8F5F23" strokeWidth="2" />
          <path
            d="M96 54H124"
            stroke="#A46E2D"
            strokeWidth="5"
            strokeLinecap="round"
          />

          <path
            d="M31 77Q45 64 58 77Q57 92 44 94Q31 91 31 77Z"
            fill="#8B542D"
            stroke="#59351E"
            strokeWidth="1.5"
          />
          <path
            d="M36 78Q44 70 53 78Q52 87 44 88Q36 87 36 78Z"
            fill="#FFF8E9"
          />
          <path d="M38 80Q44 76 50 80" stroke="#E6D5B7" strokeWidth="1.3" />

          <path
            d="M169 84Q156 71 169 61Q181 72 169 84Z"
            fill="#E9A1B2"
            stroke="#B96783"
            strokeWidth="1.2"
          />
          <path
            d="M169 84Q152 85 154 70Q166 70 169 84Z"
            fill="#F2B9C4"
            stroke="#B96783"
            strokeWidth="1.2"
          />
          <path
            d="M169 84Q186 85 184 70Q172 70 169 84Z"
            fill="#F2B9C4"
            stroke="#B96783"
            strokeWidth="1.2"
          />
          <path
            d="M157 88H181"
            stroke="#B96783"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          <path
            d="M44 25L47 31L53 34L47 37L44 43L41 37L35 34L41 31L44 25Z"
            fill="#E5B052"
          />
          <circle cx="178" cy="30" r="3" fill="#D8A044" />
        </svg>
      );
  }
};

const Lotus = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 52 32"
    className="w-8"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinejoin="round"
  >
    <path d="M26 29Q10 18 26 2Q42 18 26 29Z" fill="#FDE4A6" />
    <path d="M19 13Q14 9 8 9Q8 24 26 29Q44 24 44 9Q38 9 33 13" />
    <path d="M10 18L2 17Q7 32 26 29Q45 32 50 17L42 18" />
  </svg>
);

function CornerMandala({ className = "" }) {
  return (
    <svg
      viewBox="0 0 180 180"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <circle
        cx="90"
        cy="90"
        r="76"
        stroke="#C98B2B"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <circle cx="90" cy="90" r="56" stroke="#C98B2B" strokeWidth="1" />
      <circle cx="90" cy="90" r="34" stroke="#C98B2B" strokeWidth="1" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <path
          key={deg}
          d="M90 14 Q99 35 90 54 Q81 35 90 14 Z"
          stroke="#C98B2B"
          strokeWidth="0.9"
          transform={`rotate(${deg} 90 90)`}
        />
      ))}
      <circle cx="90" cy="90" r="10" stroke="#C98B2B" strokeWidth="1.2" />
    </svg>
  );
}

const StageArrow = ({ upward }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 100 96"
    preserveAspectRatio="none"
    className={`pointer-events-none absolute left-[78%] top-[108px] z-10 hidden h-24 w-[calc(44%+1.25rem)] overflow-visible text-veda-primary xl:block ${upward ? "-translate-y-24 -scale-y-100" : ""}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M0 0C24 0 38 27 50 48" opacity=".46" />
    <path d="M50 48C65 65 77 92 98 96M91 85L98 96L86 100" />
  </svg>
);

const YagyaPerformanceSection = () => {
  return (
    <section
      id="how-yagya-is-performed"
      className="relative overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10 xl:px-12"
    >
      <CornerMandala className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 opacity-[0.14]" />
      <CornerMandala className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 opacity-[0.12]" />

      <div className="relative z-10 mx-auto w-full max-w-[1280px]">
        {/* Header */}
        <div className="mb-10 text-center lg:mb-14">
          <h2 className="font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-[38px] lg:text-[42px]">
            How a Yagya Is <span className="text-veda-primary">Performed</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[610px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            The exact procedure varies according to the type of Yagya, the
            deity, the Vedic tradition, and the prescribed ritual.
          </p>

          <div
            aria-hidden="true"
            className="mt-5 flex items-center justify-center gap-2 text-veda-primary"
          >
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#D4AD63]" />
            <span className="size-1.5 rotate-45 border border-[#C7933B]" />
            <Lotus />
            <span className="size-1.5 rotate-45 border border-[#C7933B]" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#D4AD63]" />
          </div>
        </div>

        {/* Staggered timeline */}
        <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 xl:items-start xl:pb-24">
          {PERFORMANCE_STEPS.map((item, index) => (
            <li key={item.number} className="relative xl:even:translate-y-24">
              <article className="flex h-full flex-col items-center rounded-[18px] border border-[#E2C892] bg-gradient-to-b from-[#FFFDF8] to-[#FBF3E5] px-4 pb-5 pt-4 text-center shadow-[0_9px_20px_rgba(92,58,18,0.12)] xl:h-auto xl:min-h-[300px] xl:px-3">
                <span className="rounded-full border border-[#EAD5A5] bg-[#FFF6E3] px-2.5 py-1 text-[10px] font-bold uppercase text-[#A66B16]">
                  Step {item.number} &nbsp;·&nbsp; Stage {item.number} of{" "}
                  {String(PERFORMANCE_STEPS.length).padStart(2, "0")}
                </span>

                <div
                  aria-hidden="true"
                  className="relative my-3 flex h-28 w-full items-center justify-center"
                >
                  <span className="absolute size-28 rounded-full bg-[#FAF0DA]" />
                  <StageIllustration index={index} />
                </div>

                <h3 className="text-balance font-serif text-[19px] font-semibold leading-tight text-veda-text xl:text-[18px]">
                  {item.number}. {item.title}
                </h3>
                <p className="mt-2 max-w-[34ch] text-[13px] leading-relaxed text-veda-muted xl:leading-snug">
                  {item.description}
                </p>
              </article>

              {index < PERFORMANCE_STEPS.length - 1 && (
                <StageArrow upward={index % 2 === 1} />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default YagyaPerformanceSection;
