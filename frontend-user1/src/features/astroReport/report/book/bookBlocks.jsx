import { AreaIcon, Dot, FavValue } from "./BlockParts";
import BookChart from "./BookChart";
import { buildChart, planetTable } from "../utils/chartLayout";
import { buildTimeline, findRunning, parseDMY, prettyDate, yearOf } from "../utils/dasha";
import { gemTier, GEM_TIERS } from "../utils/gems";
import { introFor } from "../utils/reportModel";
import { dashaColor, dashaName } from "../utils/zodiac";

/**
 * Turns the report into a flat list of small blocks that paginate() can place on
 * pages. A block is either prose ({ text }) or a ready element ({ node }).
 * `toc` marks blocks that appear in the contents list.
 */

const chunk = (list, size) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

const prose = (key, paragraphs, extra = {}) =>
  paragraphs.map((text, i) => ({ key: `${key}-p${i}`, text, cls: "rb-p", ...(i === 0 ? extra : {}) }));

const subhead = (key, title, extra = {}) => ({
  key,
  keepNext: true,
  kind: "sub",
  node: <h3 className="rb-h3">{title}</h3>,
  ...extra,
});

const rowLines = (key, rows, cols, firstKind = "row") =>
  chunk(rows, cols).map((cells, i) => ({
    key: `${key}-${i}`,
    kind: i === 0 ? firstKind : "row",
    keepNext: i === 0,
    node: (
      <dl className="rb-row" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {cells.map((row) => (
          <div key={row.label} className={row.highlight ? "is-hl" : undefined}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    ),
  }));

const profileBlocks = ({ data, cols }) => {
  const { personalRows = [], astronomyRows = [], avakahadaRows = [], avakahadaTitle } = data.profile;
  return [
    personalRows.length > 0 && subhead("profile-personal", "Personal details"),
    ...rowLines("personal", personalRows, cols),
    astronomyRows.length > 0 && subhead("profile-astro", "Astronomical details"),
    ...rowLines("astro", astronomyRows, cols),
    avakahadaRows.length > 0 && subhead("profile-avakahada", avakahadaTitle ?? "Avakahada Chakra"),
    ...rowLines("avakahada", avakahadaRows, cols),
  ];
};

const chartBlocks = ({ data, geom }) => {
  const { lagnaSign, moonSign, placements } = data.charts;
  const size = Math.round(Math.min(geom.w - 2 * geom.mx, geom.h - geom.mt - geom.mb - 11 * geom.fs, 430));
  const lagna = planetTable(lagnaSign, placements);
  const moon = planetTable(moonSign, placements);
  const chart = (id, title, note, sign, first) => ({
    key: `charts-${id}`,
    node: (
      <figure className="rb-figure">
        <figcaption>
          <strong>{title}</strong>
          <span>{note}</span>
        </figcaption>
        <BookChart houses={buildChart(sign, placements)} firstLabel={first} title={title} size={size} />
      </figure>
    ),
  });
  return [
    chart("lagna", "Lagna Chart", "Houses counted from the ascendant", lagnaSign, "Asc"),
    chart("moon", "Moon Chart", "Houses counted from the Moon", moonSign, "Moon"),
    {
      key: "charts-table",
      node: (
        <table className="rb-table">
          <thead>
            <tr>
              <th scope="col">Planet</th>
              <th scope="col">Sign</th>
              <th scope="col">House (Lagna)</th>
              <th scope="col">House (Moon)</th>
            </tr>
          </thead>
          <tbody>
            {lagna.map((row, i) => (
              <tr key={row.planet}>
                <th scope="row">
                  {row.name} <small>{row.planet}</small>
                </th>
                <td>{row.signName}</td>
                <td>{row.house}</td>
                <td>{moon[i].house}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
  ];
};

const dashaBlocks = ({ data, geom, now }) => {
  const { balance, mahadashas, notes = [] } = data.dasha;
  const running = findRunning(mahadashas, now);
  const timeline = buildTimeline(mahadashas, now);
  const side = (geom.w - 2 * geom.mx) / geom.fs >= 19 ? 2 : 1; // tables next to each other
  const labels = [];
  for (const seg of timeline.segments) {
    const last = labels[labels.length - 1];
    if (!last || seg.left - last.left >= 9) labels.push(seg);
  }

  return [
    {
      key: "dasha-balance",
      node: (
        <p className="rb-callout">
          <span>Balance of Dasa at birth</span>
          <strong>{balance}</strong>
        </p>
      ),
    },
    running.md && {
      key: "dasha-now",
      node: (
        <div className="rb-now">
          <span>
            Running on {now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </span>
          <p>
            <strong>{dashaName(running.md.planet)} Mahadasha</strong>
            <small>{running.md.ends ? `until ${prettyDate(running.md.ends)}` : "continues"}</small>
          </p>
          {running.ad && (
            <p>
              <strong>{dashaName(running.ad.planet)} Antardasha</strong>
              <small>until {prettyDate(running.adEnds)}</small>
            </p>
          )}
        </div>
      ),
    },
    {
      key: "dasha-line",
      node: (
        <div className="rb-line" role="img" aria-label="Lifetime timeline of the mahadashas">
          <div className="rb-line-bar">
            {timeline.segments.map((seg) => (
              <span key={seg.index} style={{ width: `${seg.width}%`, background: dashaColor(seg.planet) }}>
                {seg.width > 7 ? seg.planet : ""}
              </span>
            ))}
            {timeline.marker !== null && <i style={{ left: `${timeline.marker}%` }} />}
          </div>
          <div className="rb-line-scale">
            {labels.map((seg) => (
              <span
                key={seg.index}
                style={{ left: `${seg.left}%`, transform: seg.left > 88 ? "translateX(-60%)" : undefined }}
              >
                {yearOf(seg.starts)}
              </span>
            ))}
          </div>
        </div>
      ),
    },
    ...chunk(mahadashas.map((md, index) => ({ md, index })), side).map((pair, i) => ({
      key: `dasha-md-${i}`,
      node: (
        <div className="rb-mds" style={{ gridTemplateColumns: `repeat(${side}, minmax(0, 1fr))` }}>
          {pair.map(({ md, index }) => (
            <table key={index} className={`rb-md${index === running.mdIndex ? " is-now" : ""}`}>
              <caption>
                <Dot code={md.planet} />
                <strong>{dashaName(md.planet)}</strong> {md.years} years
                <small>
                  {md.ends ? `${prettyDate(md.starts)} – ${prettyDate(md.ends)}` : `from ${prettyDate(md.starts)}`}
                </small>
              </caption>
              <tbody>
                {md.antardashas.map((ad, k) => (
                  <tr
                    key={`${ad.planet}-${k}`}
                    className={index === running.mdIndex && k === running.adIndex ? "is-now" : undefined}
                  >
                    <th scope="row">{dashaName(ad.planet)}</th>
                    <td>{prettyDate(ad.ends)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      ),
    })),
    ...notes.map((text, i) => ({ key: `dasha-note-${i}`, text, cls: "rb-p rb-note" })),
  ];
};

const favourableBlocks = ({ data, content, cols }) => [
  ...prose("fav", introFor("favourable", data, content), { dropCap: true }),
  ...rowLines(
    "fav",
    data.favourable.rows.map((row) => ({ ...row, value: <FavValue row={row} /> })),
    cols,
    "sub",
  ),
];

const heat = (value) => (value > 75 ? "lv-3" : value >= 50 ? "lv-2" : value > 0 ? "lv-1" : "lv-0");

const gemBlocks = ({ data, content, now }) => {
  const { rows, dashaWise } = data.gems;
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const current = (dashaWise?.rows ?? []).findIndex((r) => (parseDMY(r.ending)?.getTime() ?? 0) > today);

  return [
    ...prose("gems", introFor("gems", data, content), { dropCap: true }),
    subhead("gems-power", "Your gems, strongest first"),
    ...rows.map((gem) => {
      const tier = gemTier(gem.power);
      return {
        key: `gem-${gem.gem}`,
        kind: "row",
        node: (
          <div className={`rb-gem is-${tier.key}`}>
            <p>
              <strong>{gem.gem}</strong>
              <span>
                {dashaName(gem.planet)} · {tier.label}
              </span>
              <b>{gem.power}%</b>
            </p>
            <div className="rb-gem-bar">
              <i style={{ width: `${gem.power}%` }} />
            </div>
            {gem.area && <small>{gem.area}</small>}
          </div>
        ),
      };
    }),
    dashaWise?.rows.length > 0 && subhead("gems-dasha", "Gem strength in each dasha"),
    dashaWise?.rows.length > 0 && {
      key: "gems-legend",
      kind: "row",
      keepNext: true,
      node: (
        <p className="rb-legend">
          {Object.values(GEM_TIERS).map((tier) => (
            <span key={tier.key} className={`is-${tier.key}`}>
              <i /> {tier.short} {tier.label.toLowerCase()}
            </span>
          ))}
        </p>
      ),
    },
    ...(dashaWise?.rows.length > 0 ? chunk(dashaWise.rows.map((row, i) => ({ row, i })), 12) : []).map((rowsPart, part) => ({
      key: `gems-heat-${part}`,
      node: (
        <table className="rb-heat">
          <thead>
            <tr>
              <th scope="col">Dasha</th>
              {dashaWise.gems.map((g) => (
                <th key={g} scope="col">
                  <span>{g}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowsPart.map(({ row, i }) => (
              <tr key={i} className={i === current ? "is-now" : undefined}>
                <th scope="row">
                  {dashaName(row.dasha)}
                  <small>to {yearOf(row.ending) ?? "end"}</small>
                </th>
                {row.values.map((value, k) => (
                  <td key={k} className={heat(value)}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ),
    })),
  ];
};

const yearlyBlocks = ({ data }) => [
  ...prose("yearly", data.yearly.overview ?? [], { dropCap: true }),
  ...(data.yearly.sections ?? []).flatMap((section, s) => {
    return [
      {
        key: `area-${s}`,
        keepNext: true,
        kind: "sub",
        toc: section.title,
        node: (
          <h3 className="rb-h3 rb-area">
            <AreaIcon name={section.icon} />
            {section.title}
          </h3>
        ),
      },
      ...prose(`area-${s}`, section.paragraphs ?? []),
      ...(section.list ?? []).map((text, i) => ({ key: `area-${s}-li${i}`, text, cls: "rb-p rb-li", n: i + 1 })),
    ];
  }),
];

const monthBlocks = ({ data, variant }) =>
  data.monthly.flatMap((entry, m) => {
    const [name, ...rest] = entry.month.split(" ");
    return [
      {
        key: `month-${m}`,
        keepNext: true,
        kind: "month",
        breakBefore: variant === "screen" && m > 0,
        toc: entry.month,
        node: (
          <header className="rb-month">
            <h3>
              {name} <small>{rest.join(" ")}</small>
            </h3>
            <span className="rb-year" aria-hidden="true">
              {data.monthly.map((_, i) => (
                <i key={i} className={i === m ? "is-on" : undefined} />
              ))}
            </span>
          </header>
        ),
      },
      ...prose(`month-${m}`, entry.paragraphs),
    ];
  });

const BUILDERS = {
  profile: profileBlocks,
  charts: chartBlocks,
  dasha: dashaBlocks,
  favourable: favourableBlocks,
  gems: gemBlocks,
  yearly: yearlyBlocks,
  monthly: monthBlocks,
};

export const buildBlocks = ({ data, content, chapters, geom, variant, now }) => {
  const cols = (geom.w - 2 * geom.mx) / geom.fs >= 25 ? 2 : 1;
  return chapters.flatMap((chapter) => {
    const head = {
      key: chapter.id,
      keepNext: true,
      breakBefore: true,
      kind: "chapter",
      chapterStart: true,
      node: (
        <header className="rb-ch">
          <span>Chapter {Number(chapter.number)}</span>
          <h2>{chapter.title}</h2>
          <i aria-hidden="true" />
        </header>
      ),
    };
    const body = BUILDERS[chapter.id]({ data, content, geom, variant, now, cols }).filter(Boolean);
    return [head, ...body].map((block) => ({ ...block, chapter }));
  });
};