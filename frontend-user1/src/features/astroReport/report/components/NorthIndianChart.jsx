import { HOUSE_SHAPES, planetSlots } from "../utils/chartLayout";
import { PLANETS } from "../utils/zodiac";

/**
 * A North-Indian style chart drawn as SVG. Each house is a focusable button:
 * click / Enter / Space selects it so the panel beside the chart can explain it.
 * Colours come from CSS variables, so the same drawing works on screen and in print.
 */
const NorthIndianChart = ({ houses, firstHouseLabel, selected, onSelect, label }) => (
  <svg viewBox="0 0 400 400" className="arv-chart" role="group" aria-label={label}>
    {houses.map((h) => {
      const shape = HOUSE_SHAPES[h.house];
      const slots = planetSlots(h.house, h.planets.length);
      const [cx, cy] = shape.center;
      const numberY = slots.length > 0 ? slots[0].y - 21 : cy + 6;
      const isSelected = selected === h.house;

      const choose = () => onSelect(h.house);
      return (
        <g
          key={h.house}
          role="button"
          tabIndex={0}
          aria-pressed={isSelected}
          aria-label={`House ${h.house}, ${h.signName}${h.planets.length ? `, ${h.planets.map((p) => PLANETS[p].name).join(", ")}` : ", no planets"}`}
          className={`arv-house${isSelected ? " is-selected" : ""}${h.house === 1 ? " is-first" : ""}`}
          onClick={choose}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              choose();
            }
          }}
        >
          <path d={shape.path} className="arv-house-shape" />
          <text x={cx} y={numberY} textAnchor="middle" className="arv-house-no">
            {h.sign}
          </text>
          {h.house === 1 && (
            <text x={cx} y={shape.isKite ? 40 : 30} textAnchor="middle" className="arv-asc">
              {firstHouseLabel}
            </text>
          )}
          {h.planets.map((code, i) => (
            <text
              key={code}
              x={slots[i].x}
              y={slots[i].y}
              textAnchor="middle"
              className="arv-planet"
              style={{ fill: PLANETS[code].color }}
            >
              {code}
            </text>
          ))}
        </g>
      );
    })}
  </svg>
);

export default NorthIndianChart;