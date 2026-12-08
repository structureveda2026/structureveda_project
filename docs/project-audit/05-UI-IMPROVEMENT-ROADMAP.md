# 05 — Recommended UI & Data Alignment Roadmap

> **Note:** This document defines a phased plan for future implementation tasks. No changes should be started until reviewed and approved separately.

---

## Phase 0 — Unblock Production Deployment (Prerequisite)
- **Goal:** Land the pending CI/CD fixes so `api.vedastructure.com` runs the latest `main` backend (`/api/wishlist`, `/api/hero-banners`, ritual trash/soft-delete, and pending migrations).
- **Files:** `.github/workflows/deploy-backend.yml`, `scripts/deploy-backend.sh`.
- **Verification:** Confirm `POST /api/wishlist` returns `401` (not `404`) and `GET /api/hero-banners/puja` returns `200`/JSON `404` after merge.

---

## Phase 1 — Fix Puja Data-Shape & Rendering Mismatches (Zero Layout Disruption)
- **Goal:** Ensure Admin-authored Puja services and FAQs render reliably on `PujaServiceDetails.jsx` and Admin detail/list views.
- **Exact Files Likely to Change:**
  - `frontend-user1/src/services/pujaCatalogueService.js`: Handle `typeof s === "string"` inside `normalizedProcedureSteps` (lines 95–100) so Admin `string[]` steps map to `{ step, title: s, description: "" }`; only fall back to `shortDescription` in Hero/About without duplicating verbatim when `fullDescription` is empty if desired.
  - `frontend-user1/src/features/yagyaPuja/pages/PujaServiceDetails.jsx`:
    - Guard category link with `service.category?.slug` on the Hero chip (L311).
    - Add fallback for `${service.deity || "Sacred Deity"} Invocation` (L449).
    - Add `aria-expanded={isOpen}` to FAQ toggle button (L724).
    - Render FAQ answers via `<RitualRichTextDescription content={faq.answer} />` (L741).
    - Filter `relatedServices` by `service.category?.slug` when present (fallback to global if fewer than 3).
  - *(Optional Admin cleanup in separate Admin ticket)*: `backend/src/serializers/pujaService.serializer.js` + `admin-veda-structure/src/pages/PujaServices.tsx` & `PujaServiceDetail.tsx` (`purpose?.name`, `faq.question`/`answer`, `Ritual` rich text preview, `/admin/puja-categories` dropdown).
- **Regression Risk:** Low–Medium (scoped to Regular Puja files; verify `testRichTextDescriptionRendering.cjs` and `testBookingDataShapeRegression.cjs` after changes).

---

## Phase 2 — Puja Service Details Page UI/UX & Responsive Redesign
- **Goal:** Improve visual hierarchy, eliminate sparse grid gaps, fix background alternation, reduce redundant metadata/whitespace, and add Wishlist support on the detail page.
- **Scope Boundaries:** Confine styling and markup edits to `PujaServiceDetails.jsx` and `.veda-puja-scope` selectors in `frontend-user1/src/index.css`. Do **not** alter `:root` tokens, `Footer.jsx`, `YagyaPujaNavBar.jsx`, `RitualBookingWizard.jsx`, `Library`, or other ritual pages.
- **Planned Improvements in `frontend-user1/src/features/yagyaPuja/pages/PujaServiceDetails.jsx`:**
  1. **Hero & Gallery:** Add `<WishlistHeartButton itemType="puja" itemId={service.id} slug={service.slug} name={service.name} />`; remove duplicate `locationType` pill/chip overlap; tighten vertical padding on mobile/desktop.
  2. **About the Ceremony:** Prevent `shortDescription` duplication when `fullDescription` is null; consider dynamic image fallback (`service.galleryImages[1] || service.bannerImage || defaultAboutImage`) and compress `puja_about.png` (currently 7.5 MB); refine 4-card highlight grid (`grid-cols-1 sm:grid-cols-2`) for narrow 320–360px screens.
  3. **Dynamic Grid Columns & Background Alternation:**
     - Adapt grid column count in `Why Perform This Puja?` and `How the Puja is Performed` to item count (2 items -> 2 cols, 3 items -> 3 cols, 4+ -> 4 cols) so no trailing empty column appears.
     - Compute section surface alternating classes (`bg-veda-background` vs `bg-veda-surface-tint`) dynamically across whichever optional sections are actually rendered.
     - Standardize container `max-w` alignment across grid sections.
  4. **When & Where Consolidation:** Surface `service.location` alongside `locationType` and consolidate repeated Hero duration/location info into a cleaner concise block.
  5. **Section Padding:** Reduce excessive `py-16 sm:py-20` / `py-20 sm:py-24` spacing where sections contain only 1–2 items.
- **Regression Risk:** Low (isolated to `PujaServiceDetails.jsx` and `.veda-puja-scope`).

---

## Phase 3 — Puja Listing & Booking Polish (Separate Focused Scope)
- **Goal:** Fix confirmed catalogue/booking functional bugs outside the details page.
- **Exact Files Likely to Change:**
  - `frontend-user1/src/features/yagyaPuja/pages/PujaCatalogueListing.jsx` / `PujaCategoryDiscovery.jsx` / `PujaFinalCta.jsx`: Fix `#puja-catalogue` smooth-scroll target ID mismatch.
  - `frontend-user1/src/features/yagyaPuja/pages/PujaCategoryListing.jsx`: Fix hardcoded `1–6` item range counter when `limit: 100`.
  - `frontend-user1/src/features/yagyaPuja/pages/PujaAllCatalogueListing.jsx`: Replace hardcoded `"8 Canonical Deity Traditions"` with dynamic `categories.length`.
  - `frontend-user1/src/features/yagyaPuja/components/booking/PujaSinglePageBooking.jsx` & `RitualBookingContext.jsx`:
    - Fix `bookingTime || "06:00 AM"` vs `bookingTime: ""` mismatch.
    - Parameterize Cashfree checkout mode (`import.meta.env.VITE_CASHFREE_MODE || "sandbox"`) instead of hardcoding `"sandbox"` (L1918).
    - *(Shared risk)* Verify all 5 ritual single-page bookings (`Puja`, `Yagya`, `Japa`, `Path`, `Homa`) if modifying `RitualBookingContext.jsx`!

---

## Phase 4 — Asset Optimization, SEO & Lint Cleanup (Backlog)
- Compress multi-MB PNGs (`frontend-user1/src/assets/images/**`, e.g., `puja_about.png` 7.5 MB -> WebP) and add route-level `React.lazy` splitting to reduce the `3.5 MB` main JS bundle.
- Update `backend/src/controllers/sitemap.controller.js` (`attributes` include `updatedAt`) and `pujaServiceAdmin.controller.js` (`invalidateSitemapCache()`).
- Address `eslint` errors incrementally by feature folder without destabilizing shared hooks.
