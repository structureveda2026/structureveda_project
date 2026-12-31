import assert from "node:assert/strict";
import test from "node:test";
import { pickFeatured, resolveDiscount, toCatalog } from "./storeCatalog.js";

const node = (handle, price, extra = {}) => ({
  handle,
  title: handle,
  availableForSale: true,
  variants: { nodes: [{ availableForSale: true, price: { amount: String(price) }, compareAtPrice: null }] },
  ...extra,
});
const coll = (...nodes) => ({ products: { nodes } });

test("discount follows the store's rule", () => {
  assert.deepEqual(resolveDiscount(539, 999, null), { price: 539, compareAtPrice: 999, percent: 46 });
  assert.deepEqual(resolveDiscount(1000, null, 10), { price: 900, compareAtPrice: 1000, percent: 10 });
  assert.deepEqual(resolveDiscount(500, 500, null), { price: 500, compareAtPrice: 500, percent: 0 });
});

test("products are read once each and reviews only when real", () => {
  const catalog = toCatalog({ c0: coll(node("a", 539)), c1: coll(node("a", 539), node("b", 100)), c2: null });
  assert.deepEqual(catalog.products.map((p) => p.handle), ["a", "b"]);
  assert.equal(catalog.products[0].price, 539);
  assert.equal(catalog.products[0].reviewCount, 0);
  assert.equal(catalog.products[0].url, "https://store.vedastructure.com/products/a");
});

test("home picks: mixed categories, bestsellers first, sold-out skipped", () => {
  const catalog = toCatalog({
    c0: coll(node("r1", 1), node("r2", 1, { tags: ["Bestseller"] })),
    c1: coll(node("g1", 1, { availableForSale: false }), node("g2", 1)),
  });
  assert.deepEqual(pickFeatured(catalog, 3).map((p) => p.handle), ["r2", "g2", "r1"]);
});

test("the featured collection wins when the store has one", () => {
  const catalog = toCatalog({ featured: coll({ handle: "r1" }), c0: coll(node("r1", 1), node("r2", 1)) });
  assert.deepEqual(pickFeatured(catalog).map((p) => p.handle), ["r1"]);
});