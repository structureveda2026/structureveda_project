import ChapterShell from "./ChapterShell";
import { introFor } from "../utils/reportModel";

const COLOR_NAMES = {
  green: "#2e9e63", red: "#d64545", blue: "#3b63d6", yellow: "#e8b923", white: "#f4f1ea", black: "#222",
  orange: "#ee8a2a", pink: "#ec7fb3", purple: "#7d4fc4", brown: "#8a5a3c", grey: "#8c8c96", gray: "#8c8c96",
  golden: "#c5a15d", gold: "#c5a15d", silver: "#b8bcc6", maroon: "#7a1f2b", cream: "#f3e9cf",
};

/** Value cell: numbers become round chips, colours get a swatch, the rest is text. */
const Value = ({ row }) => {
  if (row.kind === "numbers") {
    const nums = row.value.split(/[,\s]+/).filter(Boolean);
    return (
      <span className="arv-numchips">
        {nums.map((n) => (
          <b key={n} className="arv-numchip">
            {n}
          </b>
        ))}
      </span>
    );
  }
  if (row.kind === "color") {
    const swatch = row.value
      .split(/[,/&]+|\band\b/i)
      .map((c) => COLOR_NAMES[c.trim().toLowerCase()])
      .filter(Boolean);
    return (
      <span className="arv-colorval">
        {swatch.map((c) => (
          <i key={c} className="arv-swatch" style={{ background: c }} />
        ))}
        {row.value}
      </span>
    );
  }
  return <strong>{row.value}</strong>;
};

const FavourableChapter = ({ chapter, data, content }) => (
  <ChapterShell chapter={chapter} intro={introFor("favourable", data, content)}>
    <ul className="arv-fav">
      {data.favourable.rows.map((row) => (
        <li key={row.label} className={`arv-fav-tile${row.kind === "numbers" ? " is-numbers" : ""}`}>
          <span>{row.label}</span>
          <Value row={row} />
        </li>
      ))}
    </ul>
  </ChapterShell>
);

export default FavourableChapter;