import { useMemo, useState } from "react";

import ChapterShell from "./ChapterShell";
import { parseDMY } from "../utils/dasha";
import { GEM_TIERS, gemTier } from "../utils/gems";
import { introFor } from "../utils/reportModel";
import { dashaColor, dashaName } from "../utils/zodiac";

const level = (value) => (value > 75 ? "lv-3" : value >= 50 ? "lv-2" : value > 0 ? "lv-1" : "lv-0");

/** Gem power ranking with tier badges, and the dasha-wise heat map. */
const GemsChapter = ({ chapter, data, content }) => {
  const { gems } = data;
  const [now] = useState(() => new Date());

  // The dasha row for "today": the first one whose ending date is still in the future.
  const runningRow = useMemo(() => {
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const rows = gems.dashaWise?.rows ?? [];
    return rows.findIndex((r) => {
      const end = parseDMY(r.ending);
      return end && end.getTime() > today;
    });
  }, [gems, now]);

  return (
    <ChapterShell chapter={chapter} intro={introFor("gems", data, content)} className="arv-gems">
      <ul className="arv-tier-legend" aria-label="How to read the percentages">
        {Object.values(GEM_TIERS).map((tier) => (
          <li key={tier.key} className={`arv-tier is-${tier.key}`}>
            <b>{tier.short}</b>
            {tier.label}
          </li>
        ))}
      </ul>

      <ol className="arv-gem-list" aria-label="Gem power">
        {gems.rows.map((gem, i) => {
          const tier = gemTier(gem.power);
          return (
            <li key={gem.gem} className={`arv-gem is-${tier.key}`}>
              <span className="arv-gem-rank" aria-hidden="true">
                {i + 1}
              </span>
              <div className="arv-gem-main">
                <div className="arv-gem-top">
                  <strong className="ar-heading">{gem.gem}</strong>
                  <span className="arv-pdot">
                    <i style={{ background: dashaColor(gem.planet) }} />
                    {dashaName(gem.planet)}
                  </span>
                  <span className="arv-gem-tier">{tier.label}</span>
                </div>
                <div
                  className="arv-gem-bar"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={gem.power}
                  aria-label={`${gem.gem} power`}
                >
                  <i style={{ width: `${Math.max(gem.power, 1)}%` }} />
                </div>
                {gem.area && <p className="arv-gem-area">{gem.area}</p>}
              </div>
              <b className="arv-gem-pct ar-heading">{gem.power}%</b>
            </li>
          );
        })}
      </ol>

      {gems.dashaWise && gems.dashaWise.rows.length > 0 && (
        <section className="arv-card arv-heat-card" aria-labelledby="heat-title">
          <h3 id="heat-title" className="arv-card-title">
            Dasha-wise gem selection
          </h3>
          <div className="arv-heat-scroll" tabIndex={0} role="region" aria-label="Dasha-wise gem selection table, scrolls sideways">
            <table className="arv-heat">
              <thead>
                <tr>
                  <th scope="col">Dasha</th>
                  {gems.dashaWise.gems.map((g) => (
                    <th key={g} scope="col">
                      {g}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gems.dashaWise.rows.map((row, index) => (
                  <tr key={`${row.dasha}-${index}`} className={index === runningRow ? "is-running" : ""}>
                    <th scope="row">
                      <span className="arv-pdot">
                        <i style={{ background: dashaColor(row.dasha) }} />
                        {dashaName(row.dasha)}
                      </span>
                      <small>until {row.ending}</small>
                      {index === runningRow && <em className="arv-badge arv-badge-sm">Now</em>}
                    </th>
                    {row.values.map((value, i) => (
                      <td key={i} className={level(value)}>
                        {value}%
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </ChapterShell>
  );
};

export default GemsChapter;