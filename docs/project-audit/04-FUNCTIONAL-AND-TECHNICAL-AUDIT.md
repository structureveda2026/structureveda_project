# 04 — Functional, Technical Debt & Verification Audit

---

## 1. Functional Status Matrix (Regular Puja & Related Flows)

| Feature / Flow | Status | Evidence & Notes |
|---|---|---|
| **Puja Catalogue & Category Navigation** | **Implemented (with minor bugs)** | Routes registered in `AppRoutes.jsx`; `PujaCategoryDiscovery` and `PujaCategoryListing` fetch live API categories/services. *Defects:* `#puja-catalogue` anchor mismatch on `PujaServiceListingHero`/`PujaFinalCta`, `PujaCategoryListing` range counter `1–6` bug, hardcoded `"8 Canonical Deity Traditions"` in `PujaAllCatalogueListing`. |
| **Puja Service Details Rendering** | **Implemented (with data/UI defects)** | `PujaServiceDetails.jsx` fetches `/api/puja-services/:slug` and renders Hero, About, Why Perform, Significance, Whats Included, Procedure, When & Where, FAQ, Related Services, Final CTA. *Defects:* Admin-authored `procedureSteps` (`string[]`) break card rendering (`title`/`description` `undefined`); FAQ answers formatted with HTML render as raw tags; `fullDescription` missing on seeded records duplicates Hero text. |
| **Image Gallery Carousel** | **Implemented (falls back to static)** | Prev/next arrows and dot indicators render when `images.length > 1`. Seeded `ganesh-vighnaharta-puja` has `bannerImage: null` and `galleryImages: []`, so live page shows 1 static fallback image (`puja-ganesh.jpg`). |
| **Related Puja Services** | **Partially Implemented** | Fetches global top 4 (`getPujaServices({ limit: 4 })`), excludes current slug, renders up to 3 `PujaServiceCard` items. Does **not** filter by `service.category?.slug`. |
| **FAQ Accordion** | **Implemented (a11y & HTML gaps)** | Interactive expand/collapse via `openFaqIndex` (defaults to `0`). Missing `aria-expanded`; renders `<p>{faq.answer}</p>` as plain text despite HTML authoring in Admin. |
| **Wishlist Integration** | **Implemented in Code / Broken in Production** | Present on `PujaServiceCard` (not on `PujaServiceDetails`). Live production `POST https://api.vedastructure.com/api/wishlist` returns `404 Cannot POST /api/wishlist` because VPS backend is running stale pre-PR #27 code. |
| **Booking CTA & Navigation** | **Implemented** | `handleBookNow` navigates to `/yagya-puja/puja/${slug}/book` passing `{ state: { service } }`. |
| **Booking Form (Schedule, Venue, Customer, Sankalp, Family, Add-ons)** | **Implemented (with UX/validation quirks)** | `PujaSinglePageBooking.jsx` + `RitualBookingContext.jsx` collect all fields and validate via `validateAllSteps()`. *Defects:* `bookingTime` dropdown visually shows `"06:00 AM"` while state starts `""` (causes validation failure unless changed); `PUJA` backend branch skips `availableMode` / `isKashiAvailable` validation. |
| **Authoritative Pricing Calculation** | **Implemented** | Debounced/deduplicated `POST /api/ritual-bookings/calculate-price` with `AbortController`; backend computes `startingPrice + (panditCount - 1) * 500`. Client addon prices are ignored (`addonsTotal = 0.00`). |
| **Coupon Validation** | **Not Implemented** | No coupon code input or discount validation exists in Regular Puja booking UI or `ritualPricing.service.js`. |
| **Payment Integration (Cashfree)** | **Implemented (hardcoded sandbox on client)** | Backend `cashfree.service.js` reads `CASHFREE_ENVIRONMENT` (`PRODUCTION` vs `SANDBOX`); **frontend `RitualBookingContext.jsx` (L1918) hardcodes `load({ mode: "sandbox" })`!** *(Verified by code inspection; no real payment transaction executed.)* |
| **Booking Confirmation** | **Implemented** | `RitualBookingConfirmation.jsx` displays `bookingReference`, `paymentStatus`, `bookingStatus`, `Dakshina Confirmed`, ceremony details, Print Receipt, and localStorage recovery (`VEDA-PUJA-*`). |
| **Authentication Requirements** | **Optional / Guest-Allowed for Checkout; Required for Wishlist** | `ritualBooking.routes.js` uses `optionalAuthenticate` (bookings work with or without login; logged-in users get `yajmanDetails` prefilled). `wishlist.routes.js` requires `authenticate` (`WishlistHeartButton` redirects unauthenticated users to `/login`). |

---

## 2. Confirmed Technical Debt & Defects

### Confirmed Defects
1. **Production Deployment Staleness (`404 Cannot POST /api/wishlist` & `404 Cannot GET /api/hero-banners/puja`):** Live `api.vedastructure.com` runs pre-PR #27 code due to the `refs/deploy/veda-backend-current` bootstrap deadlock (pending CI/CD fix in `.github/workflows/deploy-backend.yml` & `scripts/deploy-backend.sh`).
2. **`procedureSteps` String Array Bug (`pujaCatalogueService.js` L95–100):** `{ ...s, step }` corrupts string items authored in Admin `PujaServiceForm.tsx`, leaving `title` and `description` `undefined` on `PujaServiceDetails.jsx`.
3. **Hardcoded Cashfree `"sandbox"` Mode in Frontend (`RitualBookingContext.jsx` L1918):** `load({ mode: "sandbox" })` is hardcoded instead of reading an environment variable (`VITE_CASHFREE_MODE` / `VITE_CASHFREE_ENV`).
4. **Booking Time Select Initial State Mismatch (`PujaSinglePageBooking.jsx` L425 & `RitualBookingContext.jsx` L433):** Dropdown displays `"06:00 AM"` while `configuration.bookingTime` is `""`.
5. **Broken Admin `purpose` & FAQ Displays (`PujaServices.tsx`, `PujaServiceDetail.tsx`):** `s.purpose?.name` reads `.name` on a string (always shows `"Vedic Ritual"`); `PujaServiceDetail.tsx` reads `faq.q`/`faq.a` instead of `faq.question`/`faq.answer` and prints raw `fullDescription` HTML tags.
6. **Anchor & Pagination Counter Bugs (`PujaCatalogueListing.jsx`, `PujaCategoryListing.jsx`):** `#puja-catalogue` target missing; `PujaCategoryListing` always prints `1–6` range regardless of `limit: 100`.
7. **Frontend & Admin ESLint Failures:** `frontend-user1` fails `npm run lint` (304 problems: 295 errors, 9 warnings — including `react-hooks/rules-of-hooks` in `LibraryDetailReader.jsx`, `YagyaBookingPanel.jsx`, `YagyaGallery.jsx`, `react-hooks/purity` in `PujaByOccasion.jsx`/`FeaturedUpcomingPuja.jsx`/`NextUpcomingPujaSpotlight.jsx`, `react-hooks/static-components` in Library trees, `no-unused-vars`, and obfuscated `tailwind.config.js`). `admin-veda-structure` fails `npm run lint` (285 problems: 256 errors, 29 warnings).
8. **Unused / Empty Files & Oversized Assets:**
   - Unused Puja files: `PujaPopularSection.jsx`, `PujaPurposeDiscovery.jsx`, `PujaConfigurationPreview.jsx`, `pujaCatalogueData.js`, `ProtectedRoute.jsx`.
   - 0-byte placeholder files: `frontend-user1/src/App.css`, `src/components/layout/PageContainer.jsx`, `src/components/common/EmptyState.jsx`, `src/components/common/Loader.jsx`, `src/components/common/Modal.jsx`.
   - Oversized bundled media observed in Vite build output: ~24 PNG assets at `7.3–9.3 MB` each (including `puja_about-CTap6Tc6.png` at `7,506.41 kB`) plus `sacred-aarti-hero.webm` at `26,928.04 kB`, and `index.js` at `3,524.59 kB` without route-level lazy splitting.
9. **SEO Gaps:** `PublicSEO` sets meta tags via client `useEffect` (not SSR/prerendered); `sitemap.controller.js` omits `updatedAt` (always outputs today's `<lastmod>`) and `pujaServiceAdmin.controller.js` does not invalidate sitemap cache on create/update; `ganesh-vighnaharta-puja` has `seo: {}` in DB.

---

## 3. Verification & Test Execution Results

All checks below were executed directly in this audit session without modifying any application files, configs, dependencies, or database records:

| Check / Suite | Command / Scope | Outcome | Details |
|---|---|---|---|
| **Frontend Vite Build** | `npx vite build --outDir <scratch>/dist-frontend` (skipped `generate-sitemap.js` to avoid mutating `public/sitemap.xml`) | **PASSED** (`exit 0`) | Built `2,307` modules in `3.06s`; chunk-size warnings (`index.js` `3,524.59 kB`). |
| **Frontend ESLint** | `npm run lint` in `frontend-user1` | **FAILED** (`exit 1`) | **304 problems (295 errors, 9 warnings)**. `PujaServiceDetails.jsx` itself had **0** lint errors; `PujaSinglePageBooking.jsx` had 6 `no-unused-vars` errors; `RitualBookingContext.jsx` had 4 `exhaustive-deps` warnings. |
| **Admin TypeScript Check** | `npm run typecheck` in `admin-veda-structure` | **PASSED** (`exit 0`) | 0 TypeScript errors. |
| **Admin ESLint** | `npm run lint` in `admin-veda-structure` | **FAILED** (`exit 1`) | **285 problems (256 errors, 29 warnings)** (mostly `@typescript-eslint/no-explicit-any`, `no-unused-vars`, `no-useless-escape`). |
| **Admin Vite Build** | `npx vite build --outDir <scratch>/dist-admin` | **PASSED** (`exit 0`) | Built `1,715` modules in `10.30s`. |
| **Backend Syntax Check** | `node --check` on all `.js`/`.cjs`/`.mjs` in `backend/src` & `backend/migrations` | **PASSED** (`exit 0`) | **267** files checked, **0** failures. |
| **Rich Text Rendering Suite** | `node frontend-user1/src/features/yagyaPuja/tests/testRichTextDescriptionRendering.cjs` | **PASSED** (`exit 0`) | **16 / 16** passed. |
| **Booking Data-Shape Regression** | `node frontend-user1/src/features/yagyaPuja/tests/testBookingDataShapeRegression.cjs` | **PASSED** (`exit 0`) | **18 / 18** passed. |
| **Combined Single-Page Bookings** | `node frontend-user1/src/features/yagyaPuja/tests/testCombinedSinglePageBookings.cjs` | **PASSED** (`exit 0`) | **12 / 12** passed. |
| **Sticky Summary Layout Checks** | `node frontend-user1/src/features/yagyaPuja/tests/testStickySummaryLayout.cjs` | **PASSED** (`exit 0`) | **28 / 28** passed. |
| **Special Puja Frontend Checks** | `node frontend-user1/src/features/yagyaPuja/tests/testSpecialPujaFrontend.cjs` | **PASSED** (`exit 0`) | All checks passed. |
| **Wishlist Auth Redirect Test** | `node frontend-user1/src/features/wishlist/testAuthRedirect.mjs` | **PASSED** (`exit 0`) | Passed. |
| **Ritual Category View-All Audit** | `node frontend-user1/src/features/yagyaPuja/tests/testRitualCategoryViewAllAudit.cjs` | **FAILED** (`exit 1`) | **25 passed, 9 failed** (outdated assertions vs current routes, border tokens, and refactored `Navbar.jsx`). |
| **Wishlist Slice Unit Test** | `node frontend-user1/src/features/wishlist/testWishlistSlice.mjs` | **FAILED** (`exit 1`) | `ERR_MODULE_NOT_FOUND` in bare Node ESM due to extensionless `./authService` import in `authSlice.js` (requires bundler/Vite loader). |
| **Deploy Script & Workflow Validation** | `bash -n`, `js-yaml`, and 10-scenario simulation suite on pending CI/CD fixes | **PASSED** (`exit 0`) | **10 / 10** simulations passed. |
| **Live Production Read-Only API Probe** | `curl` to `https://api.vedastructure.com/api/...` | **COMPLETED** | `/api/health` -> `200`; `/api/puja-services/ganesh-vighnaharta-puja` -> `200`; `/api/wishlist` -> `404`; `/api/hero-banners/puja` -> `404`. |
| **Live Browser DOM Inspection** | `browser` subagent via Chrome DevTools MCP | **BLOCKED / NOT RUN** | `mcp_chrome_devtools_list_pages` timed out after 60s waiting for Chrome remote debugging connection. |
| **Backend DB Integration Tests** | `backend/npm test` & seed/API suites | **NOT RUN** | Requires live PostgreSQL database connection; skipped per read-only audit rules. |
