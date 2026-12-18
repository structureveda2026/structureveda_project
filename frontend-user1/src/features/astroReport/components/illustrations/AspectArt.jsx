import ArtCanvas from "./ArtCanvas";

const SOLID = "#111d3d"; // matches the navy art panel so overlapping strokes occlude

const Sparkle = ({ x, y, size = 4 }) => (
  <path
    d={`M${x} ${y - size}L${x + size * 0.28} ${y - size * 0.28}L${x + size} ${y}L${x + size * 0.28} ${y + size * 0.28}L${x} ${y + size}L${x - size * 0.28} ${y + size * 0.28}L${x - size} ${y}L${x - size * 0.28} ${y - size * 0.28}Z`}
    fill="currentColor"
    fillOpacity="0.55"
    strokeWidth="0.8"
  />
);

/* Career — rising steps with a flag */
export const CareerArt = () => (
  <ArtCanvas>
    <path
      d="M36 116V98H66V80H96V62H126V44H156V116Z"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <path d="M36 116V98H66V80H96V62H126V44H156V116" />
    <path d="M141 44V22" />
    <path d="M141 22 160 29 141 36Z" fill="currentColor" fillOpacity="0.4" />
    <path d="M44 88 78 62 108 44" strokeDasharray="2 4" strokeOpacity="0.6" />
    <Sparkle x={34} y={42} />
  </ArtCanvas>
);

/* Financial — coin stacks with a rising line */
const Coin = ({ cx, cy }) => (
  <g>
    <path d={`M${cx - 24} ${cy}v9a24 6.5 0 0 0 48 0v-9`} fill={SOLID} />
    <ellipse cx={cx} cy={cy} rx="24" ry="6.5" fill={SOLID} />
  </g>
);

export const FinancialArt = () => (
  <ArtCanvas>
    {[112, 101, 90, 79].map((cy) => (
      <Coin key={cy} cx="68" cy={cy} />
    ))}
    {[112, 101].map((cy) => (
      <Coin key={`b${cy}`} cx="132" cy={cy} />
    ))}
    <text
      x="68"
      y="80"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize="9"
      fill="currentColor"
      stroke="none"
    >
      ₹
    </text>
    <path d="M96 52 114 40 130 46 160 22" strokeOpacity="0.9" />
    <path d="M150 22H160V32" />
    <Sparkle x={34} y={38} />
  </ArtCanvas>
);

/* Business — briefcase with a growth spark */
export const BusinessArt = () => (
  <ArtCanvas>
    <rect x="52" y="54" width="96" height="62" rx="7" fill="currentColor" fillOpacity="0.1" />
    <path d="M82 54V46a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v8" />
    <path d="M52 82H148" />
    <rect x="91" y="76" width="18" height="14" rx="2.5" fill={SOLID} />
    <path d="M160 52 170 42 180 52M170 42V64" strokeOpacity="0.75" />
    <Sparkle x={30} y={36} />
  </ArtCanvas>
);

/* Health — heart with a pulse line */
export const HealthArt = () => (
  <ArtCanvas>
    <path
      d="M100 114C58 86 52 54 76 46C90 41 98 50 100 56C102 50 110 41 124 46C148 54 142 86 100 114Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M62 76H84L92 60L103 94L111 72H120L124 76H138" />
    <path d="M160 40C160 28 168 24 176 22C176 32 170 38 160 40Z" strokeOpacity="0.7" />
    <Sparkle x={34} y={34} />
  </ArtCanvas>
);

/* Love & Marriage — interlocked rings beneath a heart */
export const LoveArt = () => (
  <ArtCanvas>
    <circle cx="82" cy="82" r="28" />
    <circle cx="118" cy="82" r="28" />
    <path d="M100 58.6A28 28 0 0 1 100 105.4" strokeWidth="2.4" strokeOpacity="0.9" />
    <path
      d="M100 44C90 37 88 28 95 26C98 25.5 100 28 100 29C100 28 102 25.5 105 26C112 28 110 37 100 44Z"
      fill="currentColor"
      fillOpacity="0.5"
    />
    <path d="M52 40C70 28 130 28 148 40" strokeDasharray="2 5" strokeOpacity="0.5" />
    <Sparkle x={34} y={110} size={3.5} />
    <Sparkle x={168} y={110} size={4} />
  </ArtCanvas>
);

/* Family — a home sheltering two adults and a child */
export const FamilyArt = () => (
  <ArtCanvas>
    <path d="M48 72 100 28 152 72" />
    <path d="M62 66V116H138V66" fill="currentColor" fillOpacity="0.08" />
    <circle cx="84" cy="82" r="6.5" />
    <path d="M75 116V102a9 9 0 0 1 18 0V116" />
    <circle cx="116" cy="82" r="6.5" />
    <path d="M107 116V102a9 9 0 0 1 18 0V116" />
    <circle cx="100" cy="97" r="4.5" fill="currentColor" fillOpacity="0.5" />
    <path d="M94 116v-8a6 6 0 0 1 12 0v8" />
    <Sparkle x={30} y={46} size={3.5} />
    <Sparkle x={172} y={46} size={4} />
  </ArtCanvas>
);

/* Job & Employment — ID badge with a confirmation tick */
export const JobArt = () => (
  <ArtCanvas>
    <path d="M90 40 82 14M110 40 118 14" strokeOpacity="0.7" />
    <rect x="68" y="38" width="64" height="84" rx="8" fill="currentColor" fillOpacity="0.1" />
    <rect x="90" y="45" width="20" height="5" rx="2.5" />
    <circle cx="100" cy="70" r="9" />
    <path d="M83 100a17 14 0 0 1 34 0" />
    <path d="M84 111H116" strokeOpacity="0.7" />
    <circle cx="140" cy="102" r="14" fill={SOLID} />
    <path d="M133 102 138.5 107.5 148 96" strokeWidth="2" />
    <Sparkle x={34} y={40} />
  </ArtCanvas>
);

/* Dharma-Karma — dharma wheel above a lotus */
const SPOKES = Array.from({ length: 8 }, (_, i) => {
  const a = (i * 45 * Math.PI) / 180;
  return {
    id: i,
    x1: Number((100 + 7 * Math.cos(a)).toFixed(2)),
    y1: Number((46 + 7 * Math.sin(a)).toFixed(2)),
    x2: Number((100 + 22 * Math.cos(a)).toFixed(2)),
    y2: Number((46 + 22 * Math.sin(a)).toFixed(2)),
  };
});

export const DharmaArt = () => (
  <ArtCanvas>
    <circle cx="100" cy="46" r="24" />
    <circle cx="100" cy="46" r="7" />
    {SPOKES.map(({ id, x1, y1, x2, y2 }) => (
      <line key={id} x1={x1} y1={y1} x2={x2} y2={y2} />
    ))}
    <path d="M100 78C90 92 92 106 100 118C108 106 110 92 100 78Z" fill="currentColor" fillOpacity="0.22" />
    <path d="M100 118C80 116 64 102 60 86C80 88 96 100 100 118Z" />
    <path d="M100 118C120 116 136 102 140 86C120 88 104 100 100 118Z" />
    <path d="M100 118C72 122 48 110 40 96C62 96 90 104 100 118Z" strokeOpacity="0.7" />
    <path d="M100 118C128 122 152 110 160 96C138 96 110 104 100 118Z" strokeOpacity="0.7" />
    <Sparkle x={32} y={34} size={3.5} />
    <Sparkle x={170} y={30} size={4} />
  </ArtCanvas>
);