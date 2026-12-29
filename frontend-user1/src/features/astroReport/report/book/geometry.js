/** Text sizes offered in the reader ("Aa" menu). */
export const TEXT_STEPS = [
  { label: "Normal", factor: 1 },
  { label: "Large", factor: 1.15 },
  { label: "Extra large", factor: 1.32 },
];

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const even = (n) => Math.floor(n / 2) * 2;

/**
 * Page size for the space available. The page follows the screen and the type size
 * stays constant, so text is never shrunk to fit a phone. Below the minimum page
 * size (very small windows) the whole page is scaled instead.
 */
export const screenGeometry = (aw, ah, step) => {
  const single = aw < 900;
  const roomH = ah - (single ? 20 : 40);
  const h = even(clamp(roomH, single ? 500 : 600, 860));
  const w = even(single ? clamp(aw - 20, 300, 600) : clamp(Math.min((aw - 160) / 2, h * 0.76), 380, 640));
  const scale = Math.min(roomH / h, single ? (aw - 20) / w : (aw - 160) / (2 * w), 1.35);
  return {
    single,
    w,
    h,
    scale,
    mx: single ? Math.round(clamp(w * 0.075, 22, 52)) : Math.round(w * 0.105),
    mt: single ? 50 : 60,
    mb: single ? 44 : 54,
    fs: (single ? 16.5 : 16) * TEXT_STEPS[step].factor,
  };
};

/** The PDF: A4 at 96dpi, with the generous margins of a printed book. */
export const PRINT_GEOMETRY = { single: true, w: 794, h: 1122, scale: 1, mx: 96, mt: 92, mb: 84, fs: 17.5 };

/** The text column of a page. */
export const flowStyle = (geom) => ({ width: geom.w - 2 * geom.mx, fontSize: geom.fs });