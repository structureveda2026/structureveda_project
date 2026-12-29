/**
 * Where the sign number and the planets go inside each house of the 400 x 400 chart.
 * The sign sits in the inner corner; planets share the wide part, so even a crowded
 * house never runs over its lines.
 */
const KITES = {
  1: { x: 200, y: 105, sign: { x: 200, y: 184 } },
  4: { x: 105, y: 200, sign: { x: 180, y: 205 } },
  7: { x: 200, y: 295, sign: { x: 200, y: 226 } },
  10: { x: 295, y: 200, sign: { x: 220, y: 205 } },
};
const FLAT = { 2: [105, 1], 12: [295, 1], 6: [105, -1], 8: [295, -1] }; // top (1) and bottom (-1) edge
const TALL = { 3: [105, 1], 5: [295, 1], 11: [105, -1], 9: [295, -1] }; // left (1) and right (-1) edge

/** `count` items in rows of at most `per`, as [row, offset from the middle, rows]. */
const rowsOf = (count, per) => {
  const rows = Math.ceil(count / per);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / per);
    const inRow = row === rows - 1 ? count - per * (rows - 1) : per;
    return [row, (i % per) - (inRow - 1) / 2, rows];
  });
};

export const houseLayout = (house, count) => {
  if (KITES[house]) {
    const { x, y, sign } = KITES[house];
    return {
      sign,
      slots: rowsOf(count, 3).map(([row, off, rows]) => ({ x: x + off * 32, y: y + 6 + (row - (rows - 1) / 2) * 23 })),
    };
  }
  if (FLAT[house]) {
    const [x, side] = FLAT[house];
    const edge = side > 0 ? 34 : 378;
    return {
      sign: { x, y: side > 0 ? 88 : 321 },
      slots: rowsOf(count, 4).map(([row, off]) => ({ x: x + off * 31, y: edge + side * row * 21 })),
    };
  }
  const [y, side] = TALL[house];
  return {
    sign: { x: side > 0 ? 84 : 316, y: y + 5 },
    slots: rowsOf(count, 5).map(([col, off]) => ({ x: (side > 0 ? 30 : 370) + side * col * 27, y: y + 6 + off * 21 })),
  };
};