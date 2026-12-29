import { HOUSE_SHAPES } from "../utils/chartLayout";
import { houseLayout } from "./chartSlots";
import { PLANETS } from "../utils/zodiac";

/** North-Indian birth chart, drawn in ink on the page. */
const BookChart = ({ houses, firstLabel, title, size }) => (
  <svg
    viewBox="0 0 400 400"
    className="rb-chart"
    style={{ width: size, height: size }}
    role="img"
    aria-label={`${title}. ${houses
      .filter((h) => h.planets.length > 0)
      .map((h) => `House ${h.house}, ${h.signName}: ${h.planets.map((p) => PLANETS[p]?.name ?? p).join(", ")}`)
      .join(". ")}`}
  >
    <rect x="3" y="3" width="394" height="394" className="rb-chart-frame" />
    {houses.map((h) => {
      const shape = HOUSE_SHAPES[h.house];
      const { sign, slots } = houseLayout(h.house, h.planets.length);
      return (
        <g key={h.house}>
          <path d={shape.path} className={`rb-chart-house${h.house === 1 ? " is-first" : ""}`} />
          <text x={sign.x} y={sign.y} textAnchor="middle" className="rb-chart-sign">
            {h.sign}
          </text>
          {h.house === 1 && (
            <text x={200} y={42} textAnchor="middle" className="rb-chart-asc">
              {firstLabel}
            </text>
          )}
          {h.planets.map((code, i) => (
            <text key={code} x={slots[i].x} y={slots[i].y} textAnchor="middle" className="rb-chart-planet">
              {code}
            </text>
          ))}
        </g>
      );
    })}
  </svg>
);

export default BookChart;