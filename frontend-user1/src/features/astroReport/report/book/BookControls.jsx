import { ChevronLeft, ChevronRight, Download, List, Maximize2, Minimize2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import { TEXT_STEPS } from "./geometry";
import { useReportPrice } from "../../hooks/useReportPrice";

export const BookTopBar = ({ content, cover, mode, onDownload }) => {
  const price = useReportPrice();
  return (
  <header className="rb-top">
    <Link to="/astro-report" className="rb-brand">
      {content.brand.name}
    </Link>
    <p>{mode === "sample" ? "Sample report" : cover.name}</p>
    <div>
      {onDownload && (
        <button type="button" className="rb-btn" onClick={onDownload}>
          <Download size={17} aria-hidden="true" />
          <span>Download PDF</span>
        </button>
      )}
      {mode === "sample" && (
        <Link to="/astro-report#birth-details" className="rb-btn is-gold">
          <span className="rb-wide">Get my report&nbsp;</span>
          {price.display}
        </Link>
      )}
    </div>
  </header>
);
}

export const BookBar = ({ pos, last, place, count, onTurn, onSlide, onContents, step, onStep, full, onFull }) => (
  <nav className="rb-bar" aria-label="Report pages">
    <button type="button" className="rb-icon" onClick={onContents} aria-label="Contents" title="Contents">
      <List size={20} aria-hidden="true" />
    </button>
    <button type="button" className="rb-icon" onClick={() => onTurn(-1)} disabled={pos === 0} aria-label="Previous page">
      <ChevronLeft size={22} aria-hidden="true" />
    </button>
    <div className="rb-slider">
      <p aria-live="polite">
        <span>{place}</span>
        {count && <b>{count}</b>}
      </p>
      <input
        type="range"
        min={0}
        max={last}
        value={pos}
        onChange={(event) => onSlide(Number(event.target.value))}
        style={{ "--at": `${last ? (pos / last) * 100 : 0}%` }}
        aria-label="Go to page"
        aria-valuetext={count ? `${place}, ${count}` : place}
      />
    </div>
    <button type="button" className="rb-icon" onClick={() => onTurn(1)} disabled={pos === last} aria-label="Next page">
      <ChevronRight size={22} aria-hidden="true" />
    </button>
    <button
      type="button"
      className="rb-icon rb-aa"
      onClick={onStep}
      aria-label={`Text size: ${TEXT_STEPS[step].label}. Change`}
      title={`Text size: ${TEXT_STEPS[step].label}`}
    >
      A<small>{["", "+", "++"][step]}</small>
    </button>
    {onFull && (
      <button
        type="button"
        className="rb-icon rb-full"
        onClick={onFull}
        aria-label={full ? "Leave full screen" : "Full screen"}
        title={full ? "Leave full screen" : "Full screen"}
      >
        {full ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
      </button>
    )}
  </nav>
);

/** Slide-in contents list. A native <dialog>, so focus and Escape are handled by the browser. */
export const ContentsDrawer = ({ open, toc, currentKey, onOpen, onClose }) => {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="rb-drawer"
      aria-label="Contents"
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
    >
      <div>
        <header>
          <h2>Contents</h2>
          <button type="button" className="rb-icon" onClick={onClose} aria-label="Close contents">
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <ol>
          {toc.map((entry) => (
            <li key={entry.key} className={entry.level ? "is-sub" : undefined}>
              <button
                type="button"
                aria-current={entry.key === currentKey ? "page" : undefined}
                onClick={() => {
                  onClose();
                  onOpen(entry.key);
                }}
              >
                <span>{entry.title}</span>
                <b>{entry.number}</b>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </dialog>
  );
};