import {
  Sun,
  Flower2,
  BookOpen,
  HandHeart,
  Package,
  Sparkles,
} from "lucide-react";
const steps = [
  [
    Package,
    "Preparation",
    "The priest prepares the Homa Kund and sets out the prescribed offerings.",
  ],
  [
    HandHeart,
    "Sankalp",
    "The opening prayer names the devotee and the intention for the ceremony.",
  ],
  [
    Flower2,
    "Invocation",
    "Prayers invoke the deity associated with the chosen Homa.",
  ],
  [
    Sun,
    "Agni establishment",
    "The priest kindles the sacred fire in the prepared Kund.",
  ],
  [
    BookOpen,
    "Mantra & Ahuti",
    "The priest recites the mantras and offers the prescribed materials into Agni.",
  ],
  [
    Sparkles,
    "Completion",
    "Closing prayers conclude the ceremony, with Purnahuti where prescribed.",
  ],
];
function LotusMark({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 48"
      className={className}
      fill="#ffdf98"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M32 39Q13 43 2 16Q24 15 32 39Q41 15 62 16Q51 43 32 39Z" />
      <path
        fill="#ffedc7"
        d="M32 39Q10 34 14 6Q30 12 32 39Q34 12 50 6Q54 34 32 39Z"
      />
      <path d="M32 39Q14 23 32 2Q50 23 32 39Q32 45 24 47Q18 42 16 37M32 39Q32 45 40 47Q46 42 48 37" />
    </svg>
  );
}
function CornerFlower({ className }) {
  return (
    <svg
      aria-hidden="true"
      className={
        "pointer-events-none absolute size-[34vw] max-w-[540px] text-[#bb7823] opacity-[.17] " +
        className
      }
      viewBox="-150 -150 300 300"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
    >
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 22.5 + ")"}>
          <path d="M0 -73Q-38 -101 0 -146Q38 -101 0 -73ZM0 -82Q-28 -103 0 -136Q28 -103 0 -82ZM0 -95Q-11 -110 0 -121Q11 -110 0 -95Z" />
          <circle cy="-89" r="2" />
          <path d="M0 -20Q-16 -37 0 -58Q16 -37 0 -20ZM0 -30Q-6 -40 0 -48Q6 -40 0 -30Z" />
        </g>
      ))}
      {[17, 21, 59, 63, 72, 75].map((r) => (
        <circle key={r} r={r} />
      ))}
      <circle r="67" strokeWidth="2" strokeDasharray="1 4" />
    </svg>
  );
}
function RitualMark({ index }) {
  if (index === 2) return <LotusMark className="w-[72%] text-[#985517]" />;
  const flame = (
    <>
      <path
        fill="#f39b2a"
        d="M32 42C13 41 17 25 23 19Q25 25 27 24Q33 15 29 5Q43 12 41 25L45 19C52 32 44 42 32 42Z"
      />
      <path fill="#fff3be" d="M32 42Q21 38 29 28L31 31L35 21Q45 38 32 42Z" />
    </>
  );
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="w-[73%]"
      fill="#f6bd62"
      stroke="#945115"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {index === 0 && (
        <>
          <path d="M4 36L32 25L60 36V43L32 55L4 43ZM4 36L32 48L60 36M32 48V55" />
          <path
            fill="#ffe5ac"
            d="M10 27L32 18L54 27V35L32 44L10 35ZM10 27L32 36L54 27M32 36V44"
          />
          <g transform="translate(13 0) scale(.6 .74)">{flame}</g>
          <path d="M2 49H17Q10 63 2 49ZM47 50H62Q55 64 47 50Z" />
        </>
      )}
      {index === 1 && (
        <>
          <path
            fill="#ffe2a6"
            d="M8 43L20 34Q24 31 39 35Q46 39 36 41L30 41L41 41L54 31Q61 28 59 35L41 51Q37 54 18 51L13 55Z"
          />
          <path d="M2 43L10 39L20 55L12 60Z" />
          <path d="M18 22H51Q46 42 18 22Z" />
          <ellipse cx="34.5" cy="22" rx="16.5" ry="4" fill="#fff1ce" />
          <path d="M35 23Q37 8 50 3Q48 16 35 23Z" fill="#b9c6b6" />
        </>
      )}
      {index === 3 && (
        <>
          {flame}
          <path d="M8 38L57 52L54 60L6 46ZM7 53L55 38L58 46L10 61Z" />
          <ellipse cx="9" cy="57" rx="3" ry="4" />
        </>
      )}
      {index === 4 && (
        <>
          <path d="M3 18L32 23L61 18V53L32 58L3 53Z" />
          <path
            fill="#fff1cc"
            d="M7 12Q22 11 32 18Q42 11 57 12V49Q40 48 32 54Q24 48 7 49ZM32 18V54"
          />
          {[22, 29, 36, 43].map((y) => (
            <path
              key={y}
              transform={"translate(0 " + y + ")"}
              d="M12 0Q20 0 27 3M37 3Q44 0 52 0"
            />
          ))}
          <path d="M43 24L58 4Q63 2 61 7L46 26Z" />
          <ellipse cx="43" cy="26" rx="5" ry="3" />
        </>
      )}
      {index === 5 && (
        <>
          <g transform="translate(7 -1) scale(.78)">{flame}</g>
          <path d="M2 38H24Q13 54 2 38ZM40 38H62Q51 54 40 38ZM16 49H48Q32 70 16 49Z" />
          <path
            fill="#fff0ba"
            d="M22 49L32 35L42 49ZM6 38L13 30L20 38ZM44 38L51 30L58 38ZM10 8V18M5 13H15M53 4V16M47 10H59"
          />
        </>
      )}
    </svg>
  );
}
export default function Process() {
  return (
    <section
      id="homa-process"
      aria-labelledby="homa-steps-title"
      className="relative isolate scroll-mt-44 overflow-hidden border-b border-veda-border bg-[radial-gradient(ellipse_at_top,#fffdf8,#fbf5e7)] px-5 py-12 text-center sm:px-8 lg:px-12 lg:py-14"
    >
      <CornerFlower className="-left-[2%] top-0 -translate-x-1/2 -translate-y-1/2" />
      <CornerFlower className="right-0 top-0 translate-x-1/2 -translate-y-1/2" />
      <CornerFlower className="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />
      <div className="relative mx-auto max-w-[1280px]">
        <h2
          id="homa-steps-title"
          className="font-serif text-[30px] font-bold leading-tight sm:text-4xl lg:text-[40px]"
        >
          How Homa Is <span className="text-veda-primary">Performed</span>
        </h2>
        <p className="mx-auto mt-3 max-w-3xl text-[15px] leading-relaxed text-veda-muted">
          Follow the six stages of a traditional Homa, from preparing the sacred
          fire to the closing prayers.
        </p>
        <div
          aria-hidden="true"
          className="mt-4 flex items-center justify-center gap-2 text-[#c58835]"
        >
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-current" />
          <LotusMark className="w-7" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-current" />
        </div>
        <ol className="mt-10 grid gap-x-4 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {steps.map(([Icon, title, text], i) => (
            <li
              key={title}
              className="relative flex flex-col items-center rounded-2xl border border-[#d9a252] bg-gradient-to-b from-white to-[#fffaf0] px-4 pb-5 pt-7 shadow-[0_9px_20px_#7443101a] before:pointer-events-none before:absolute before:inset-1 before:rounded-xl before:border before:border-[#eed4a7]"
            >
              <span className="absolute top-0 -translate-y-1/2 rounded-full border border-[#dba353] bg-[#fff0d2] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#96520f]">
                Step 0{i + 1}
              </span>
              <div className="grid size-20 place-items-center rounded-full border-4 border-[#fff9ed] bg-[radial-gradient(circle,#fff8db_10%,#ffcf78_75%)] shadow-[0_7px_16px_#a35a1238] ring-2 ring-[#df9e40]">
                <RitualMark index={i} />
              </div>
              {i < 5 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[calc(50%+42px)] top-[52px] z-10 hidden h-9 w-[calc(100%-66px)] items-center justify-center xl:flex"
                >
                  <svg
                    viewBox="0 0 120 36"
                    preserveAspectRatio="none"
                    className="absolute inset-0 size-full"
                    fill="none"
                    stroke="#d69a42"
                    strokeWidth="1.6"
                  >
                    <path d="M0 18Q30 35 60 18T118 15M110 7L118 15L108 18" />
                  </svg>
                  <LotusMark className="relative w-6 text-[#bd7c26]" />
                </div>
              )}
              <h3 className="mt-4 font-serif text-xl font-bold leading-tight xl:text-[19px]">
                {title}
              </h3>
              <p className="mb-4 mt-2 text-pretty text-sm leading-relaxed text-veda-muted">
                {text}
              </p>
              <div
                aria-hidden="true"
                className="mt-auto flex items-center gap-2 text-[#b57824]"
              >
                <span className="h-px w-9 bg-gradient-to-r from-transparent to-[#ddb87c]" />
                <Icon size={17} strokeWidth={1.4} />
                <span className="h-px w-9 bg-gradient-to-l from-transparent to-[#ddb87c]" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
