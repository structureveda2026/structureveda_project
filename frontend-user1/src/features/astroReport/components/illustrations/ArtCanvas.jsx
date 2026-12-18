/**
 * Shared SVG canvas for the line-art illustrations (200×140, gold on navy).
 * Children draw with `currentColor`, so the parent card controls the tint.
 */
const ArtCanvas = ({ children, className = "" }) => (
  <svg
    viewBox="0 0 200 140"
    className={`h-full w-full ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

export default ArtCanvas;