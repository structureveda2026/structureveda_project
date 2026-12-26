import { useMemo, useState } from "react";

import ChapterShell from "./ChapterShell";
import NorthIndianChart from "./NorthIndianChart";
import { buildChart, planetTable } from "../utils/chartLayout";
import { PLANETS, signByNumber } from "../utils/zodiac";

const TABS = [
  { id: "lagna", label: "Lagna Chart", sub: "Ascendant", first: "Asc" },
  { id: "moon", label: "Moon Chart", sub: "Chandra", first: "Moon" },
];

/** Lagna and Moon charts with a house explorer and planet table. */
const ChartsChapter = ({ chapter, data }) => {
  const { charts } = data;
  const [tab, setTab] = useState("lagna");
  const [selected, setSelected] = useState({ lagna: 1, moon: 1 });

  const built = useMemo(
    () => ({
      lagna: { asc: charts.lagnaSign, houses: buildChart(charts.lagnaSign, charts.placements) },
      moon: { asc: charts.moonSign, houses: buildChart(charts.moonSign, charts.placements) },
    }),
    [charts],
  );

  const onTabKey = (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = tab === "lagna" ? "moon" : "lagna";
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <ChapterShell chapter={chapter} className="arv-charts">
      <div className="arv-night">
        <div className="arv-tabs" role="tablist" aria-label="Choose a chart" onKeyDown={onTabKey}>
          {TABS.map((item) => (
            <button
              key={item.id}
              id={`tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              aria-controls={`panel-${item.id}`}
              tabIndex={tab === item.id ? 0 : -1}
              className={`arv-tab${tab === item.id ? " is-active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              <small>{item.sub}</small>
            </button>
          ))}
        </div>

        {TABS.map((item) => {
          const chart = built[item.id];
          const sel = chart.houses[selected[item.id] - 1];
          const rows = planetTable(chart.asc, charts.placements);
          return (
            <div
              key={item.id}
              id={`panel-${item.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${item.id}`}
              hidden={tab !== item.id}
              className="arv-chart-layout"
            >
              <p className="arv-print-only arv-chart-caption">
                {item.label} <small>{item.sub}</small>
              </p>
              <div className="arv-chart-wrap">
                <NorthIndianChart
                  houses={chart.houses}
                  firstHouseLabel={item.first}
                  selected={selected[item.id]}
                  onSelect={(house) => setSelected((s) => ({ ...s, [item.id]: house }))}
                  label={`${item.label}. Select a house to read about it.`}
                />
                <p className="arv-chart-hint">Tap a house to see what sits in it.</p>
              </div>

              <div className="arv-chart-side">
                <div className="arv-house-info" aria-live="polite">
                  <span className="arv-eyebrow">House {sel.house}</span>
                  <h3 className="ar-heading">
                    {sel.signName} <em>{sel.sanskrit}</em>
                  </h3>
                  <p>
                    Sign {sel.sign} · ruled by {sel.lord}
                  </p>
                  {sel.planets.length > 0 ? (
                    <ul className="arv-legend">
                      {sel.planets.map((code) => (
                        <li key={code}>
                          <i style={{ background: PLANETS[code].color }} />
                          {PLANETS[code].name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="arv-muted">No planets in this house.</p>
                  )}
                </div>

                <table className="arv-planet-table">
                  <caption className="sr-only">Planets in the {item.label}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Planet</th>
                      <th scope="col">Sign</th>
                      <th scope="col">House</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.planet}>
                        <th scope="row">
                          <i style={{ background: PLANETS[r.planet].color }} />
                          {r.name}
                        </th>
                        <td>{signByNumber(r.sign).name}</td>
                        <td>{r.house}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </ChapterShell>
  );
};

export default ChartsChapter;