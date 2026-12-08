/**
 * REGRESSION TEST SUITE: Regular Puja Details Data Normalization & Rendering
 *
 * Verifies:
 * 1. Real normalization functions in src/services/pujaCatalogueService.js
 *    (string[] vs object[] procedureSteps, whyPerform, locationType labels,
 *     gallery/banner deduplication, description preservation, FAQ normalization).
 * 2. PujaServiceDetails.jsx rendering, accessibility, category-scoped related services,
 *    dynamic background alternation, and absence of hardcoded service data.
 * 3. Scoped .veda-puja-scope CSS hygiene in src/index.css without altering global tokens.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const TESTS_DIR = __dirname;
const YAGYA_PUJA_DIR = path.resolve(TESTS_DIR, "..");
const SRC_DIR = path.resolve(YAGYA_PUJA_DIR, "../..");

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

// Load real pujaCatalogueService.js functions by stubbing Vite asset/axios imports
function loadPujaCatalogueService() {
  const filePath = path.join(SRC_DIR, "services/pujaCatalogueService.js");
  let src = fs.readFileSync(filePath, "utf8");

  src = src
    .replace(/^import api from "\.\/api\.js";\r?\n/m, "const api = {};\n")
    .replace(/^import (\w+) from "[^"]+\.jpg";\r?\n/gm, 'const $1 = "/mock/$1.jpg";\n')
    .replace(/export const /g, "const ")
    .replace(/export default \{[\s\S]*?\};\s*$/m, "");

  src += "\nmodule.exports = { getServiceFallbackImage, formatModeLabel, formatLocationTypeLabel, mapApiPujaServiceToUi, mapApiPujaServiceDetailToUi };";

  const mod = { exports: {} };
  const wrapper = `(function(module, exports){ ${src} })`;
  vm.runInThisContext(wrapper, { filename: filePath })(mod, mod.exports);
  return mod.exports;
}

console.log("================================================================");
console.log(" REGULAR PUJA SERVICE DETAILS NORMALIZATION & REGRESSION SUITE");
console.log("================================================================\n");

const svc = loadPujaCatalogueService();

// 1. String-array procedureSteps (Admin form / Surya Puja shape)
const suryaLike = svc.mapApiPujaServiceDetailToUi({
  id: "surya-id",
  slug: "surya-puja-worship-of-lord-surya-sun-god",
  name: "Surya Puja",
  shortDescription: "Short summary.",
  fullDescription: "<p>Detailed ceremony description</p>",
  deity: "Surya",
  locationType: "temple",
  location: "Kashi Vishwanath Corridor, Varanasi",
  bannerImage: "https://example.com/banner.png",
  galleryImages: ["https://example.com/banner.png", "https://example.com/g1.webp", "  "],
  whyPerform: ["Neutralizes negative doshas", "  "],
  whatsIncluded: ["Vedic Brahmin Dakshina", ""],
  significance: ["Prescribed in ancient Vedic texts", "   "],
  procedureSteps: ["Sankalp", "Ganesh Puja", "   ", "Surya Arghya"],
  faqs: [{ question: "Which day is best?", answer: "Sunday is auspicious." }, { q: "", a: "" }],
  category: { id: "cat-1", name: "Navagraha", slug: "navagraha-planetary-puja" },
});

assert(suryaLike.locationType === "Consecrated Temple", "Maps raw 'temple' locationType enum to 'Consecrated Temple'");
assert(suryaLike.location === "Kashi Vishwanath Corridor, Varanasi", "Preserves trimmed location string");
assert(suryaLike.images.length === 2, "Deduplicates bannerImage from galleryImages and filters blank URLs");
assert(suryaLike.procedureSteps.length === 3, "Filters empty string steps from procedureSteps");
assert(
  suryaLike.procedureSteps[0].step === "01" &&
    suryaLike.procedureSteps[0].title === "Sankalp" &&
    suryaLike.procedureSteps[0].description === "",
  "Converts string procedureSteps into { step, title, description } objects"
);
assert(
  suryaLike.whyPerform.length === 1 &&
    suryaLike.whyPerform[0].title === "Neutralizes negative doshas" &&
    suryaLike.whyPerform[0].description === "",
  "Converts string whyPerform entries and removes blank items"
);
assert(suryaLike.whatsIncluded.length === 1, "Filters blank entries from whatsIncluded");
assert(suryaLike.significance.length === 1, "Filters blank entries from significance");
assert(suryaLike.faqs.length === 1 && suryaLike.faqs[0].question === "Which day is best?", "Normalizes and filters blank FAQs");

// 2. Object-array procedureSteps & missing bannerImage (Ganesh Puja / seeded shape)
const ganeshLike = svc.mapApiPujaServiceDetailToUi({
  id: "ganesh-id",
  slug: "ganesh-vighnaharta-puja",
  name: "Ganesha Vighnaharta Puja",
  shortDescription: "Traditional worship of Lord Ganesha.",
  fullDescription: null,
  deity: "Lord Ganesha",
  locationType: "Consecrated Ganesha Mandirs",
  location: null,
  bannerImage: null,
  galleryImages: ["https://example.com/ganesh-gallery.jpg"],
  whyPerform: [{ icon: "Sparkles", title: "Clear Roadblocks", description: "Clears obstacles." }],
  procedureSteps: [
    { step: "01", title: "Sthapana & Sankalp", description: "Altar sanctification." },
    { stepNumber: 2, title: "Durva Archana", description: "Offering Durva grass." },
  ],
  faqs: [{ q: "Wednesday?", a: "Yes." }],
  category: null,
});

assert(ganeshLike.fullDescription === "", "Does not force shortDescription into fullDescription when fullDescription is null");
assert(ganeshLike.locationType === "Consecrated Ganesha Mandirs", "Preserves human-readable locationType strings");
assert(ganeshLike.location === null, "Preserves null when location is unavailable");
assert(ganeshLike.images[0] === "https://example.com/ganesh-gallery.jpg", "Uses gallery image as primary when bannerImage is null");
assert(
  ganeshLike.procedureSteps[1].step === "02" &&
    ganeshLike.procedureSteps[1].title === "Durva Archana",
  "Preserves object procedureSteps and formats stepNumber"
);
assert(ganeshLike.faqs[0].question === "Wednesday?" && ganeshLike.faqs[0].answer === "Yes.", "Supports legacy { q, a } FAQ keys");

// 3. Component & CSS boundary checks
const detailsCode = fs.readFileSync(path.join(YAGYA_PUJA_DIR, "pages/PujaServiceDetails.jsx"), "utf8");
assert(detailsCode.includes("aria-expanded={isOpen}"), "FAQ toggle button includes aria-expanded");
assert(detailsCode.includes("<RitualRichTextDescription content={faq.answer}"), "FAQ answers render through RitualRichTextDescription");
assert(detailsCode.includes("WishlistHeartButton"), "PujaServiceDetails integrates WishlistHeartButton");
assert(detailsCode.includes("category: data.category.slug"), "Related services prioritize matching category slug");
assert(!detailsCode.includes("surya-puja-worship-of-lord-surya-sun-god"), "No hardcoded Surya Puja slug in PujaServiceDetails.jsx");
assert(!detailsCode.includes("pujaReviewsDemoData") && !detailsCode.includes("HERO_BOOKED_AVATARS"), "Regular Puja Hero never imports hardcoded demo social proof");
assert(detailsCode.includes("extractHeroSocialProof"), "Regular Puja Hero uses verified API social-proof extractor");
assert(detailsCode.includes("heroLocationLabel"), "Regular Puja Hero supports bottom-left location overlay from API");
assert(detailsCode.includes("navSections") && detailsCode.includes('aria-label="Puja ceremony sections"'), "Sticky horizontal section navigation bar is dynamically generated");
assert(detailsCode.includes("scrollMarginTop") && detailsCode.includes("IntersectionObserver"), "Sticky scroll-spy and scroll-margin offset configured");

// 4. Verify extractHeroSocialProof hides absent data and surfaces verified data only
const socialProofMatch = detailsCode.match(/const extractHeroSocialProof = \([\s\S]*?\n\};\n/);
assert(Boolean(socialProofMatch), "extractHeroSocialProof helper is extractable for unit testing");
if (socialProofMatch) {
  const fnMod = { exports: {} };
  vm.runInThisContext(`(function(module){ ${socialProofMatch[0]} module.exports = extractHeroSocialProof; })`)(fnMod);
  const extract = fnMod.exports;

  const emptyProof = extract({ name: "Rudrabhishek", startingPrice: 1100 });
  assert(!emptyProof.hasAny && emptyProof.rating === null && emptyProof.reviewCount === null && emptyProof.avatars.length === 0 && emptyProof.bookedCount === null, "Hides social proof completely when API omits rating, reviews, avatars, and booking count");

  const partialProof = extract({ rating: 4.8, bookedAvatars: [{ name: "Aditi", avatarUrl: "https://example.com/a.jpg" }] });
  assert(partialProof.hasAny && partialProof.rating === "4.8" && partialProof.reviewCount === null && partialProof.avatars.length === 1 && partialProof.bookedCount === null, "Displays only actually available social-proof fields");
}

// 5. Verify Why Perform image-led card helpers
assert(detailsCode.includes("Devotional Significance") && detailsCode.includes("Why Perform This Puja?"), "Preserves Why Perform section eyebrow and heading");
assert(detailsCode.includes("DecorativeMandala") && detailsCode.includes("lg:grid-cols-4"), "Includes subtle mandala backdrop and responsive 1/2/4-column benefit grid");
assert(detailsCode.includes("extractBenefitExtraDetails") && detailsCode.includes("getBenefitBadgeLabel"), "Extracts optional Learn More details and benefit category badges cleanly");

const benefitExtraMatch = detailsCode.match(/const extractBenefitExtraDetails = \([\s\S]*?\n\};\n/);
const badgeLabelMatch = detailsCode.match(/const getBenefitBadgeLabel = \([\s\S]*?\n\};\n/);
assert(Boolean(benefitExtraMatch && badgeLabelMatch), "Benefit helper functions are extractable for unit testing");
if (benefitExtraMatch && badgeLabelMatch) {
  const fnMod = { exports: {} };
  vm.runInThisContext(`(function(module){ ${benefitExtraMatch[0]}\n${badgeLabelMatch[0]} module.exports = { extractBenefitExtraDetails, getBenefitBadgeLabel }; })`)(fnMod);
  const { extractBenefitExtraDetails, getBenefitBadgeLabel } = fnMod.exports;

  const noExtra = extractBenefitExtraDetails({ title: "Peace of Mind & Clarity", description: "Calms restlessness." });
  assert(!noExtra.hasExtra && noExtra.detailText === null && noExtra.detailPoints.length === 0, "Omits Learn More interaction when benefit has no additional details");

  const dupExtra = extractBenefitExtraDetails({ title: "Peace", description: "Same text", details: "Same text" });
  assert(!dupExtra.hasExtra, "Prevents duplicate detail expansion when details matches description");

  const richExtra = extractBenefitExtraDetails({ title: "Peace", description: "Short summary", details: "Extended scriptural explanation." });
  assert(richExtra.hasExtra && richExtra.detailText === "Extended scriptural explanation.", "Supports Learn More expansion when genuine extra details exist");

  assert(getBenefitBadgeLabel({ title: "Protection & Harmony", icon: "ShieldCheck" }, {}) === "Protection", "Maps protection benefit cleanly to concise category badge");
  assert(getBenefitBadgeLabel({ title: "Blessing", category: "Vedic Merit" }, {}) === "Vedic Merit", "Uses explicit benefit category badge when provided");
}

// 6. Verify Spiritual Significance & What's Included helpers
assert(detailsCode.includes("Scriptural Wisdom") && detailsCode.includes("Spiritual Significance"), "Preserves Spiritual Significance eyebrow and heading");
assert(detailsCode.includes("Service Deliverables") && detailsCode.includes("What&apos;s Included in Your Service"), "Preserves What's Included eyebrow and heading");
assert(detailsCode.includes("parseSignificanceCard") && detailsCode.includes("parseInclusionCard"), "Includes Spiritual Significance & Inclusion card parser helpers");
assert(detailsCode.includes("lg:grid-cols-12") && detailsCode.includes("lg:grid-cols-3"), "Uses 2-col desktop split for Significance and 3-col desktop grid for What's Included");

const sigHelperMatch = detailsCode.match(/const parseSignificanceCard = \([\s\S]*?\n\};\n/);
const incHelperMatch = detailsCode.match(/const parseInclusionCard = \([\s\S]*?\n\};\n/);
assert(Boolean(sigHelperMatch && incHelperMatch), "Significance and inclusion helpers are extractable for unit testing");
if (sigHelperMatch && incHelperMatch) {
  const fnMod = { exports: {} };
  const stubIcons = "const CheckCircle2 = 'CheckCircle2', Flame = 'Flame', ScrollText = 'ScrollText', BookOpen = 'BookOpen', Video = 'Video', Gift = 'Gift';\n";
  const pickMatch = detailsCode.match(/const pickInclusionIcon = \([\s\S]*?\n\};\n/);
  const pickBadgeMatch = detailsCode.match(/const pickInclusionBadge = \([\s\S]*?\n\};\n/);
  vm.runInThisContext(`(function(module){ ${stubIcons}${sigHelperMatch[0]}\n${pickMatch ? pickMatch[0] : ""}\n${pickBadgeMatch ? pickBadgeMatch[0] : ""}\n${incHelperMatch[0]} module.exports = { parseSignificanceCard, parseInclusionCard }; })`)(fnMod);
  const { parseSignificanceCard, parseInclusionCard } = fnMod.exports;

  const sigPlain = parseSignificanceCard("Sri Rudram is an ancient Shukla Yajurveda text.", 0, { deity: "Lord Shiva", purposeCategory: "Protection & Peace" });
  assert(sigPlain.description === "Sri Rudram is an ancient Shukla Yajurveda text." && sigPlain.tag === "Protection & Peace", "Preserves plain significance text verbatim and applies real service tag");

  const sigNumbered = parseSignificanceCard("1. Auspicious Beginnings  Lord Ganesha is invoked first.", 0, { deity: "Lord Ganesha" });
  assert(sigNumbered.title === "Auspicious Beginnings" && sigNumbered.description === "Lord Ganesha is invoked first.", "Extracts explicit numbered heading without dropping text");

  const incParen = parseInclusionCard("All required 100% pure puja samagri (Panchamrit, Bilva, Bhasma, Gangajal)", 1);
  assert(incParen.title === "All required 100% pure puja samagri" && incParen.description === "Panchamrit, Bilva, Bhasma, Gangajal" && incParen.Icon === "Flame", "Splits parenthetical details verbatim and picks matching icon");

  const incPlain = parseInclusionCard("Vedic Brahmin Dakshina", 0);
  assert(incPlain.title === "Vedic Brahmin Dakshina" && incPlain.description === null && incPlain.badge === "Vedic Vidhi", "Preserves plain inclusion phrase without inventing a fake description");
}

// 7. Verify Procedure, When & Where, and 2-Column FAQ enhancements
assert(detailsCode.includes("pickStepVisualImage") && detailsCode.includes("lg:grid-cols-4"), "Procedure steps include visual images and 4-column desktop layout");
assert(detailsCode.includes("md:grid-cols-2") && detailsCode.includes("aria-labelledby={buttonId}"), "FAQ uses responsive 2-column desktop accordion grid with accessibility attributes");
assert(detailsCode.includes("service.isKashiAvailable ? pujaKashiImg : pujaDevotionalAltarImg"), "When and Where avoids hardcoding Kashi image when Kashi is unavailable");
assert(detailsCode.includes("verifiedTrustItems") && detailsCode.includes("Sanctified Venue"), "Service Deliverables renders verified bottom trust items cleanly");

// 8. Verify Final CTA Banner enhancement
assert(detailsCode.includes("sacredVedicTempleBg") && detailsCode.includes("Begin Your") && detailsCode.includes("Sacred Sankalp"), "Final CTA displays temple background image and Sacred Sankalp heading");
assert(detailsCode.includes("onClick={handleBookNow}") && detailsCode.includes('to="/yagya-puja/puja"'), "Final CTA preserves both Book This Puja handler and Explore All Pujas link");

const cssCode = fs.readFileSync(path.join(SRC_DIR, "index.css"), "utf8");
assert(cssCode.includes(".veda-puja-scope .veda-faq-answer"), "CSS FAQ styling is scoped under .veda-puja-scope");
assert(cssCode.includes(".veda-puja-scope .veda-no-scrollbar"), "Horizontal nav scrollbar hiding is scoped under .veda-puja-scope");

console.log(`\nTOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
if (failed > 0) process.exit(1);
