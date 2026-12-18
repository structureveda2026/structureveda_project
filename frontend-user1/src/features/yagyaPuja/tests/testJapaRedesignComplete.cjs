const fs = require("fs");
const path = require("path");
const assert = require("assert");

console.log("================================================================");
console.log("VEDA STRUCTURE: JAPA COMPLETE REDESIGN VERIFICATION SUITE");
console.log("================================================================");

let passed = 0;
let failed = 0;

function runTest(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${name}`);
    console.error(`       Error: ${err.message}`);
    failed++;
  }
}

// 1. Image Resolution and Mapping
runTest("1.1 japaCatalogueService.js has isUnresolvableAsset handling", () => {
  const file = fs.readFileSync(
    path.join(__dirname, "../../../services/japaCatalogueService.js"),
    "utf8",
  );
  assert(
    file.includes("export const isUnresolvableAsset"),
    "Missing isUnresolvableAsset export",
  );
  assert(file.includes("isViteHashed"), "Missing Vite hashed asset check");
  assert(file.includes("resolveJapaImage"), "Missing resolveJapaImage export");
});

runTest("1.2 SLUG_IMAGE_MAP covers all 8 canonical database slugs", () => {
  const file = fs.readFileSync(
    path.join(__dirname, "../../../services/japaCatalogueService.js"),
    "utf8",
  );
  const requiredSlugs = [
    "maha-mrityunjaya-japa",
    "navagraha-mantra-japa",
    "gayatri-mantra-japa",
    "durga-saptashati-mantra-japa",
    "hanuman-mantra-japa",
    "ganapati-atharvashirsha-japa",
    "maha-lakshmi-shri-suktam-japa",
    "shiva-panchakshari-japa",
  ];
  for (const s of requiredSlugs) {
    assert(file.includes(`"${s}":`), `Missing canonical slug mapping for ${s}`);
  }
});

runTest(
  "1.3 JapaServiceCard has onError handler and warm ivory background",
  () => {
    const file = fs.readFileSync(
      path.join(__dirname, "../components/JapaServiceCard.jsx"),
      "utf8",
    );
    assert(
      file.includes("onError={handleImageError}"),
      "Missing onError handler on image",
    );
    assert(
      !file.includes("bg-[#241a12]"),
      "Opaque black background bg-[#241a12] must be eliminated",
    );
    assert(
      /aspect-\[16\/10\][^"]*bg-veda-surface-tint/.test(file),
      "Must use warm ivory/sand image container background",
    );
  },
);

runTest("1.4 JapaCategoryCard has onError handler and deityHanumanImg", () => {
  const file = fs.readFileSync(
    path.join(__dirname, "../components/JapaCategoryCard.jsx"),
    "utf8",
  );
  assert(file.includes("onError="), "Missing onError on category card image");
  assert(
    file.includes("deityHanumanImg"),
    "Missing deityHanumanImg in category card",
  );
});

// 2. Section Consolidation in JapaCatalogueListing.jsx
runTest("2.1 JapaCatalogueListing.jsx composes landing page modules", () => {
  const file = fs.readFileSync(
    path.join(__dirname, "../pages/JapaCatalogueListing.jsx"),
    "utf8",
  );
  const expectedComponents = [
    "<JapaHero",
    "<JapaCategorySection",
    "<JapaAnushthanPlanner",
    "<JapaParticipationSection",
    "<JapaArrangementsSection",
    "<JapaJourneySection",
    "<JapaFAQAndCTA",
  ];
  for (const comp of expectedComponents) {
    assert(file.includes(comp), `Missing consolidated section: ${comp}`);
  }
  assert(
    !file.includes("<JapaCatalogueSection"),
    "JapaCatalogueSection must NOT be rendered",
  );
});

runTest(
  "2.2 Obsolete bloated sections and catalogue are completely removed",
  () => {
    const file = fs.readFileSync(
      path.join(__dirname, "../pages/JapaCatalogueListing.jsx"),
      "utf8",
    );
    const obsoleteComponents = [
      "<JapaCatalogueSection",
      "<JapaConceptSection",
      "<JapaScheduleSection",
      "<JapaPanditTeamSection",
      "<JapaProcessSection",
      "<JapaWorkflowSection",
      "<JapaPopularSection",
      "<JapaConfigurationPreview",
    ];
    for (const comp of obsoleteComponents) {
      assert(
        !file.includes(comp),
        `Obsolete component ${comp} should not be rendered`,
      );
    }
  },
);

const content = require("../data/japaLanding.json");
function verify(name, ...parts) {
  const text = fs
    .readFileSync(
      path.join(__dirname, "../components/japa/Japa" + name + ".jsx"),
      "utf8",
    )
    .replace(/\s+/g, " ");
  for (const part of parts)
    assert(text.includes(part), name + " missing " + part);
}
runTest("3.1 Split hero and About", () => {
  verify(
    "Hero",
    "Traditional Vedic Japa",
    "Mantra Chanting in Kashi",
    "md:grid-cols-",
    "<JapaAboutSection",
  );
  verify(
    "AboutSection",
    "content.about.map",
    "flex flex-col",
    "aria-expanded",
    "See More",
    "See Less",
  );
  assert.equal(content.about.length, 3);
});
runTest("3.2 Hero destinations", () => {
  verify("Hero", "#japa-categories-showcase", "#how-japa-works");
  verify("CategorySection", "japa-categories-showcase");
  verify("JourneySection", "how-japa-works");
  assert.equal(content.highlights.length, 3);
});
runTest("4.1 Deities, purpose and featured ceremonies", () => {
  assert.deepStrictEqual(
    content.deities.map((x) => x.title),
    ["Shiva Japa", "Vishnu Japa", "Ganesh Japa", "Devi Japa", "Navgrah Japa"],
  );
  assert.equal(content.featured.length, 5);
  assert.equal(content.purposes.length, 5);
  verify(
    "CategorySection",
    "content.disclaimer",
    "/categories",
    "category.slug",
    "displayedCategories.map",
    "<JapaFeaturedSection",
  );
  verify(
    "FeaturedSection",
    "getJapaServices",
    "isFeatured: true",
    "services.length >= 6",
    "services.slice(0, 6)",
    "lg:grid-cols-3",
    "<JapaServiceCard",
    "handleRetry",
    "/yagya-puja/japa/all",
  );
});
runTest(
  "4.2 AppRoutes.jsx has both /yagya-puja/japa/categories and /all mapped",
  () => {
    const file = fs.readFileSync(
      path.join(__dirname, "../../../routes/AppRoutes.jsx"),
      "utf8",
    );
    assert(
      file.includes('path="/yagya-puja/japa/categories"'),
      "Missing /yagya-puja/japa/categories route",
    );
    assert(
      file.includes('path="/yagya-puja/japa/all"'),
      "Missing /yagya-puja/japa/all route",
    );
    assert(
      file.includes('path="/yagya-puja/japa/category/:categorySlug"'),
      "Missing category slug route",
    );
  },
);

runTest(
  "4.3 JapaCategoryCard routes to /yagya-puja/japa/category/:slug",
  () => {
    const file = fs.readFileSync(
      path.join(__dirname, "../components/JapaCategoryCard.jsx"),
      "utf8",
    );
    assert(
      file.includes("/yagya-puja/japa/category/${category.slug}"),
      "Card must link to /yagya-puja/japa/category/:categorySlug",
    );
  },
);

// 5. Complete Removal of Catalogue Section
runTest(
  "5.1 Vedic Mantra Japa Catalogue section and component are cleanly removed",
  () => {
    const file = fs.readFileSync(
      path.join(__dirname, "../pages/JapaCatalogueListing.jsx"),
      "utf8",
    );
    assert(
      !file.includes("Vedic Mantra Japa Catalogue"),
      "Catalogue title must not be on landing page",
    );
    assert(
      !file.includes("JapaCatalogueSection"),
      "JapaCatalogueSection import/usage must be gone",
    );
    const compPath = path.join(
      __dirname,
      "../components/japa/JapaCatalogueSection.jsx",
    );
    assert(
      !fs.existsSync(compPath),
      "JapaCatalogueSection.jsx file should be removed",
    );
  },
);

runTest("6.1 Planner search and error recovery", () =>
  verify(
    "AnushthanPlanner",
    'type="search"',
    "No matching ceremonies",
    "No counts available",
    "retry",
  ),
);
runTest("6.2 Booking uses the displayed service and variant", () =>
  verify(
    "AnushthanPlanner",
    "service.slug}/book?count=" + "$" + "{variant.count}",
    "variant.startingPrice",
    "variant.estimatedDuration",
    "variant.recommendedPandits",
  ),
);
runTest("7.1 Participation and comparison", () => {
  assert.equal(content.participation.length, 3);
  assert(content.online.some((x) => x.includes("Where available")));
  verify("ParticipationSection", "content.online", "content.participation");
  assert.equal(content.reasons.length, 6);
  assert.deepStrictEqual(
    content.comparison.map((x) => x.title),
    ["Japa", "Puja", "Yagya"],
  );
});
runTest("8.1 Five ceremony stages", () => {
  assert.deepStrictEqual(
    content.steps.map((x) => x.title),
    [
      "Sankalp",
      "Invocation",
      "Mantra Japa",
      "Completion",
      "Blessings & Confirmation",
    ],
  );
  verify("JourneySection", "content.steps", "content.procedureNote");
});
runTest("9.1 FAQs and closing link", () => {
  assert.equal(content.faq.length, 8);
  assert(content.faq.some((x) => x.description.includes("not guaranteed")));
  verify("FAQAndCTA", "<details", "<summary", "/yagya-puja/japa/all");
});

// 10. Service Details Consistency
runTest(
  "10.1 JapaServiceDetails has slide error handling and no black background",
  () => {
    const file = fs.readFileSync(
      path.join(__dirname, "../pages/JapaServiceDetails.jsx"),
      "utf8",
    );
    assert(
      file.includes("onError="),
      "Missing onError handler on detail hero image",
    );
    assert(
      !file.includes("bg-[#22170f]"),
      "Black background bg-[#22170f] must be eliminated",
    );
    assert(
      file.includes("getJapaServiceGallery"),
      "Must use getJapaServiceGallery",
    );
    assert(
      file.includes("relatedServices"),
      "Must use dynamic relatedServices",
    );
  },
);

console.log("================================================================");
console.log(
  `TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`,
);
console.log("================================================================");

if (failed > 0) {
  process.exit(1);
}
