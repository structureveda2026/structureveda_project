import { useMemo } from "react";

import ChapterShell from "./ChapterShell";
import useScrollSpy from "../hooks/useScrollSpy";

const monthId = (i) => `month-${i + 1}`;

const goTo = (id) => {
  const node = document.getElementById(id);
  if (!node) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
};

/** A month ribbon that follows you down a timeline of month cards. */
const MonthlyChapter = ({ chapter, data }) => {
  const months = data.monthly;
  const ids = useMemo(() => months.map((_, i) => monthId(i)), [months]);
  const active = useScrollSpy(ids, "-30% 0px -60% 0px");

  return (
    <ChapterShell chapter={chapter} className="arv-monthly">
      <nav className="arv-ribbon" aria-label="Jump to a month">
        {months.map((m, i) => {
          const [name] = m.month.split(" ");
          return (
            <button
              key={m.month}
              type="button"
              className={`arv-chip${active === monthId(i) ? " is-active" : ""}`}
              aria-current={active === monthId(i) ? "true" : undefined}
              onClick={() => goTo(monthId(i))}
            >
              {name.slice(0, 3)}
            </button>
          );
        })}
      </nav>

      <ol className="arv-timeline-list">
        {months.map((m, i) => {
          const [name, ...rest] = m.month.split(" ");
          return (
            <li key={m.month} id={monthId(i)} className="arv-month">
              <span className="arv-month-dot" aria-hidden="true" />
              <header>
                <span className="arv-month-no ar-heading" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="ar-heading">
                  {name} <small>{rest.join(" ")}</small>
                </h3>
              </header>
              {m.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </li>
          );
        })}
      </ol>
    </ChapterShell>
  );
};

export default MonthlyChapter;