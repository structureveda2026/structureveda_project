import { PLANETS, signByNumber } from "./zodiac.js";

/**
 * North-Indian chart geometry on a 400 x 400 canvas.
 * House 1 is the top kite; houses run counter-clockwise (2 = top-left, 4 = left,
 * 7 = bottom, 10 = right). The number inside each house is its SIGN (1 = Aries).
 */
const L = 10;
const R = 390;
const T = 10;
const B = 390;
const C = 200;
const P1 = [105, 105];
const P2 = [295, 105];
const P3 = [295, 295];
const P4 = [105, 295];
const O = [C, C];

const centroid = (points) => [
  points.reduce((sum, p) => sum + p[0], 0) / points.length,
  points.reduce((sum, p) => sum + p[1], 0) / points.length,
];

const SHAPES = {
  1: [[C, T], P2, O, P1],
  2: [[L, T], [C, T], P1],
  3: [[L, T], P1, [L, C]],
  4: [[L, C], P1, O, P4],
  5: [[L, C], P4, [L, B]],
  6: [[L, B], P4, [C, B]],
  7: [[C, B], P4, O, P3],
  8: [[C, B], P3, [R, B]],
  9: [[R, B], P3, [R, C]],
  10: [[R, C], P3, O, P2],
  11: [[R, C], P2, [R, T]],
  12: [[R, T], P2, [C, T]],
};

export const HOUSE_SHAPES = Object.fromEntries(
  Object.entries(SHAPES).map(([house, points]) => [
    Number(house),
    {
      points,
      path: `M${points.map((p) => p.join(" ")).join("L")}Z`,
      center: centroid(points),
      isKite: points.length === 4,
    },
  ]),
);

/** Sign number sitting in `house` for a chart whose first house is `ascSign`. */
export const signInHouse = (ascSign, house) => ((ascSign + house - 2) % 12) + 1;

/** House number (1-12) that `sign` occupies in a chart with the given ascendant sign. */
export const houseOfSign = (ascSign, sign) => ((sign - ascSign + 12) % 12) + 1;

/**
 * Builds the 12 houses of a chart.
 * @returns [{ house, sign, signName, sanskrit, lord, planets: ["Su", ...] }, ...]
 */
export const buildChart = (ascSign, placements) =>
  Array.from({ length: 12 }, (_, index) => {
    const house = index + 1;
    const sign = signInHouse(ascSign, house);
    const info = signByNumber(sign);
    return {
      house,
      sign,
      signName: info.name,
      sanskrit: info.sanskrit,
      lord: info.lord,
      planets: placements.filter((p) => p.sign === sign).map((p) => p.planet),
    };
  });

/** Planet rows for the table next to a chart: planet, sign, house. */
export const planetTable = (ascSign, placements) =>
  placements.map(({ planet, sign }) => ({
    planet,
    name: PLANETS[planet]?.name ?? planet,
    sign,
    signName: signByNumber(sign).name,
    house: houseOfSign(ascSign, sign),
  }));

/** Where to draw `count` planet labels around a house centre: [{x, y}, ...]. */
export const planetSlots = (house, count) => {
  const [cx, cy] = HOUSE_SHAPES[house].center;
  const kite = HOUSE_SHAPES[house].isKite;
  if (count === 0) return [];

  const gap = 17;
  const baseY = cy + 10;
  if (count <= 3 || !kite) {
    return Array.from({ length: count }, (_, i) => ({
      x: cx,
      y: baseY + (i - (count - 1) / 2) * gap,
    }));
  }
  // Kites have room for two columns.
  return Array.from({ length: count }, (_, i) => ({
    x: cx + (i % 2 === 0 ? -20 : 20),
    y: baseY + (Math.floor(i / 2) - (Math.ceil(count / 2) - 1) / 2) * gap,
  }));
};