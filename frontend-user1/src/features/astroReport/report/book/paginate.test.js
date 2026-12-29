import test from "node:test";
import assert from "node:assert/strict";

import { assemble, pageOfKey, paginate } from "./paginate.js";
import { screenGeometry } from "./geometry.js";

// Fake type: 10 characters per line, 10px per line, 5px between blocks.
const measure = (blocks) => {
  const lines = (n) => Math.ceil(n / 10) * 10;
  return {
    gap: () => 5,
    height: (i, from) => (blocks[i].text ? lines(blocks[i].text.length - from) : blocks[i].h),
    minHeight: (i) => Math.min(20, lines(blocks[i].text.length)),
    split: (i, from, room) => {
      const fit = Math.floor(room / 10);
      return fit < 2 ? null : from + fit * 10;
    },
  };
};
const run = (blocks, h) => paginate(blocks, h, measure(blocks));

test("text flows over pages without losing or repeating a character", () => {
  const blocks = [{ key: "a", h: 30 }, { key: "b", text: "x".repeat(437) }, { key: "c", h: 20 }];
  const pages = run(blocks, 100);
  let at = 0;
  for (const item of pages.flat().filter((it) => it.index === 1)) {
    assert.equal(item.from, at);
    at = item.to ?? 437;
  }
  assert.equal(at, 437);
  assert.equal(pages.flat().at(-1).index, 2);
});

test("a heading is never left at the foot of a page", () => {
  const blocks = [{ key: "a", h: 70 }, { key: "h", h: 15, keepNext: true }, { key: "p", text: "x".repeat(50) }];
  assert.deepEqual(run(blocks, 100).map((p) => p.map((i) => i.index)), [[0], [1, 2]]);
});

test("breakBefore starts a page, and an oversized block does not loop forever", () => {
  const blocks = [{ key: "a", h: 10 }, { key: "b", h: 10, breakBefore: true }, { key: "c", h: 500 }];
  assert.deepEqual(run(blocks, 100).map((p) => p.map((i) => i.index)), [[0], [1], [2]]);
});

test("spread books always end with the closing page on the left", () => {
  for (const n of [1, 2, 5, 8]) {
    const pages = assemble(Array.from({ length: n }, () => []), { spread: true });
    assert.equal(pages.length % 2, 0);
    assert.equal(pages.at(-1).type, "closing");
    assert.equal(pages.find((p) => p.type === "contents").number, 1);
  }
  assert.equal(assemble([[]], { spread: false }).length, 4);
});

test("pageOfKey finds the first page of a block", () => {
  const pages = [{ type: "cover" }, { items: [{ block: { key: "x" } }] }, { items: [{ block: { key: "x" } }] }];
  assert.equal(pageOfKey(pages, "x"), 1);
  assert.equal(pageOfKey(pages, "nope"), -1);
});

test("pages always fit the space they are given", () => {
  for (const [aw, ah] of [[360, 560], [390, 700], [768, 900], [1280, 580], [1440, 780], [2560, 1300]]) {
    const g = screenGeometry(aw, ah, 0);
    assert.ok(g.h * g.scale <= ah && g.w * g.scale * (g.single ? 1 : 2) <= aw, `${aw}x${ah}`);
  }
});