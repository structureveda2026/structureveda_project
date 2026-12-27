import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";

import BookPage from "./BookPage";
import { shadeAt, stripAngles } from "./curl";

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const easeOut = (t) => 1 - (1 - t) ** 3;
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const INTERACTIVE = "a, button, input, select, textarea";

/**
 * The open pages and the page that is turning.
 *
 * `pos` counts openings: with two pages side by side, opening s shows pages
 * 2s-1 and 2s; on a phone it is simply the page number. A turning page is cut into
 * hinged slices so it bends like paper. Its position is written straight to the
 * DOM on every frame; React only renders when a turn starts and ends.
 *
 * ref: { turn(+1 | -1), goTo(pos) }
 */
const BookStage = ({ ref, pages, geom, pos, onPos, report, toc, onOpen, label }) => {
  const { single, w, h, scale } = geom;
  const last = single ? pages.length - 1 : pages.length / 2;
  const strips = single ? 8 : 12;
  const slice = w / strips;

  const [flip, setFlip] = useState(null); // { from, to, dir, start, drag }
  const flipRef = useRef(null);
  const progress = useRef(0);
  const frame = useRef(0);
  const queued = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);

  const book = useRef(null);
  const slices = useRef([]);
  const shadeUnder = useRef(null);
  const shadeOver = useRef(null);

  // A closed book is centred on its cover; an open one on its spine.
  const offsetAt = useCallback((s) => (single ? 0 : s === 0 ? -w / 2 : s === last ? w / 2 : 0), [single, w, last]);

  const paint = useCallback(
    (p) => {
      progress.current = p;
      const f = flipRef.current;
      if (!f || !book.current) return;
      const angles = stripAngles(p, strips);
      angles.forEach((angle, i) => {
        const node = slices.current[i];
        if (!node) return;
        const turn = i === 0 ? angle : angle - angles[i - 1];
        node.style.transform = `translateX(${i === 0 ? 0 : slice}px) rotateY(${-turn}deg)`;
        // Light changes smoothly from one slice into the next.
        const before = angles[i - 1] ?? angle;
        const after = angles[i + 1] ?? angle;
        node.style.setProperty("--s0", shadeAt((before + angle) / 2).toFixed(3));
        node.style.setProperty("--s1", shadeAt((angle + after) / 2).toFixed(3));
      });
      const t = f.dir > 0 ? p : 1 - p;
      const x = offsetAt(f.from) + (offsetAt(f.to) - offsetAt(f.from)) * t;
      book.current.style.transform = `translateX(${x}px)`;
      if (shadeUnder.current) shadeUnder.current.style.opacity = (Math.sin(Math.PI * Math.min(1, p * 1.2)) * 0.9).toFixed(3);
      if (shadeOver.current) shadeOver.current.style.opacity = (Math.sin(Math.PI * p) * 0.9).toFixed(3);
    },
    [offsetAt, slice, strips],
  );

  const begin = useCallback((next) => {
    flipRef.current = next;
    progress.current = next.dir > 0 ? 0 : 1;
    setFlip(next);
  }, []);

  const settle = useCallback(
    (to) => {
      flipRef.current = null;
      setFlip(null);
      onPos(to);
    },
    [onPos],
  );

  /** Finish the turn (or let the page fall back) from wherever it is now. */
  const release = useCallback(
    (complete, ms, ease = easeInOut) => {
      const f = flipRef.current;
      if (!f) return;
      cancelAnimationFrame(frame.current);
      const start = progress.current;
      const end = (f.dir > 0) === complete ? 1 : 0;
      const duration = Math.max(160, ms * Math.abs(end - start));
      const t0 = performance.now();
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - t0) / duration));
        paint(start + (end - start) * ease(t));
        if (t < 1) frame.current = requestAnimationFrame(tick);
        else settle(complete ? f.to : f.from);
      };
      frame.current = requestAnimationFrame(tick);
    },
    [paint, settle],
  );

  const goTo = useCallback(
    (target) => {
      const to = Math.max(0, Math.min(last, target));
      if (flipRef.current) {
        queued.current = to; // finish the current page first, quickly
        if (!drag.current) release(true, 260, easeOut);
        return;
      }
      if (to === pos) return;
      if (reducedMotion()) {
        onPos(to);
        return;
      }
      begin({ from: pos, to, dir: to > pos ? 1 : -1 });
    },
    [begin, last, onPos, pos, release],
  );

  const turn = useCallback((dir) => goTo((queued.current ?? flipRef.current?.to ?? pos) + dir), [goTo, pos]);
  useImperativeHandle(ref, () => ({ turn, goTo }), [turn, goTo]);

  // First frame of a turn: place the slices before the browser paints, then animate.
  useLayoutEffect(() => {
    if (!flip) return;
    paint(progress.current);
    if (!flip.drag) release(true, single ? 720 : 950);
  }, [flip, paint, release, single]);

  // Resting position, and any turn asked for while the last one was finishing.
  useLayoutEffect(() => {
    if (!flip && book.current) book.current.style.transform = `translateX(${offsetAt(pos)}px)`;
  }, [flip, offsetAt, pos]);
  useEffect(() => {
    if (flip || queued.current === null) return;
    const to = queued.current;
    queued.current = null;
    if (to !== pos) goTo(to);
  }, [flip, goTo, pos]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /* ---------- Drag / swipe ---------- */
  const sideOf = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (event.clientX - box.left) / box.width;
  };

  /** Pulling a margin must not start a text selection. */
  const onMouseDown = (event) => {
    const x = sideOf(event);
    if ((x <= 0.14 || x >= 0.86) && !event.target.closest(INTERACTIVE)) event.preventDefault();
  };

  const onPointerDown = (event) => {
    moved.current = false;
    if (flipRef.current || event.button !== 0 || event.target.closest(INTERACTIVE)) return;
    // With a mouse only the outer margins pull the page, so text stays selectable.
    const x = sideOf(event);
    if (event.pointerType === "mouse" && x > 0.14 && x < 0.86) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, t: event.timeStamp, active: false };
  };

  const onPointerMove = (event) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.x;
    if (!d.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - d.y)) return;
      const dir = dx < 0 ? 1 : -1;
      const to = pos + dir;
      if (to < 0 || to > last || reducedMotion()) {
        drag.current = reducedMotion() ? { ...d, swipe: dir } : null;
        return;
      }
      d.active = true;
      d.dir = dir;
      moved.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      begin({ from: pos, to, dir, drag: true });
    }
    const pulled = Math.max(0, d.dir > 0 ? -dx : dx) / (w * scale);
    d.pulled = pulled;
    d.lastDx = dx;
    if (single) paint(d.dir > 0 ? Math.min(1, pulled * 0.8) : Math.max(0, 0.82 - pulled * 0.82));
    else {
      const p = Math.acos(Math.max(-1, 1 - pulled)) / Math.PI;
      paint(d.dir > 0 ? p : 1 - p);
    }
  };

  const endDrag = (event) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    if (d.swipe) {
      moved.current = true;
      goTo(pos + d.swipe);
      return;
    }
    if (!d.active) return;
    const flick = Math.abs(d.lastDx ?? 0) / Math.max(1, event.timeStamp - d.t) > 0.35;
    const complete = event.type !== "pointercancel" && (flick || (d.pulled ?? 0) > (single ? 0.3 : 0.55));
    release(complete, single ? 520 : 700, easeOut);
  };

  const onClick = (event) => {
    if (moved.current || event.target.closest(INTERACTIVE) || window.getSelection()?.toString()) return;
    const x = sideOf(event);
    if (pos === 0) turn(1);
    else if (!single && pos === last) turn(-1);
    else if (x > 0.78) turn(1);
    else if (x < 0.22) turn(-1);
  };

  /* ---------- What is on each side ---------- */
  const shared = useMemo(() => ({ geom, report, toc, onOpen }), [geom, report, toc, onOpen]);
  const at = (i) => pages[i] ?? null;
  const leftOf = (s) => at(2 * s - 1);
  const rightOf = (s) => (s === last ? null : at(2 * s));

  let left = null;
  let right;
  let front = null;
  let back = null;
  if (single) {
    right = at(flip ? (flip.dir > 0 ? flip.to : flip.from) : pos);
    if (flip) front = at(flip.dir > 0 ? flip.from : flip.to);
  } else if (flip) {
    const [low, high] = flip.dir > 0 ? [flip.from, flip.to] : [flip.to, flip.from];
    left = leftOf(low);
    right = rightOf(high);
    front = rightOf(low);
    back = leftOf(high);
  } else {
    left = leftOf(pos);
    right = rightOf(pos);
  }

  // Thickness of the unread and read pages at the outer edges.
  const depth = (n) => Math.min(7, Math.ceil(n / 5));
  const read = flip ? Math.min(flip.from, flip.to) : pos;
  const unread = last - (flip ? Math.max(flip.from, flip.to) : pos);

  const renderSlice = (i) => (
    <div
      key={i}
      ref={(node) => {
        slices.current[i] = node;
      }}
      className="rb-slice"
      style={{ width: slice, height: h }}
    >
      <div className="rb-face" style={{ width: slice + 0.6 }}>
        <div style={{ transform: `translateX(${-i * slice}px)` }}>
          <BookPage page={front} side="right" {...shared} />
        </div>
      </div>
      <div className="rb-face is-back" style={{ width: slice + 0.6 }}>
        <div style={{ transform: `translateX(${-(w - (i + 1) * slice)}px)` }}>
          <BookPage page={back} side="left" {...shared} />
        </div>
      </div>
      {i + 1 < strips && renderSlice(i + 1)}
    </div>
  );

  return (
    <div
      className={`rb-stage${single ? " is-single" : ""}`}
      style={{ width: (single ? w : 2 * w) * scale, height: h * scale }}
      role="group"
      aria-roledescription="book"
      aria-label={label}
      onMouseDown={onMouseDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClick={onClick}
    >
      <div className="rb-scale" style={{ width: single ? w : 2 * w, height: h, transform: `scale(${scale})` }}>
        <div ref={book} className="rb-book">
          {!single && left && (
            <div className="rb-side is-left" style={{ width: w, "--depth": `${depth(read)}px` }}>
              <BookPage page={left} side="left" {...shared} />
              <span ref={shadeOver} className="rb-cast" />
            </div>
          )}
          {right && (
            <div className="rb-side is-right" style={{ width: w, left: single ? 0 : w, "--depth": `${depth(unread)}px` }}>
              <BookPage page={right} side="right" {...shared} />
              <span ref={shadeUnder} className="rb-cast" />
            </div>
          )}
          {flip && (
            <div className="rb-turning" style={{ left: single ? 0 : w }} aria-hidden="true" inert>
              {renderSlice(0)}
            </div>
          )}
        </div>
      </div>
      {pos > 0 && <span className="rb-edge is-left" aria-hidden="true" />}
      {pos < last && <span className="rb-edge is-right" aria-hidden="true" />}
    </div>
  );
};

export default BookStage;