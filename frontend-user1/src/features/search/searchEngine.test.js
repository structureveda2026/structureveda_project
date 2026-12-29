import test from "node:test";
import assert from "node:assert/strict";

import { buildSearchIndex, searchIndex, tokenize } from "./searchEngine.js";

const index = buildSearchIndex([
  { title: "Sacred Rudrabhishek Puja", group: "Puja", description: "Abhishekam for Lord Shiva", keywords: ["shiva"], path: "/a" },
  { title: "Navagraha Homa", group: "Homa", description: "Planetary fire ritual", keywords: ["planets"], path: "/b" },
  { title: "Veda Store", group: "Shop", description: "Rudraksha and yantras", keywords: ["buy"], path: "/c" },
]);

test("blank queries return nothing", () => {
  assert.deepEqual(searchIndex(index, "   "), []);
  assert.deepEqual(tokenize("  Hello,   World! "), ["hello", "world"]);
});

test("every word must match, and title matches rank first", () => {
  assert.equal(searchIndex(index, "rudra")[0].path, "/a");
  assert.deepEqual(searchIndex(index, "rudrabhishek shiva").map((e) => e.path), ["/a"]);
  assert.deepEqual(searchIndex(index, "rudrabhishek planets"), []);
});

test("keyword and description matches work, and nonsense finds nothing", () => {
  assert.equal(searchIndex(index, "planets")[0].path, "/b");
  assert.equal(searchIndex(index, "yantras")[0].path, "/c");
  assert.deepEqual(searchIndex(index, "zzzz"), []);
});