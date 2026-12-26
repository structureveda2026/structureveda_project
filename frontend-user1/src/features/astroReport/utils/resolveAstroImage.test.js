/**
 * Run with:  node --test src/features/astroReport/utils/resolveAstroImage.test.js
 */
import test from "node:test";
import assert from "node:assert/strict";

import { resolveAstroImage } from "./resolveAstroImage.js";

test("empty values mean 'no image' (the built-in illustration is used)", () => {
  for (const empty of [null, undefined, "", "   ", 0, false, {}, [], 42]) {
    assert.equal(resolveAstroImage(empty, "/"), null, String(empty));
  }
});

test("public-folder paths pass through at the site root", () => {
  assert.equal(resolveAstroImage("/images/astro-report/about.jpg", "/"), "/images/astro-report/about.jpg");
  assert.equal(resolveAstroImage("  /images/a.webp  ", "/"), "/images/a.webp");
});

test("a leading 'public' (common slip) is removed", () => {
  assert.equal(resolveAstroImage("public/images/a.jpg", "/"), "/images/a.jpg");
  assert.equal(resolveAstroImage("/public/images/a.jpg", "/"), "/images/a.jpg");
  assert.equal(resolveAstroImage("/publicity/a.jpg", "/"), "/publicity/a.jpg", "must not eat real folders");
});

test("sub-path deployments: public paths get the Vite base prefix exactly once", () => {
  assert.equal(resolveAstroImage("/images/a.jpg", "/shop/"), "/shop/images/a.jpg");
  assert.equal(resolveAstroImage("/images/a.jpg", "/shop"), "/shop/images/a.jpg");
  // an imported asset already contains the base: must not be doubled
  assert.equal(resolveAstroImage("/shop/assets/a-hash.jpg", "/shop/"), "/shop/assets/a-hash.jpg");
});

test("imported assets (Vite URL strings or module objects) work", () => {
  assert.equal(resolveAstroImage("/assets/about-9f3a1c.jpg", "/"), "/assets/about-9f3a1c.jpg");
  assert.equal(resolveAstroImage({ default: "/assets/about-9f3a1c.jpg" }, "/"), "/assets/about-9f3a1c.jpg");
  assert.equal(resolveAstroImage("data:image/png;base64,AAAA", "/shop/"), "data:image/png;base64,AAAA");
});

test("full URLs are left alone", () => {
  assert.equal(resolveAstroImage("https://cdn.example.com/a.jpg", "/shop/"), "https://cdn.example.com/a.jpg");
  assert.equal(resolveAstroImage("//cdn.example.com/a.jpg", "/shop/"), "//cdn.example.com/a.jpg");
  assert.equal(resolveAstroImage("blob:http://x/1", "/shop/"), "blob:http://x/1");
});

test("relative strings are returned as-is (bundler-resolved)", () => {
  assert.equal(resolveAstroImage("images/a.jpg", "/"), "images/a.jpg");
});