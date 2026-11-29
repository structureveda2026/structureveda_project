const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC_ROOT = path.resolve(ROOT, "../..");

let passed = 0;
let failed = 0;

function assert(cond, msg) {
  if (cond) {
    console.log(`[PASS] ${msg}`);
    passed++;
  } else {
    console.error(`[FAIL] ${msg}`);
    failed++;
  }
}

console.log("================================================================");
console.log(" RICH TEXT DESCRIPTION RENDERING & SANITIZATION TEST SUITE");
console.log("================================================================\n");

// 1. Component & DOMPurify checks
const compPath = path.join(ROOT, "components/RitualRichTextDescription.jsx");
assert(fs.existsSync(compPath), "RitualRichTextDescription.jsx exists");
const compCode = fs.readFileSync(compPath, "utf8");
assert(compCode.includes('import DOMPurify from "dompurify"'), "Uses DOMPurify for HTML sanitization");
assert(compCode.includes("ALLOWED_TAGS") && compCode.includes("FORBID_TAGS"), "Configures explicit ALLOWED_TAGS and FORBID_TAGS");
assert(compCode.includes("FORBID_ATTR") && compCode.includes("onclick") && compCode.includes("onerror"), "Blocks inline event handler attributes");
assert(compCode.includes("noopener noreferrer"), "Enforces rel='noopener noreferrer' on target='_blank' links");
assert(compCode.includes("hasHtmlTags") && compCode.includes("stripHtmlToPlainText"), "Provides plain-text detection and HTML stripping helpers");

// 2. CSS Typography checks
const cssCode = fs.readFileSync(path.join(SRC_ROOT, "index.css"), "utf8");
assert(cssCode.includes(".veda-rich-text"), "index.css defines .veda-rich-text typography");
assert(cssCode.includes(".veda-rich-text h2") && cssCode.includes(".veda-rich-text h3"), "Styles h2 and h3 headings");
assert(cssCode.includes(".veda-rich-text ul") && cssCode.includes(".veda-rich-text ol"), "Restores disc/decimal list styles overridden by Tailwind Preflight");
assert(cssCode.includes(".veda-rich-text strong") && cssCode.includes(".veda-rich-text a"), "Styles bold text and links");

// 3. All 5 ritual detail pages wired to RitualRichTextDescription
const detailPages = [
  "PujaServiceDetails.jsx",
  "YagyaServiceDetails.jsx",
  "HomaServiceDetails.jsx",
  "JapaServiceDetails.jsx",
  "PathServiceDetails.jsx",
];

for (const page of detailPages) {
  const code = fs.readFileSync(path.join(ROOT, "pages", page), "utf8");
  assert(code.includes("RitualRichTextDescription"), `${page} imports and uses RitualRichTextDescription`);
}

const pujaCode = fs.readFileSync(path.join(ROOT, "pages/PujaServiceDetails.jsx"), "utf8");
assert(pujaCode.includes("stripHtmlToPlainText(service.fullDescription)"), "PujaServiceDetails strips HTML tags when falling back in hero summary");

console.log(`\nTOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
if (failed > 0) process.exit(1);
