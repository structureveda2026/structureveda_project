/**
 * Compact North-Indian-style kundali glyph (square, diagonals, inner diamond).
 * Inherits colour from `currentColor` so it matches lucide icons beside it.
 */
const KundaliIcon = ({ size = 20, strokeWidth = 1.6, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <rect x="3" y="3" width="18" height="18" rx="1.5" />
    <path d="M3 3 21 21M21 3 3 21" />
    <path d="M12 3 21 12 12 21 3 12Z" />
  </svg>
);

export default KundaliIcon;