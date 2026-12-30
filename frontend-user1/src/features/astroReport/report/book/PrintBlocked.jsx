import { createPortal } from "react-dom";

// Mounted with the sample report only, so printing any other page is unaffected.
const CSS = `
.rb-noprint { display: none; }
@media print {
  body > *:not(.rb-noprint) { display: none !important; }
  body > .rb-noprint { display: block !important; padding: 40px; font: 16px/1.6 Georgia, serif; color: #1a1a1a; }
}`;

/** Printing or "Save as PDF" on the sample report prints this notice instead of the pages. */
const PrintBlocked = () =>
  createPortal(
    <>
      <style>{CSS}</style>
      <p className="rb-noprint">The sample report can only be viewed on the Veda Structure website.</p>
    </>,
    document.body,
  );

export default PrintBlocked;