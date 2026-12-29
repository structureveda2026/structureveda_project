import {
  Baby, BriefcaseBusiness, Coins, Flower2, GraduationCap, HeartPulse, House, Plane, Sparkles,
} from "lucide-react";

import { dashaColor } from "../utils/zodiac";

const ICONS = {
  profession: BriefcaseBusiness, wealth: Coins, family: House, children: Baby, health: HeartPulse,
  career: GraduationCap, travel: Plane, religion: Flower2, general: Sparkles,
};

const SWATCHES = {
  green: "#2e9e63", red: "#d64545", blue: "#3b63d6", yellow: "#e8b923", white: "#ffffff", black: "#222222",
  orange: "#ee8a2a", pink: "#ec7fb3", purple: "#7d4fc4", brown: "#8a5a3c", grey: "#8c8c96", gray: "#8c8c96",
  golden: "#c5a15d", gold: "#c5a15d", silver: "#b8bcc6", maroon: "#7a1f2b", cream: "#f3e9cf",
};

/** Icon of an area of life. */
export const AreaIcon = ({ name }) => {
  const Icon = ICONS[name] ?? ICONS.general;
  return <Icon size="1.15em" strokeWidth={1.6} aria-hidden="true" />;
};

/** The colour of a dasha planet. */
export const Dot = ({ code }) => <i className="rb-dot" style={{ background: dashaColor(code) }} />;

/** Numbers become round chips, colours get a swatch, the rest is text. */
export const FavValue = ({ row }) => {
  if (row.kind === "numbers") {
    return (
      <span className="rb-nums">
        {row.value.split(/[,\s]+/).filter(Boolean).map((n) => (
          <b key={n}>{n}</b>
        ))}
      </span>
    );
  }
  if (row.kind === "color") {
    const colours = row.value
      .split(/[,/&]+|\band\b/i)
      .map((c) => SWATCHES[c.trim().toLowerCase()])
      .filter(Boolean);
    return (
      <span className="rb-colour">
        {colours.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
        {row.value}
      </span>
    );
  }
  return row.value;
};