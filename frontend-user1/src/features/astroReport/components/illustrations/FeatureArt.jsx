import ArtCanvas from "./ArtCanvas";

const Sparkle = ({ x, y, size = 5 }) => (
  <path
    d={`M${x} ${y - size}L${x + size * 0.28} ${y - size * 0.28}L${x + size} ${y}L${x + size * 0.28} ${y + size * 0.28}L${x} ${y + size}L${x - size * 0.28} ${y + size * 0.28}L${x - size} ${y}L${x - size * 0.28} ${y - size * 0.28}Z`}
    fill="currentColor"
    fillOpacity="0.55"
    strokeWidth="0.8"
  />
);

/* 1 · Lagna Kundali — North-Indian chart, ascendant house highlighted */
export const LagnaArt = () => (
  <ArtCanvas>
    <circle cx="100" cy="70" r="62" strokeDasharray="2 5" strokeOpacity="0.45" />
    <rect x="54" y="24" width="92" height="92" />
    <path d="M54 24 146 116M146 24 54 116" />
    <path d="M100 24 146 70 100 116 54 70Z" />
    <path d="M100 24 123 47 100 70 77 47Z" fill="currentColor" fillOpacity="0.28" />
    <text x="100" y="45" textAnchor="middle" fontSize="8" fill="currentColor" stroke="none" opacity="0.95">
      Asc
    </text>
    <circle cx="77" cy="95" r="2.4" fill="currentColor" stroke="none" />
    <circle cx="124" cy="93" r="2.4" fill="currentColor" stroke="none" />
    <circle cx="100" cy="70" r="7" fill="#0f1a38" />
    <Sparkle x={164} y={30} />
    <Sparkle x={36} y={108} size={4} />
  </ArtCanvas>
);

/* 2 · Chandra Kundali — crescent moon beside a moon-chart diamond */
export const ChandraArt = () => (
  <ArtCanvas>
    <path
      d="M100 34A36 36 0 1 0 100 106A42 42 0 0 1 100 34Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <circle cx="94" cy="70" r="46" strokeDasharray="2 5" strokeOpacity="0.4" />
    <path d="M148 44 176 72 148 100 120 72Z" />
    <path d="M148 44V100M120 72H176" strokeOpacity="0.7" />
    <path d="M148 44 162 58 148 72 134 58Z" fill="currentColor" fillOpacity="0.28" />
    <Sparkle x={58} y={30} size={4} />
    <Sparkle x={170} y={26} size={4.5} />
    <Sparkle x={150} y={122} size={3.5} />
  </ArtCanvas>
);

/* 3 · Vimshottari Mahadasha — nine dashas drawn to their real year lengths */
const DASHAS = [
  ["Ke", 7],
  ["Ve", 20],
  ["Su", 6],
  ["Mo", 10],
  ["Ma", 7],
  ["Ra", 18],
  ["Ju", 16],
  ["Sa", 19],
  ["Me", 17],
];
const BAR_X = 16;
const BAR_W = 168;
const GAP = 1.6;
const TOTAL_YEARS = 120;
const ACTIVE = 5;

const DASHA_SEGMENTS = (() => {
  let cursor = BAR_X;
  return DASHAS.map(([name, years], index) => {
    const width = (years / TOTAL_YEARS) * BAR_W;
    const segment = { name, index, x: cursor, width: width - GAP };
    cursor += width;
    return segment;
  });
})();

const ACTIVE_SEGMENT = DASHA_SEGMENTS[ACTIVE];
const ANTARDASHA_TICKS = Array.from({ length: 8 }, (_, i) =>
  Number((ACTIVE_SEGMENT.x + ((i + 1) * ACTIVE_SEGMENT.width) / 9).toFixed(2)),
);

export const MahadashaArt = () => (
  <ArtCanvas>
    {DASHA_SEGMENTS.map(({ name, index, x, width }) => (
      <g key={name}>
        <rect
          x={x}
          y="64"
          width={width}
          height="24"
          rx="3"
          fill="currentColor"
          fillOpacity={index === ACTIVE ? 0.42 : 0.1}
          strokeOpacity={index === ACTIVE ? 1 : 0.6}
        />
        <text
          x={x + width / 2}
          y="104"
          textAnchor="middle"
          fontSize="6.6"
          fill="currentColor"
          stroke="none"
          opacity={index === ACTIVE ? 1 : 0.7}
        >
          {name}
        </text>
      </g>
    ))}
    {/* Antardasha subdivisions of the running Mahadasha */}
    <path
      d={`M${ACTIVE_SEGMENT.x} 56V50H${ACTIVE_SEGMENT.x + ACTIVE_SEGMENT.width}V56`}
      strokeOpacity="0.9"
    />
    {ANTARDASHA_TICKS.map((x) => (
      <path key={x} d={`M${x} 50V56`} strokeOpacity="0.6" strokeWidth="1" />
    ))}
    <path
      d={`M${ACTIVE_SEGMENT.x + ACTIVE_SEGMENT.width / 2} 50V38`}
      strokeOpacity="0.9"
    />
    <circle
      cx={ACTIVE_SEGMENT.x + ACTIVE_SEGMENT.width / 2}
      cy="32"
      r="6"
      fill="currentColor"
      fillOpacity="0.4"
    />
    <path d="M16 120H184M178 116l6 4-6 4" strokeOpacity="0.5" />
    <Sparkle x={168} y={26} size={4} />
  </ArtCanvas>
);

/* 4 · Favorable periods — calendar with highlighted dates */
const CALENDAR_CELLS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: 66 + (i % 5) * 17,
  y: 66 + Math.floor(i / 5) * 15,
  lit: [2, 7, 8, 13, 17].includes(i),
}));

export const PeriodsArt = () => (
  <ArtCanvas>
    <rect x="46" y="28" width="108" height="92" rx="7" />
    <path d="M46 50H154" />
    <path d="M76 20V36M124 20V36" strokeWidth="2.2" />
    {CALENDAR_CELLS.map(({ id, x, y, lit }) =>
      lit ? (
        <circle
          key={id}
          cx={x}
          cy={y}
          r="6"
          fill="currentColor"
          fillOpacity="0.32"
        />
      ) : (
        <circle key={id} cx={x} cy={y} r="1.7" fill="currentColor" stroke="none" opacity="0.5" />
      ),
    )}
    <Sparkle x={168} y={34} size={6} />
    <Sparkle x={30} y={104} size={3.5} />
  </ArtCanvas>
);

/* 5 · Gemstone & Rudraksha — a cut gem beside a rudraksha bead */
export const RemediesArt = () => (
  <ArtCanvas>
    <path d="M44 58 58 40H84L98 58 71 104Z" fill="currentColor" fillOpacity="0.14" />
    <path d="M44 58H98M58 40 66 58 71 104M84 40 76 58 71 104M58 40 71 58 84 40" strokeOpacity="0.85" />
    <circle cx="146" cy="76" r="27" fill="currentColor" fillOpacity="0.1" />
    <path d="M146 49Q131 76 146 103M146 49Q161 76 146 103M146 49Q121 76 146 103M146 49Q171 76 146 103" strokeOpacity="0.75" />
    <circle cx="146" cy="46" r="2.6" />
    <path d="M146 43C146 30 158 26 166 20" strokeOpacity="0.6" />
    <Sparkle x={34} y={30} size={5} />
    <Sparkle x={176} y={116} size={4} />
  </ArtCanvas>
);

/* 6 · Monthly predictions — twelve-month ring around 2027 */
const MONTH_LETTERS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MONTH_POINTS = MONTH_LETTERS.map((letter, i) => {
  const angle = ((i * 30 - 90) * Math.PI) / 180;
  const point = (radius) => [
    Number((100 + radius * Math.cos(angle)).toFixed(2)),
    Number((70 + radius * Math.sin(angle)).toFixed(2)),
  ];
  return { id: i, letter, dot: point(42), label: point(58) };
});

export const MonthlyArt = () => (
  <ArtCanvas>
    <circle cx="100" cy="70" r="42" />
    <circle cx="100" cy="70" r="28" strokeDasharray="2 4" strokeOpacity="0.5" />
    {MONTH_POINTS.map(({ id, letter, dot, label }) => (
      <g key={id}>
        <circle
          cx={dot[0]}
          cy={dot[1]}
          r={id === 2 ? 4.4 : 2.2}
          fill="currentColor"
          fillOpacity={id === 2 ? 0.6 : 1}
          stroke={id === 2 ? "currentColor" : "none"}
        />
        <text
          x={label[0]}
          y={label[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="7"
          fill="currentColor"
          stroke="none"
          opacity="0.75"
        >
          {letter}
        </text>
      </g>
    ))}
    <text
      x="100"
      y="70"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize="15"
      fontWeight="700"
      fill="currentColor"
      stroke="none"
      className="ar-heading"
    >
      2027
    </text>
  </ArtCanvas>
);