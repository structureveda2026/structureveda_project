import { ChevronDown } from "lucide-react";
import { useId, useMemo, useState } from "react";

import ChapterShell from "./ChapterShell";
import { buildTimeline, findRunning, prettyDate, yearOf } from "../utils/dasha";
import { dashaColor, dashaName } from "../utils/zodiac";

const Planet = ({ code }) => (
  <span className="arv-pdot">
    <i style={{ background: dashaColor(code) }} />
    {dashaName(code)}
  </span>
);

/** One mahadasha: a header you can open to read its antardasha dates. */
const Mahadasha = ({ md, index, running, runningAd, open, onToggle }) => {
  const panelId = useId();
  const isRunning = running === index;
  const first = md.antardashas.filter((a) => a.ends);

  return (
    <li className={`arv-md${isRunning ? " is-running" : ""}${open ? " is-open" : ""}`}>
      <button type="button" className="arv-md-head" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
        <i className="arv-md-dot" style={{ background: dashaColor(md.planet) }} />
        <span className="arv-md-name">
          <strong className="ar-heading">{dashaName(md.planet)} Mahadasha</strong>
          <small>
            {prettyDate(md.starts)} → {md.ends ? prettyDate(md.ends) : "continues"} · {md.years} years
          </small>
        </span>
        {isRunning && <span className="arv-badge">Running now</span>}
        <ChevronDown size={18} className="arv-md-chev" aria-hidden="true" />
      </button>

      <div id={panelId} className="arv-md-body" hidden={!open}>
        <table className="arv-ad-table">
          <caption className="sr-only">Antardasha periods in the {dashaName(md.planet)} Mahadasha</caption>
          <thead>
            <tr>
              <th scope="col">Antardasha</th>
              <th scope="col">Ends</th>
            </tr>
          </thead>
          <tbody>
            {md.antardashas.map((ad, adIndex) => (
              <tr key={`${ad.planet}-${adIndex}`} className={isRunning && runningAd === adIndex ? "is-running" : ""}>
                <th scope="row">
                  <Planet code={ad.planet} />
                </th>
                <td>
                  {prettyDate(ad.ends)}
                  {isRunning && runningAd === adIndex && <span className="arv-badge arv-badge-sm">Now</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {first.length === 0 && <p className="arv-muted">No dates are listed for this period.</p>}
      </div>
    </li>
  );
};

/** Balance of dasha, what is running today, a lifetime timeline, and every period. */
const DashaChapter = ({ chapter, data }) => {
  const { dasha } = data;
  const [now] = useState(() => new Date());
  const running = useMemo(() => findRunning(dasha.mahadashas, now), [dasha, now]);
  const timeline = useMemo(() => buildTimeline(dasha.mahadashas, now), [dasha, now]);
  const [openSet, setOpenSet] = useState(() => new Set(running.mdIndex >= 0 ? [running.mdIndex] : [0]));

  const toggle = (i) =>
    setOpenSet((current) => {
      const next = new Set(current);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  // Year labels under the bar: skip any that would sit on top of the previous one.
  const scaleLabels = useMemo(() => {
    const kept = [];
    for (const seg of timeline.segments) {
      const previous = kept[kept.length - 1];
      if (!previous || seg.left - previous.left >= 4.5) kept.push(seg);
    }
    return kept;
  }, [timeline]);

  const todayLabel = now.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <ChapterShell chapter={chapter} className="arv-dasha">
      <div className="arv-balance">
        <span className="arv-eyebrow">Balance of Dasa at birth</span>
        <strong className="ar-heading">{dasha.balance}</strong>
      </div>

      {running.md && (
        <div className="arv-running" aria-label={`Running on ${todayLabel}`}>
          <div className="arv-run-card">
            <span className="arv-eyebrow">Running today · {todayLabel}</span>
            <strong className="ar-heading" style={{ color: dashaColor(running.md.planet) }}>
              {dashaName(running.md.planet)} Mahadasha
            </strong>
            <p>
              {prettyDate(running.md.starts)} → {running.md.ends ? prettyDate(running.md.ends) : "continues"}
            </p>
          </div>
          {running.ad && (
            <div className="arv-run-card">
              <span className="arv-eyebrow">Antardasha</span>
              <strong className="ar-heading" style={{ color: dashaColor(running.ad.planet) }}>
                {dashaName(running.ad.planet)} Antardasha
              </strong>
              <p>Until {prettyDate(running.adEnds)}</p>
            </div>
          )}
        </div>
      )}

      <figure className="arv-night arv-timeline" aria-label="Lifetime dasha timeline">
        <figcaption className="arv-eyebrow">Your lifetime in Vimshottari periods</figcaption>
        <div className="arv-tl-scroll">
          <div className="arv-tl-track">
            <div className="arv-tl-bar">
              {timeline.segments.map((seg) => (
                <div
                  key={seg.index}
                  className={`arv-tl-seg${running.mdIndex === seg.index ? " is-running" : ""}`}
                  style={{ left: `${seg.left}%`, width: `${seg.width}%`, background: dashaColor(seg.planet) }}
                  title={`${dashaName(seg.planet)}: ${prettyDate(seg.starts)} → ${prettyDate(seg.ends)}`}
                >
                  {seg.width > 6 ? dashaName(seg.planet).slice(0, 3) : ""}
                </div>
              ))}
              {timeline.marker !== null && (
                <div className="arv-tl-marker" style={{ left: `${timeline.marker}%` }}>
                  <span>Today</span>
                </div>
              )}
            </div>
            <div className="arv-tl-scale" aria-hidden="true">
              {scaleLabels.map((seg) => (
                <span key={seg.index} style={{ left: `${seg.left}%` }}>
                  {yearOf(seg.starts)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </figure>

      <ol className="arv-md-list">
        {dasha.mahadashas.map((md, index) => (
          <Mahadasha
            key={`${md.planet}-${index}`}
            md={md}
            index={index}
            running={running.mdIndex}
            runningAd={running.adIndex}
            open={openSet.has(index)}
            onToggle={() => toggle(index)}
          />
        ))}
      </ol>

      {dasha.notes.length > 0 && (
        <ul className="arv-notes">
          {dasha.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </ChapterShell>
  );
};

export default DashaChapter;