/**
 * Jharokha-style arch scene for the About section:
 * sun and moon above a kundali, planets on a ring, rooted in a lotus.
 * Pure SVG (400×480) — no raster assets.
 */
const ARCH = "M40 470V232C40 150 112 72 200 26C288 72 360 150 360 232V470Z";
const ARCH_INNER = "M58 470V236C58 160 124 90 200 50C276 90 342 160 342 236V470Z";

const CX = 200;
const CY = 268;

const point = (radius, degrees) => {
  const a = ((degrees - 90) * Math.PI) / 180;
  return [
    Number((CX + radius * Math.cos(a)).toFixed(2)),
    Number((CY + radius * Math.sin(a)).toFixed(2)),
  ];
};

const RAYS = Array.from({ length: 24 }, (_, i) => {
  const [x1, y1] = point(72, i * 15);
  const [x2, y2] = point(i % 2 ? 96 : 108, i * 15);
  return { id: i, x1, y1, x2, y2 };
});

const PLANETS = [
  { id: "a", at: point(132, 52), r: 6 },
  { id: "b", at: point(132, 168), r: 4 },
  { id: "c", at: point(132, 236), r: 5 },
  { id: "d", at: point(132, 318), r: 3.4 },
];

const STARS = [
  [88, 190], [132, 118], [160, 80], [248, 96], [292, 150], [318, 214],
  [100, 270], [304, 290], [120, 330], [284, 340], [200, 74], [66, 300],
];

const S = 56; // half side of the central chart

const AboutArt = () => (
  <svg
    viewBox="0 0 400 480"
    className="h-full w-full"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="arAboutSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0b1330" />
        <stop offset="55%" stopColor="#14214a" />
        <stop offset="100%" stopColor="#1d2c5c" />
      </linearGradient>
      <radialGradient id="arAboutGlow" cx="50%" cy="56%" r="50%">
        <stop offset="0%" stopColor="#c5a15d" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#c5a15d" stopOpacity="0" />
      </radialGradient>
      <clipPath id="arAboutClip">
        <path d={ARCH_INNER} />
      </clipPath>
    </defs>

    {/* Frame */}
    <path d={ARCH} fill="#c5a15d" fillOpacity="0.16" stroke="#c5a15d" strokeWidth="1.6" />
    <path d={ARCH_INNER} fill="url(#arAboutSky)" />

    <g clipPath="url(#arAboutClip)">
      <rect x="40" y="26" width="320" height="444" fill="url(#arAboutGlow)" />

      {STARS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2} fill="#f1ddaa" opacity={0.35 + (i % 4) * 0.15} />
      ))}

      {/* Rings and rays */}
      <circle cx={CX} cy={CY} r="150" fill="none" stroke="#c5a15d" strokeOpacity="0.35" strokeDasharray="2 6" />
      <circle cx={CX} cy={CY} r="132" fill="none" stroke="#c5a15d" strokeOpacity="0.55" />
      <g stroke="#c5a15d" strokeOpacity="0.5" strokeWidth="1">
        {RAYS.map(({ id, x1, y1, x2, y2 }) => (
          <line key={id} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
      {PLANETS.map(({ id, at, r }) => (
        <circle key={id} cx={at[0]} cy={at[1]} r={r} fill="#e6cc93" />
      ))}

      {/* Moon (upper left) */}
      <path
        d="M144 138A22 22 0 1 0 144 182A26 26 0 0 1 144 138Z"
        fill="#e6cc93"
        fillOpacity="0.85"
      />
      {/* Sun (upper right) */}
      <circle cx="272" cy="150" r="14" fill="#f1ddaa" />
      <circle cx="272" cy="150" r="23" fill="none" stroke="#e6cc93" strokeOpacity="0.5" strokeDasharray="2 4" />

      {/* Kundali */}
      <g transform={`translate(${CX} ${CY})`}>
        <rect x={-S} y={-S} width={S * 2} height={S * 2} fill="#101a35" fillOpacity="0.85" stroke="#c5a15d" strokeWidth="1.5" />
        <path
          d={`M${-S} ${-S}L${S} ${S}M${S} ${-S}L${-S} ${S}M0 ${-S}L${S} 0L0 ${S}L${-S} 0Z`}
          fill="none"
          stroke="#c5a15d"
          strokeWidth="1.3"
        />
        <path d={`M0 ${-S}L${S / 2} ${-S / 2}L0 0L${-S / 2} ${-S / 2}Z`} fill="#c5a15d" fillOpacity="0.3" />
        <circle r="15" fill="#101a35" stroke="#c5a15d" strokeWidth="1.2" />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="9.5"
          fontWeight="700"
          fill="#e6cc93"
          className="ar-heading"
        >
          2027
        </text>
      </g>

      {/* Lotus */}
      <g fill="#c5a15d" fillOpacity="0.2" stroke="#e6cc93" strokeWidth="1.3" strokeLinejoin="round">
        <path d="M200 372C176 400 180 438 200 470C220 438 224 400 200 372Z" />
        <path d="M200 470C148 464 112 432 104 394C152 398 188 428 200 470Z" />
        <path d="M200 470C252 464 288 432 296 394C248 398 212 428 200 470Z" />
        <path d="M200 470C136 480 80 448 62 412C112 410 176 432 200 470Z" fillOpacity="0.1" />
        <path d="M200 470C264 480 320 448 338 412C288 410 224 432 200 470Z" fillOpacity="0.1" />
      </g>
    </g>

    {/* Inner hairline */}
    <path d={ARCH_INNER} fill="none" stroke="#e6cc93" strokeOpacity="0.55" strokeWidth="1" />
    <circle cx="200" cy="26" r="5" fill="#c5a15d" />
  </svg>
);

export default AboutArt;