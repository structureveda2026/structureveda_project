import { RASHI_LABELS } from "../../data/astroReportContent";

/* =========================================================
   Layered Vedic wheel artwork (pure SVG, no image assets).

   Layers, back to front (all share a 600×600 viewBox):
   1. Base       – zodiac ring with Devanagari rashi names (static)
   2. Ticks      – degree ticks, very slow clockwise rotation
   3. Nakshatras – 27 dots, very slow counter-clockwise rotation
   4. Orbit      – planets travelling on an orbit ring
   5. Kundali    – North-Indian style chart with a 2027 medallion (static)

   The kundali is decorative artwork — it is NOT a real chart.
========================================================= */

const CENTER = 300;
const GOLD = "#c5a15d";
const GOLD_LIGHT = "#e6cc93";
const NAVY = "#101a35";

const round = (value) => Number(value.toFixed(2));

/** Point on a circle. 0° is 12 o'clock, angles increase clockwise. */
const polar = (radius, degrees) => {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return [
    round(CENTER + radius * Math.cos(radians)),
    round(CENTER + radius * Math.sin(radians)),
  ];
};

const line = (r1, r2, degrees) => {
  const [x1, y1] = polar(r1, degrees);
  const [x2, y2] = polar(r2, degrees);
  return { x1, y1, x2, y2 };
};

/* ---------- Static geometry ---------- */

const SIGN_DIVIDERS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  ...line(232, 290, i * 30),
  diamond: polar(261, i * 30),
}));

const SIGN_LABELS = RASHI_LABELS.map((label, i) => ({
  id: label,
  label,
  position: polar(261, i * 30 + 15),
}));

const TICKS = Array.from({ length: 72 }, (_, i) => {
  const major = i % 6 === 0;
  return { id: i, major, ...line(major ? 205 : 213, 223, i * 5) };
});

const NAKSHATRA_DOTS = Array.from({ length: 27 }, (_, i) => ({
  id: i,
  position: polar(196, (360 / 27) * i),
}));

/* ---------- Kundali (North-Indian layout) ---------- */

const S = 98; // half side of the chart square

// House centroids, counter-clockwise from the top kite (house 1).
const HOUSES = [
  { house: 1, x: 0, y: -0.5 * S },
  { house: 2, x: -0.5 * S, y: -0.833 * S },
  { house: 3, x: -0.833 * S, y: -0.5 * S },
  { house: 4, x: -0.5 * S, y: 0 },
  { house: 5, x: -0.833 * S, y: 0.5 * S },
  { house: 6, x: -0.5 * S, y: 0.833 * S },
  { house: 7, x: 0, y: 0.5 * S },
  { house: 8, x: 0.5 * S, y: 0.833 * S },
  { house: 9, x: 0.833 * S, y: 0.5 * S },
  { house: 10, x: 0.5 * S, y: 0 },
  { house: 11, x: 0.833 * S, y: -0.5 * S },
  { house: 12, x: 0.5 * S, y: -0.833 * S },
];

// Illustrative placements only.
const SAMPLE_PLANETS = {
  1: "Ve",
  4: "Mo",
  6: "Ra",
  9: "Ju",
  10: "Su Me",
  11: "Sa",
  12: "Ke",
};

const KUNDALI_LINES = [
  `M${-S} ${-S}H${S}V${S}H${-S}Z`, // outer square
  `M${-S} ${-S}L${S} ${S}M${S} ${-S}L${-S} ${S}`, // diagonals
  `M0 ${-S}L${S} 0L0 ${S}L${-S} 0Z`, // inner diamond
].join(" ");

const AstroWheel = ({ className = "", showChart = true }) => (
  <div
    className={`relative aspect-square w-full ${className}`}
    aria-hidden="true"
  >
    {/* Soft golden halo */}
    <div className="ar-art-glow absolute -inset-[8%] rounded-full" />

    {/* 1 · Base ring + rashi names */}
    <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="arInnerDisk" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1b2a58" />
          <stop offset="100%" stopColor="#0b1330" />
        </radialGradient>
      </defs>

      <circle cx={CENTER} cy={CENTER} r="226" fill="url(#arInnerDisk)" />
      <circle
        cx={CENTER}
        cy={CENTER}
        r="261"
        fill="none"
        stroke="rgba(197,161,93,0.07)"
        strokeWidth="58"
      />
      <circle cx={CENTER} cy={CENTER} r="296" fill="none" stroke={GOLD} strokeOpacity="0.32" strokeWidth="0.8" />
      <circle cx={CENTER} cy={CENTER} r="290" fill="none" stroke={GOLD} strokeOpacity="0.8" strokeWidth="1.3" />
      <circle cx={CENTER} cy={CENTER} r="232" fill="none" stroke={GOLD} strokeOpacity="0.65" strokeWidth="1" />

      {SIGN_DIVIDERS.map(({ id, x1, y1, x2, y2, diamond }) => (
        <g key={id}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GOLD} strokeOpacity="0.45" strokeWidth="0.9" />
          <rect
            x={diamond[0] - 3.2}
            y={diamond[1] - 3.2}
            width="6.4"
            height="6.4"
            fill={GOLD}
            transform={`rotate(45 ${diamond[0]} ${diamond[1]})`}
          />
        </g>
      ))}

      {SIGN_LABELS.map(({ id, label, position }) => (
        <text
          key={id}
          x={position[0]}
          y={position[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fill={GOLD_LIGHT}
          fontSize="14.5"
          fontWeight="500"
          className="ar-deva"
        >
          {label}
        </text>
      ))}
    </svg>

    {/* 2 · Degree ticks (slow clockwise) */}
    <svg viewBox="0 0 600 600" className="ar-spin-slow absolute inset-0 h-full w-full">
      <circle cx={CENTER} cy={CENTER} r="223" fill="none" stroke={GOLD} strokeOpacity="0.4" strokeWidth="0.8" />
      {TICKS.map(({ id, major, x1, y1, x2, y2 }) => (
        <line
          key={id}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={GOLD}
          strokeOpacity={major ? 0.85 : 0.4}
          strokeWidth={major ? 1.4 : 0.8}
        />
      ))}
    </svg>

    {/* 3 · Nakshatra dots (slow counter-clockwise) */}
    <svg viewBox="0 0 600 600" className="ar-spin-reverse absolute inset-0 h-full w-full">
      <circle
        cx={CENTER}
        cy={CENTER}
        r="196"
        fill="none"
        stroke={GOLD}
        strokeOpacity="0.4"
        strokeWidth="0.8"
        strokeDasharray="2 6"
      />
      {NAKSHATRA_DOTS.map(({ id, position }) => (
        <circle
          key={id}
          cx={position[0]}
          cy={position[1]}
          r={id % 9 === 0 ? 3 : 1.8}
          fill={GOLD_LIGHT}
          fillOpacity={id % 9 === 0 ? 1 : 0.7}
        />
      ))}
    </svg>

    {/* 4 · Orbiting planets */}
    <svg viewBox="0 0 600 600" className="ar-orbit absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="arSun" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fff1c4" />
          <stop offset="55%" stopColor="#e6cc93" />
          <stop offset="100%" stopColor="#c5a15d" />
        </radialGradient>
      </defs>
      <circle cx={CENTER} cy={CENTER} r="170" fill="none" stroke={GOLD} strokeOpacity="0.28" strokeWidth="0.9" />
      <circle cx={polar(170, 38)[0]} cy={polar(170, 38)[1]} r="13" fill="rgba(230,204,147,0.18)" />
      <circle cx={polar(170, 38)[0]} cy={polar(170, 38)[1]} r="7.5" fill="url(#arSun)" />
      <circle cx={polar(170, 205)[0]} cy={polar(170, 205)[1]} r="4.8" fill="#f7f3e9" />
      <circle cx={polar(170, 292)[0]} cy={polar(170, 292)[1]} r="3.2" fill={GOLD_LIGHT} />
    </svg>

    {/* 5 · Kundali + 2027 medallion */}
    <svg viewBox="0 0 600 600" className="ar-kundali absolute inset-0 h-full w-full">
      <g transform={`translate(${CENTER} ${CENTER})`}>
        {showChart && (
          <>
        <rect
          x={-S}
          y={-S}
          width={S * 2}
          height={S * 2}
          fill="rgba(16,26,53,0.72)"
        />
        <path
          d={KUNDALI_LINES}
          fill="none"
          stroke={GOLD}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {HOUSES.map(({ house, x, y }) => (
          <text
            key={house}
            x={round(x)}
            y={round(y)}
            textAnchor="middle"
            fontSize="10"
            fill={GOLD_LIGHT}
            fillOpacity="0.9"
          >
            <tspan x={round(x)} dy={SAMPLE_PLANETS[house] ? -2 : 3}>
              {house}
            </tspan>
            {SAMPLE_PLANETS[house] && (
              <tspan x={round(x)} dy="11" fontSize="8.5" fill="#f7f3e9" fillOpacity="0.85">
                {SAMPLE_PLANETS[house]}
              </tspan>
            )}
          </text>
        ))}
          </>
        )}

        <circle r="27" fill={NAVY} stroke={GOLD} strokeWidth="1.3" />
        <circle r="22.5" fill="none" stroke={GOLD} strokeOpacity="0.55" strokeWidth="0.7" />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="14"
          fontWeight="700"
          fill={GOLD_LIGHT}
          className="ar-heading"
          style={{ letterSpacing: "0.04em" }}
        >
          2027
        </text>
      </g>
    </svg>
  </div>
);

export default AstroWheel;