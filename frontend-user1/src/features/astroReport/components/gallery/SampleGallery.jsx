import { useCallback, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

import Lightbox from "./Lightbox";
import SamplePageFrame from "./SamplePageFrame";

/**
 * Reusable sample-page gallery.
 *
 * `items`: [{ id, title, image, alt }] — `image` may be null (placeholder shown).
 * `placeholderArt`: optional { [id]: Component } used only for placeholders.
 *
 * The strip is a native scroll-snap track, so touch swipe works on mobile for
 * free; arrow buttons handle desktop. Clicking a page opens the lightbox.
 */
const SampleGallery = ({ items, placeholderArt = {} }) => {
  const trackRef = useRef(null);
  const triggerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    setEdges({
      start: track.scrollLeft <= 4,
      end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 4,
    });
  };

  const scrollByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector("[data-gallery-card]");
    const step = (card ? card.getBoundingClientRect().width : 300) + 20;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: direction * step, behavior: reduced ? "auto" : "smooth" });
  };

  const openAt = (index, event) => {
    triggerRef.current = event.currentTarget;
    setActiveIndex(index);
  };

  const close = useCallback(() => {
    setActiveIndex(null);
    triggerRef.current?.focus?.();
  }, []);

  const navigate = useCallback(
    (direction) => {
      setActiveIndex((current) =>
        current === null ? current : (current + direction + items.length) % items.length,
      );
    },
    [items.length],
  );

  const arrow =
    "grid h-12 w-12 place-items-center rounded-full border border-[#c5a15d]/60 text-[#e6cc93] transition hover:border-[#e6cc93] hover:bg-[#c5a15d]/20 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#c5a15d]/60 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6cc93]";

  return (
    <div>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="ar-no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-6 pt-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0"
        aria-label="Sample report pages"
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            data-gallery-card
            onClick={(event) => openAt(index, event)}
            aria-label={`Enlarge sample page: ${item.title}`}
            className="ar-sample-card group relative w-[76%] shrink-0 snap-center text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e6cc93] min-[520px]:w-[46%] lg:w-[31%] lg:snap-start"
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#c5a15d]/45 bg-white shadow-[0_20px_50px_rgba(4,8,24,0.45)] transition-all duration-500 group-hover:-translate-y-2 group-hover:border-[#e6cc93] group-hover:shadow-[0_30px_64px_rgba(4,8,24,0.55),0_0_40px_rgba(197,161,93,0.25)]">
              <SamplePageFrame item={item} Art={placeholderArt[item.id]} />

              <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[#101a35]/85 text-[#e6cc93] opacity-100 transition-opacity duration-300 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
                <Maximize2 size={15} aria-hidden="true" />
              </span>
            </div>

            <p className="mt-4 flex items-baseline gap-3">
              <span className="ar-heading text-[1.05rem] text-[#c5a15d]" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-[14.5px] font-semibold leading-snug text-white">
                {item.title}
              </span>
            </p>
          </button>
        ))}
      </div>

      <div className="mt-4 hidden items-center justify-center gap-4 lg:flex">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          disabled={edges.start}
          aria-label="Scroll to previous pages"
          className={arrow}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          disabled={edges.end}
          aria-label="Scroll to next pages"
          className={arrow}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      {activeIndex !== null && (
        <Lightbox
          items={items}
          index={activeIndex}
          placeholderArt={placeholderArt}
          onClose={close}
          onNavigate={navigate}
        />
      )}
    </div>
  );
};

export default SampleGallery;