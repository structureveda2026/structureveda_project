import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import SamplePageFrame from "./SamplePageFrame";

const SWIPE_THRESHOLD = 50;

/**
 * Full-screen viewer for the sample gallery.
 * Rendered in a portal so transformed ancestors (scroll-reveal wrappers)
 * can't break `position: fixed`. Supports Esc, arrow keys, backdrop click,
 * prev/next buttons and touch swipe; locks page scroll while open.
 */
const Lightbox = ({ items, index, placeholderArt, onClose, onNavigate }) => {
  const closeRef = useRef(null);
  const touchStartX = useRef(null);
  const total = items.length;
  const item = items[index];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") onNavigate(1);
      else if (event.key === "ArrowLeft") onNavigate(-1);
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose, onNavigate]);

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD) return;
    onNavigate(delta < 0 ? 1 : -1);
  };

  const navButton =
    "absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-[#c5a15d]/60 bg-[#101a35]/80 text-[#e6cc93] transition hover:border-[#e6cc93] hover:bg-[#c5a15d]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6cc93] sm:grid";

  return createPortal(
    <div
      className="ar-lightbox fixed inset-0 z-[100] flex flex-col bg-[#060b1c]/95 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Sample report preview: ${item.title}`}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex items-center justify-between px-5 py-4 sm:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e6cc93]">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="grid h-11 w-11 place-items-center rounded-full border border-[#c5a15d]/60 text-[#e6cc93] transition hover:border-[#e6cc93] hover:bg-[#c5a15d]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6cc93]"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-20">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onNavigate(-1);
          }}
          aria-label="Previous page"
          className={`${navButton} left-4`}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>

        <div
          key={item.id}
          className="ar-lightbox-page aspect-[3/4] h-full max-h-full w-auto max-w-full overflow-hidden rounded-xl border border-[#c5a15d]/45 shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
          onClick={(event) => event.stopPropagation()}
        >
          <SamplePageFrame
            item={item}
            Art={placeholderArt[item.id]}
            fit="contain"
            large
          />
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onNavigate(1);
          }}
          aria-label="Next page"
          className={`${navButton} right-4`}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="px-5 pb-6 text-center sm:pb-8">
        <p className="ar-heading text-[1.2rem] text-white sm:text-[1.4rem]">
          {item.title}
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#f7f3e9]/50 sm:hidden">
          Swipe to browse
        </p>
      </div>
    </div>,
    document.body,
  );
};

export default Lightbox;