require("dotenv").config({ path: __dirname + "/.env" });
const http = require("http");
const assert = require("assert");
const jwt = require("jsonwebtoken");

const db = require("./src/models/index.js").default;
const { User, HeroBanner } = db;
const app = require("./src/app.js").default;

let server;
let baseUrl;

const request = ({ method, path, body, headers = {} }) => {
  return new Promise((resolve, reject) => {
    const jsonBody = body !== undefined ? JSON.stringify(body) : null;
    const reqHeaders = {
      "Content-Type": "application/json",
      ...headers,
    };
    if (jsonBody) {
      reqHeaders["Content-Length"] = Buffer.byteLength(jsonBody);
    }

    const req = http.request(
      `${baseUrl}${path}`,
      { method, headers: reqHeaders },
      (res) => {
        let rawData = "";
        res.on("data", (chunk) => {
          rawData += chunk;
        });
        res.on("end", () => {
          let parsedData = null;
          try {
            parsedData = JSON.parse(rawData);
          } catch {
            parsedData = rawData;
          }
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: parsedData,
          });
        });
      }
    );

    req.on("error", reject);
    if (jsonBody) req.write(jsonBody);
    req.end();
  });
};

const ALL_SECTIONS = [
  "puja",
  "yagya",
  "japa",
  "path",
  "homa",
  "kashi",
  "special-puja",
];

async function runHeroBannerTests() {
  console.log("================================================================");
  console.log("HERO BANNER BACKEND TEST SUITE");
  console.log("================================================================\n");

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${name}:`, err.message);
      failed++;
    }
  }

  let adminUser = await User.findOne({ where: { role: "admin", isActive: true } });
  let createdTempAdmin = false;
  if (!adminUser) {
    adminUser = await User.create({
      fullName: "Hero Banner Test Admin",
      email: `hero-test-admin-${Date.now()}@vedastructure.test`,
      passwordHash: "TempHash123!",
      role: "admin",
      isActive: true,
    });
    createdTempAdmin = true;
  }

  let regularUser = await User.findOne({ where: { role: "user", isActive: true } });
  let createdTempUser = false;
  if (!regularUser) {
    regularUser = await User.create({
      fullName: "Hero Banner Test User",
      email: `hero-test-user-${Date.now()}@vedastructure.test`,
      passwordHash: "TempHash123!",
      role: "user",
      isActive: true,
    });
    createdTempUser = true;
  }

  const adminToken = jwt.sign(
    { id: adminUser.id, role: "admin" },
    process.env.JWT_SECRET || "dev_secret",
    { expiresIn: "1h" }
  );
  const userToken = jwt.sign(
    { id: regularUser.id, role: "user" },
    process.env.JWT_SECRET || "dev_secret",
    { expiresIn: "1h" }
  );

  // Snapshot existing records for ALL_SECTIONS so we clean up only what we created
  const preExisting = await HeroBanner.findAll({
    where: { sectionKey: ALL_SECTIONS },
  });
  const preExistingKeys = new Set(preExisting.map((b) => b.sectionKey));
  const createdKeys = [];

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });

  try {
    // 1. Auth protection checks
    await test("Admin APIs reject unauthenticated requests (401)", async () => {
      const r1 = await request({ method: "GET", path: "/api/admin/hero-banners" });
      assert.strictEqual(r1.status, 401);

      const r2 = await request({
        method: "POST",
        path: "/api/admin/hero-banners",
        body: { sectionKey: "puja" },
      });
      assert.strictEqual(r2.status, 401);

      const r3 = await request({
        method: "PATCH",
        path: "/api/admin/hero-banners/puja/status",
        body: { isActive: false },
      });
      assert.strictEqual(r3.status, 401);
    });

    await test("Admin APIs reject non-admin users (403)", async () => {
      const res = await request({
        method: "GET",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert.strictEqual(res.status, 403);
    });

    // 2. Public API does not expose Admin mutations
    await test("Public API rejects POST/PUT/PATCH mutations (404)", async () => {
      const rPost = await request({
        method: "POST",
        path: "/api/hero-banners",
        body: { sectionKey: "puja" },
      });
      assert.strictEqual(rPost.status, 404);

      const rPut = await request({
        method: "PUT",
        path: "/api/hero-banners/puja",
        body: { heading: "Hack" },
      });
      assert.strictEqual(rPut.status, 404);
    });

    // 3. Invalid sectionKey validation
    await test("Rejects unsupported sectionKey on both public and admin APIs (400)", async () => {
      const rPub = await request({
        method: "GET",
        path: "/api/hero-banners/invalid-section",
      });
      assert.strictEqual(rPub.status, 400);

      const rAdm = await request({
        method: "POST",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { sectionKey: "unknown" },
      });
      assert.strictEqual(rAdm.status, 400);
    });

    // 4. Validation checks for images, CTA links, overlayTheme, overlayIntensity
    await test("Rejects invalid image paths, CTA links, overlayTheme, and overlayIntensity (400)", async () => {
      const badImage = await request({
        method: "POST",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { sectionKey: "puja", desktopImage: "javascript:alert(1)" },
      });
      assert.strictEqual(badImage.status, 400);

      const badCta = await request({
        method: "POST",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { sectionKey: "puja", primaryCTALink: "javascript:void(0)" },
      });
      assert.strictEqual(badCta.status, 400);

      const badTheme = await request({
        method: "POST",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { sectionKey: "puja", overlayTheme: "neon-purple" },
      });
      assert.strictEqual(badTheme.status, 400);

      const badIntensity = await request({
        method: "POST",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { sectionKey: "puja", overlayIntensity: 150 },
      });
      assert.strictEqual(badIntensity.status, 400);

      const badFocal = await request({
        method: "POST",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { sectionKey: "puja", imageFocalPosition: "diagonal" },
      });
      assert.strictEqual(badFocal.status, 400);
    });

    // 5. All 7 section keys creation, retrieval, CTA config, and duplicate prevention
    await test("Creates and retrieves all 7 section keys with independent CTA configs", async () => {
      for (const sectionKey of ALL_SECTIONS) {
        if (preExistingKeys.has(sectionKey)) continue;

        const payload = {
          sectionKey,
          desktopImage: `/uploads/hero-${sectionKey}-desktop.webp`,
          mobileImage: `https://cdn.example.com/hero-${sectionKey}-mobile.webp`,
          showTextContent: true,
          heading: `Heading for ${sectionKey}`,
          subheading: `Subheading for ${sectionKey}`,
          description: `Description for ${sectionKey}`,
          overlayTheme: sectionKey === "japa" || sectionKey === "homa" ? "dark" : "light",
          overlayIntensity: 80,
          imageFocalPosition: "right",
          showPrimaryCTA: true,
          primaryCTAText: "Explore Rituals",
          primaryCTALink: `#${sectionKey}-catalogue`,
          showSecondaryCTA: false,
          secondaryCTAText: "Talk to Expert",
          secondaryCTALink: "/astrologers",
          isActive: true,
        };

        const createRes = await request({
          method: "POST",
          path: "/api/admin/hero-banners",
          headers: { Authorization: `Bearer ${adminToken}` },
          body: payload,
        });
        assert.strictEqual(createRes.status, 201, `Expected 201 for ${sectionKey}, got ${createRes.status}`);
        createdKeys.push(sectionKey);

        assert.strictEqual(createRes.data.data.sectionKey, sectionKey);
        assert.strictEqual(createRes.data.data.showPrimaryCTA, true);
        assert.strictEqual(createRes.data.data.showSecondaryCTA, false);
        assert.strictEqual(createRes.data.data.primaryCTAText, "Explore Rituals");
        assert.strictEqual(createRes.data.data.primaryCTALink, `#${sectionKey}-catalogue`);
        assert.strictEqual(createRes.data.data.secondaryCTAText, "Talk to Expert");
        assert.strictEqual(createRes.data.data.secondaryCTALink, "/astrologers");

        const publicRes = await request({
          method: "GET",
          path: `/api/hero-banners/${sectionKey}`,
        });
        assert.strictEqual(publicRes.status, 200);
        assert.strictEqual(publicRes.data.data.heading, `Heading for ${sectionKey}`);
        assert.strictEqual(publicRes.data.data.showSecondaryCTA, false);
        assert.strictEqual(publicRes.data.data.imageFocalPosition, "right");
      }
    });

    // 6. Duplicate prevention
    await test("Rejects duplicate section configuration (409)", async () => {
      const dupRes = await request({
        method: "POST",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: {
          sectionKey: "puja",
          heading: "Duplicate Attempt",
        },
      });
      assert.strictEqual(dupRes.status, 409);
    });

    // 7. Admin list + single get + PUT update + PATCH status toggle
    await test("Admin list, get by sectionKey, PUT update, and PATCH status hide/show on public API", async () => {
      const listRes = await request({
        method: "GET",
        path: "/api/admin/hero-banners",
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(listRes.status, 200);
      assert(listRes.data.count >= 7);

      const getOneRes = await request({
        method: "GET",
        path: "/api/admin/hero-banners/special-puja",
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(getOneRes.status, 200);
      assert.strictEqual(getOneRes.data.data.sectionKey, "special-puja");

      const updateRes = await request({
        method: "PUT",
        path: "/api/admin/hero-banners/special-puja",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: {
          showTextContent: false,
          showPrimaryCTA: false,
          showSecondaryCTA: true,
          overlayTheme: "none",
          overlayIntensity: 0,
          imageFocalPosition: "top",
        },
      });
      assert.strictEqual(updateRes.status, 200);
      assert.strictEqual(updateRes.data.data.showTextContent, false);
      assert.strictEqual(updateRes.data.data.showPrimaryCTA, false);
      assert.strictEqual(updateRes.data.data.showSecondaryCTA, true);
      assert.strictEqual(updateRes.data.data.overlayTheme, "none");
      assert.strictEqual(updateRes.data.data.overlayIntensity, 0);
      assert.strictEqual(updateRes.data.data.imageFocalPosition, "top");

      // Deactivate via PATCH status
      const patchOff = await request({
        method: "PATCH",
        path: "/api/admin/hero-banners/special-puja/status",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { isActive: false },
      });
      assert.strictEqual(patchOff.status, 200);
      assert.strictEqual(patchOff.data.data.isActive, false);

      // Public API must now return 404 for inactive banner
      const pubInactive = await request({
        method: "GET",
        path: "/api/hero-banners/special-puja",
      });
      assert.strictEqual(pubInactive.status, 404);

      // Reactivate via PATCH status toggle (omitting body)
      const patchOn = await request({
        method: "PATCH",
        path: "/api/admin/hero-banners/special-puja/status",
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.strictEqual(patchOn.status, 200);
      assert.strictEqual(patchOn.data.data.isActive, true);

      const pubActive = await request({
        method: "GET",
        path: "/api/hero-banners/special-puja",
      });
      assert.strictEqual(pubActive.status, 200);
    });
  } finally {
    if (createdKeys.length > 0) {
      await HeroBanner.destroy({ where: { sectionKey: createdKeys } });
    }
    if (createdTempAdmin) {
      await User.destroy({ where: { id: adminUser.id } });
    }
    if (createdTempUser) {
      await User.destroy({ where: { id: regularUser.id } });
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await db.sequelize.close();
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

runHeroBannerTests().catch((err) => {
  console.error("Test runner fatal error:", err);
  process.exit(1);
});
