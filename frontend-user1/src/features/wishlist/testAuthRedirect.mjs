import assert from "assert/strict";
import { resolveAuthRedirect } from "../auth/authRedirect.js";

// Test internal return-destination resolution and open-redirect guard
assert.equal(
  resolveAuthRedirect({ state: { from: "/yagya-puja/puja/rudrabhishek-puja" } }),
  "/yagya-puja/puja/rudrabhishek-puja",
);
assert.equal(
  resolveAuthRedirect({
    state: { from: { pathname: "/yagya-puja/yagya", search: "?tab=all", hash: "#top" } },
  }),
  "/yagya-puja/yagya?tab=all#top",
);
assert.equal(
  resolveAuthRedirect({ search: "?redirect=%2Fwishlist" }),
  "/wishlist",
);
assert.equal(
  resolveAuthRedirect({ state: { from: "https://evil.example.com" } }),
  "/",
);
assert.equal(
  resolveAuthRedirect({ state: { from: "//evil.example.com" } }),
  "/",
);
assert.equal(resolveAuthRedirect({ state: { from: "/login" } }), "/");
assert.equal(resolveAuthRedirect({}), "/");

console.log("PASS: Auth return-destination redirect validation passed.");
