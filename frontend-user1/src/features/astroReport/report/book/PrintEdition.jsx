import { useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { buildBlocks } from "./bookBlocks";
import BookPage from "./BookPage";
import { PRINT_GEOMETRY } from "./geometry";
import Paginator from "./Paginator";
import { assemble } from "./paginate";
import { buildToc } from "./toc";

// Mounted with the report only, so printing any other page of the site is unaffected.
const PRINT_CSS = `
@page { size: A4; margin: 0; }
@media print {
  html, body { margin: 0 !important; padding: 0 !important; height: auto !important; background: #fff !important; }
  body > *:not(.rb-print) { display: none !important; }
  body > .rb-print { display: block !important; }
}`;

/**
 * The PDF: the same report set as an ordinary printed book (A4, white paper, black
 * type, running heads, page numbers). Hidden on screen; the browser's
 * "Save as PDF" / print shows only this.
 */
const PrintEdition = ({ report, chapters, now }) => {
  const [flow, setFlow] = useState(null);
  const blocks = useMemo(
    () =>
      buildBlocks({
        data: report.data,
        content: report.content,
        chapters,
        geom: PRINT_GEOMETRY,
        variant: "print",
        now,
      }),
    [report, chapters, now],
  );
  const pages = useMemo(() => (flow ? assemble(flow, { spread: false }) : []), [flow]);
  const toc = useMemo(() => buildToc(pages).filter((entry) => entry.level === 0), [pages]);
  return createPortal(
    <>
      <style>{PRINT_CSS}</style>
      <Paginator blocks={blocks} geom={PRINT_GEOMETRY} variant="print" onPages={setFlow} />
      <div className="rb rb--print rb-print" aria-hidden="true">
        {pages.map((page) => (
          <BookPage key={page.id} page={page} geom={PRINT_GEOMETRY} report={report} toc={toc} />
        ))}
      </div>
    </>,
    document.body,
  );
};

export default PrintEdition;