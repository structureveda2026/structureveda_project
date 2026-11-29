/**
 * REGRESSION TEST SUITE: Booking Data-Shape & Object-as-React-Child Protection
 *
 * Verifies fixes for:
 * 1. PujaSinglePageBooking.jsx rendering `service.category` object `{ id, name, slug, description }` as React child.
 * 2. RitualBookingContext.jsx calling `.includes()` on `service.category` object during fallback pricing catch block.
 * 3. All 5 SinglePageBooking components handling object-shaped category/purpose fields safely.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    console.log(`[PASS] ${label}`);
    passed++;
  } else {
    console.error(`[FAIL] ${label}`);
    failed++;
  }
}

console.log("================================================================");
console.log(" BOOKING DATA-SHAPE & REACT CHILD REGRESSION TESTS");
console.log("================================================================\n");

// 1. PujaSinglePageBooking.jsx checks
const pujaBookingPath = path.join(ROOT, "components/booking/PujaSinglePageBooking.jsx");
const pujaBookingCode = fs.readFileSync(pujaBookingPath, "utf8");

assert(
  !pujaBookingCode.includes("const ceremonyCategory = specialContext?.category || service?.category || \"Puja\""),
  "PujaSinglePageBooking no longer assigns raw service?.category object directly to ceremonyCategory"
);

assert(
  pujaBookingCode.includes("typeof rawCategory === \"string\"") &&
  pujaBookingCode.includes("rawCategory?.name"),
  "PujaSinglePageBooking safely extracts string or .name from category object"
);

// Simulate runtime evaluation of ceremonyCategory logic across all input shapes
function resolveCeremonyCategory(specialContext, service) {
  const rawCategory = specialContext?.category || service?.category;
  return typeof rawCategory === "string" ? rawCategory : rawCategory?.name || "Puja";
}

assert(
  resolveCeremonyCategory(null, { category: { id: "uuid", name: "Shiva & Rudra Pujas", slug: "shiva-rudra", description: "..." } }) === "Shiva & Rudra Pujas",
  "Runtime simulation: Puja service with backend category object resolves to string 'Shiva & Rudra Pujas'"
);
assert(
  resolveCeremonyCategory(null, { category: "Special Puja - Shodasha Samskar" }) === "Special Puja - Shodasha Samskar",
  "Runtime simulation: Shodasha Samskar with string category resolves to string"
);
assert(
  resolveCeremonyCategory({ category: "Special Puja - Birthday Puja" }, { category: { id: "1", name: "Homa" } }) === "Special Puja - Birthday Puja",
  "Runtime simulation: specialContext.category string overrides service.category"
);
assert(
  resolveCeremonyCategory(null, { category: null }) === "Puja",
  "Runtime simulation: null category safely falls back to 'Puja'"
);

// 2. RitualBookingContext.jsx checks
const contextPath = path.join(ROOT, "context/RitualBookingContext.jsx");
const contextCode = fs.readFileSync(contextPath, "utf8");

assert(
  !contextCode.includes("service?.category?.includes("),
  "RitualBookingContext no longer calls .includes() directly on potentially-object service?.category"
);
assert(
  contextCode.includes("typeof service?.category === \"string\"") &&
  contextCode.includes("service?.category?.name"),
  "RitualBookingContext safely extracts categoryName string before .includes('Samskar')"
);

// 3. Scan all 5 SinglePageBooking components for unsafe direct service.category or service.purposeDetails rendering
const bookingFiles = [
  "PujaSinglePageBooking.jsx",
  "YagyaSinglePageBooking.jsx",
  "HomaSinglePageBooking.jsx",
  "JapaSinglePageBooking.jsx",
  "PathSinglePageBooking.jsx",
];

for (const file of bookingFiles) {
  const code = fs.readFileSync(path.join(ROOT, "components/booking", file), "utf8");
  const hasUnsafeCategoryRender = /\{service\??\.category\}/.test(code);
  const hasUnsafePurposeDetailsRender = /\{service\??\.purposeDetails\}/.test(code);
  assert(!hasUnsafeCategoryRender, `${file} does not render raw {service?.category} in JSX`);
  assert(!hasUnsafePurposeDetailsRender, `${file} does not render raw {service?.purposeDetails} in JSX`);
}

console.log("\n================================================================");
console.log(`TOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log("================================================================");

if (failed > 0) process.exit(1);
