/** Run with: node --test src/features/astroReport/report/utils/reportUtils.test.js */
import test from "node:test";
import assert from "node:assert/strict";

import { buildChart, houseOfSign, planetSlots, planetTable, signInHouse, HOUSE_SHAPES } from "./chartLayout.js";
import { buildTimeline, findRunning, parseDMY, prettyDate, yearOf } from "./dasha.js";
import { GEM_TIERS, gemTier } from "./gems.js";
import { buildChapters, contactLinks, introFor } from "./reportModel.js";
import { SIGNS, signByNumber } from "./zodiac.js";

// The sample report's chart (Virgo ascendant, Sagittarius Moon).
const PLACEMENTS = [
  { planet: "Su", sign: 6 }, { planet: "Mo", sign: 9 }, { planet: "Ma", sign: 3 },
  { planet: "Me", sign: 7 }, { planet: "Ju", sign: 8 }, { planet: "Ve", sign: 5 },
  { planet: "Sa", sign: 5 }, { planet: "Ra", sign: 11 }, { planet: "Ke", sign: 5 },
];

test("signs: 12 of them, numbered from Aries, with the right ruler", () => {
  assert.equal(SIGNS.length, 12);
  assert.equal(signByNumber(1).name, "Aries");
  assert.equal(signByNumber(12).name, "Pisces");
  assert.equal(signByNumber(13).name, "Aries", "wraps");
  assert.equal(signByNumber(6).lord, "Mercury");
  assert.equal(signByNumber(9).lord, "Jupiter");
});

test("house <-> sign arithmetic", () => {
  assert.equal(signInHouse(6, 1), 6);
  assert.equal(signInHouse(6, 2), 7);
  assert.equal(signInHouse(6, 8), 1, "wraps past Pisces");
  assert.equal(houseOfSign(6, 6), 1);
  assert.equal(houseOfSign(6, 9), 4);
  assert.equal(houseOfSign(6, 5), 12);
  for (let asc = 1; asc <= 12; asc += 1) {
    for (let house = 1; house <= 12; house += 1) {
      assert.equal(houseOfSign(asc, signInHouse(asc, house)), house);
    }
  }
});

test("Lagna chart reproduces the reference PDF exactly (house -> sign number, planets)", () => {
  const chart = buildChart(6, PLACEMENTS);
  const text = chart.map((h) => `${h.house}:${h.sign}${h.planets.length ? "(" + h.planets.join("+") + ")" : ""}`).join(" ");
  assert.equal(text, "1:6(Su) 2:7(Me) 3:8(Ju) 4:9(Mo) 5:10 6:11(Ra) 7:12 8:1 9:2 10:3(Ma) 11:4 12:5(Ve+Sa+Ke)");
});

test("Moon chart reproduces the reference PDF exactly", () => {
  const chart = buildChart(9, PLACEMENTS);
  const text = chart.map((h) => `${h.house}:${h.sign}${h.planets.length ? "(" + h.planets.join("+") + ")" : ""}`).join(" ");
  assert.equal(text, "1:9(Mo) 2:10 3:11(Ra) 4:12 5:1 6:2 7:3(Ma) 8:4 9:5(Ve+Sa+Ke) 10:6(Su) 11:7(Me) 12:8(Ju)");
});

test("planet table gives each planet's house in the chosen chart", () => {
  const rows = planetTable(6, PLACEMENTS);
  const house = Object.fromEntries(rows.map((r) => [r.planet, r.house]));
  assert.deepEqual(house, { Su: 1, Mo: 4, Ma: 10, Me: 2, Ju: 3, Ve: 12, Sa: 12, Ra: 6, Ke: 12 });
  assert.equal(rows.find((r) => r.planet === "Mo").signName, "Sagittarius");
});

test("geometry: 12 closed shapes, kites are the 4 corner-less houses, centres inside the canvas", () => {
  assert.equal(Object.keys(HOUSE_SHAPES).length, 12);
  const kites = Object.entries(HOUSE_SHAPES).filter(([, s]) => s.isKite).map(([h]) => Number(h));
  assert.deepEqual(kites, [1, 4, 7, 10]);
  for (const shape of Object.values(HOUSE_SHAPES)) {
    assert.ok(shape.path.startsWith("M") && shape.path.endsWith("Z"));
    assert.ok(shape.center.every((c) => c > 0 && c < 400));
  }
});

test("planet labels get distinct slots inside the house", () => {
  for (let house = 1; house <= 12; house += 1) {
    for (const count of [0, 1, 2, 3, 4, 5]) {
      const slots = planetSlots(house, count);
      assert.equal(slots.length, count);
      assert.equal(new Set(slots.map((s) => `${Math.round(s.x)},${Math.round(s.y)}`)).size, count, `house ${house} x${count}`);
    }
  }
});

test("dates: parse, prettify, and treat 00/00/0000 as not applicable", () => {
  assert.equal(parseDMY("03/11/2010").toISOString().slice(0, 10), "2010-11-03");
  assert.equal(parseDMY("00/00/0000"), null);
  assert.equal(parseDMY("31/02/2020"), null);
  assert.equal(parseDMY(null), null);
  assert.equal(prettyDate("03/11/2010"), "3 Nov 2010");
  assert.equal(prettyDate(null), "—");
  assert.equal(yearOf("04/11/2106"), 2106);
});

const MDS = [
  { planet: "Ket", years: 7, starts: "17/10/2007", ends: "03/11/2010", antardashas: [{ planet: "Ket", ends: null }, { planet: "Mar", ends: "17/10/2007" }, { planet: "Rah", ends: "22/10/2007" }, { planet: "Jup", ends: "27/09/2008" }, { planet: "Sat", ends: "06/11/2009" }, { planet: "Mer", ends: "03/11/2010" }] },
  { planet: "Ven", years: 20, starts: "03/11/2010", ends: "03/11/2030", antardashas: [{ planet: "Ven", ends: "05/03/2014" }, { planet: "Sun", ends: "05/03/2015" }, { planet: "Mon", ends: "03/11/2016" }, { planet: "Mar", ends: "03/01/2018" }, { planet: "Rah", ends: "02/01/2021" }, { planet: "Jup", ends: "03/09/2023" }, { planet: "Sat", ends: "03/11/2026" }, { planet: "Mer", ends: "03/09/2029" }, { planet: "Ket", ends: "03/11/2030" }] },
  { planet: "Sun", years: 6, starts: "03/11/2030", ends: "03/11/2036", antardashas: [{ planet: "Sun", ends: "21/02/2031" }] },
  { planet: "Ket", years: 7, starts: "04/11/2123", ends: null, antardashas: [{ planet: "Ket", ends: "01/04/2124" }, { planet: "Jup", ends: null }] },
];
const at = (y, m, d) => new Date(y, m - 1, d, 15, 0, 0);

test("running dasha: Venus > Mercury on 17 Dec 2026 (matches the reference table)", () => {
  const r = findRunning(MDS, at(2026, 12, 17));
  assert.equal(r.md.planet, "Ven");
  assert.equal(r.ad.planet, "Mer");
  assert.equal(r.adEnds, "03/09/2029");
});

test("running dasha: boundaries and edge dates", () => {
  assert.equal(findRunning(MDS, at(2026, 11, 2)).ad.planet, "Sat", "day before Saturn AD ends");
  assert.equal(findRunning(MDS, at(2026, 11, 3)).ad.planet, "Mer", "an end date belongs to the next period");
  assert.equal(findRunning(MDS, at(2010, 11, 3)).md.planet, "Ven", "mahadasha change day");
  assert.equal(findRunning(MDS, at(2008, 1, 1)).md.planet, "Ket");
  assert.equal(findRunning(MDS, at(2008, 1, 1)).ad.planet, "Jup", "skips the not-applicable rows before birth");
  assert.equal(findRunning(MDS, at(2007, 10, 18)).ad.planet, "Rah");
});

test("running dasha: outside the table is reported as -1, never a wrong planet", () => {
  assert.equal(findRunning(MDS, at(2005, 1, 1)).mdIndex, -1, "before birth");
  assert.equal(findRunning(MDS, at(2050, 1, 1)).mdIndex, -1, "gap not covered by this excerpt");
  assert.equal(findRunning([], at(2026, 1, 1)).mdIndex, -1);
  const last = findRunning(MDS, at(2123, 12, 1));
  assert.equal(last.md.planet, "Ket");
  assert.equal(last.ad.planet, "Ket");
  assert.equal(findRunning(MDS, at(2124, 6, 1)).ad, null, "beyond the printed antardashas");
});

test("timeline: segments tile 0-100%, widths follow real durations, marker position", () => {
  const { segments, marker } = buildTimeline(MDS.slice(0, 3), at(2026, 12, 17));
  const sum = segments.reduce((n, s) => n + s.width, 0);
  assert.ok(Math.abs(sum - 100) < 1e-9);
  assert.ok(segments[1].width > segments[0].width * 4, "Venus (20y) is far wider than the 3y Ketu balance");
  assert.equal(segments[0].left, 0);
  assert.ok(Math.abs(segments[1].left - segments[0].width) < 1e-9);
  assert.ok(marker > 0 && marker < segments[0].width + segments[1].width, "today falls inside Venus");
  assert.equal(buildTimeline(MDS.slice(0, 3), at(2005, 1, 1)).marker, null);
  assert.equal(buildTimeline(MDS.slice(0, 3), at(2100, 1, 1)).marker, null);
});

test("gem tiers follow the report's own 75% / 50% rules", () => {
  assert.equal(gemTier(100), GEM_TIERS.lifelong);
  assert.equal(gemTier(76), GEM_TIERS.lifelong);
  assert.equal(gemTier(75), GEM_TIERS.conditional, "'over 75%' means strictly more");
  assert.equal(gemTier(73), GEM_TIERS.conditional);
  assert.equal(gemTier(50), GEM_TIERS.conditional, "50-75% includes 50");
  assert.equal(gemTier(47), GEM_TIERS.ignore);
  assert.equal(gemTier(0), GEM_TIERS.ignore);
});

const CONTENT = {
  chapters: {
    profile: { title: "Birth Details" }, charts: { title: "Birth Charts" }, dasha: { title: "Dasha" },
    favourable: { title: "Favourable", intro: ["shared intro"] }, gems: { title: "Gems", intro: ["gem intro"] },
    yearly: { title: "Yearly" }, monthly: { title: "Monthly" },
  },
};

test("chapters appear only when the report has content, numbered in order", () => {
  const full = buildChapters(
    { profile: { personalRows: [{ label: "a", value: "b" }], astronomyRows: [], avakahadaRows: [] }, charts: {}, dasha: { mahadashas: [{}] }, favourable: { rows: [{}] }, gems: { rows: [{}] }, yearly: { overview: ["x"], sections: [] }, monthly: [{}] },
    CONTENT,
  );
  assert.deepEqual(full.map((c) => `${c.number}:${c.id}`), ["01:profile", "02:charts", "03:dasha", "04:favourable", "05:gems", "06:yearly", "07:monthly"]);

  const short = buildChapters({ yearly: { overview: ["x"], sections: [] }, monthly: [{}] }, CONTENT);
  assert.deepEqual(short.map((c) => `${c.number}:${c.id}`), ["01:yearly", "02:monthly"]);
  assert.deepEqual(buildChapters({}, CONTENT), []);
  assert.equal(buildChapters({ profile: { personalRows: [], astronomyRows: [], avakahadaRows: [] } }, CONTENT).length, 0, "empty profile hides the chapter");
});

test("a report's own intro overrides the shared one", () => {
  assert.deepEqual(introFor("favourable", {}, CONTENT), ["shared intro"]);
  assert.deepEqual(introFor("favourable", { favourable: { intro: ["mine"] } }, CONTENT), ["mine"]);
  assert.deepEqual(introFor("favourable", { favourable: { intro: [] } }, CONTENT), ["shared intro"]);
  assert.deepEqual(introFor("yearly", {}, CONTENT), []);
});

test("contact links are built safely from plain text", () => {
  assert.deepEqual(contactLinks({ phone: "+91 89692 44564", email: "a@b.co", website: "www.vedastructure.com" }), {
    tel: "tel:+918969244564",
    mail: "mailto:a@b.co",
    web: "https://www.vedastructure.com",
  });
  assert.equal(contactLinks({ website: "https://x.com" }).web, "https://x.com");
  assert.equal(contactLinks({}).tel, null);
});