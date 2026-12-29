import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";

import BlockView from "./BlockView";
import { flowStyle } from "./geometry";
import { createMeasure } from "./measure";
import { paginate } from "./paginate";

/**
 * Lays the blocks out off-screen at the real page width, measures them, and
 * reports the finished pages: [[{ block, from, to }, ...], ...].
 * Runs again when the content, page size or fonts change.
 */
const Paginator = ({ blocks, geom, variant, onPages }) => {
  const ref = useRef(null);
  const [fontTick, setFontTick] = useState(0);

  useEffect(() => {
    const fonts = document.fonts;
    if (!fonts?.addEventListener) return undefined;
    const bump = () => setFontTick((n) => n + 1);
    fonts.addEventListener("loadingdone", bump);
    return () => fonts.removeEventListener("loadingdone", bump);
  }, []);

  useLayoutEffect(() => {
    const measure = createMeasure(ref.current, blocks);
    const pages = paginate(blocks, geom.h - geom.mt - geom.mb, measure);
    measure.dispose();
    onPages(pages.map((page) => page.map(({ index, from, to }) => ({ block: blocks[index], from, to }))));
  }, [blocks, geom, onPages, fontTick]);

  return (
    <div className={`rb rb--${variant} rb-measure`} aria-hidden="true" inert>
      <div ref={ref} className="rb-flow" style={flowStyle(geom)}>
        {blocks.map((block, i) => (
          <div key={block.key} data-b={i} className={`rb-b rb-b-${block.kind ?? "text"}`}>
            <BlockView block={block} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default memo(Paginator);