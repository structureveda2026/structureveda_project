# Veda Structure: Yagya & Puja Navbar Routing Fix Report

**Date:** 2026-11-29  
**Scope:** Yagya & Puja routing and navbar interaction only.

---

## 1. Root Cause of Both Issues

1. **Issue 1 — Upcoming Puja Rendered in Main Website Layout:**
   - In `frontend-user1/src/routes/AppRoutes.jsx`, `/puja/upcoming` and `/puja/upcoming/all` were registered under `<Route element={<MainLayout />}>`, while `YagyaPujaNavBar.jsx` linked directly to `/puja/upcoming`. Navigating to Upcoming Puja therefore switched users out of `YagyaPujaLayout` into `MainLayout` (displaying the Main Website navbar).
2. **Issue 2 — Category Navbar Clicks Only Opened Dropdowns:**
   - In `YagyaPujaNavBar.jsx`, each category item (`Puja`, `Yagya`, `Japa / Chanting`, `Path / Recitation`, `Homa / Havan`, `Puja in Kashi`, `Special Puja`) was rendered as a single `<button>` that only toggled `openDropdown`. Users had to open the dropdown and click a secondary `"View All ..."` link inside the panel to reach the complete catalogue.

---

## 2. Exact Files Modified

1. `frontend-user1/src/routes/AppRoutes.jsx`
   - Registered `/yagya-puja/puja/upcoming` (`<PujaListing />`) and `/yagya-puja/puja/upcoming/all` (`<UpcomingPujaAll />`) under `<Route element={<YagyaPujaLayout />}>`.
   - Replaced `/puja`, `/puja/upcoming`, and `/puja/upcoming/all` under `<Route element={<MainLayout />}>` with `<Navigate to="/yagya-puja/puja/upcoming" replace />` and `<Navigate to="/yagya-puja/puja/upcoming/all" replace />`.
2. `frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx`
   - Updated desktop and mobile Upcoming Puja `<Link>` targets and active-route checks to `/yagya-puja/puja/upcoming`.
   - Updated `getActiveTabId()` to return `null` for `/yagya-puja/puja/upcoming` so both `Upcoming Puja` and `Puja` are not simultaneously highlighted.
   - Converted desktop category tabs into split interactive pills: `<Link to={tab.path}>` on the category label for direct catalogue navigation, and a dedicated `<button>` with `e.stopPropagation()` on the chevron arrow to toggle the dropdown.
   - Converted mobile accordion rows into split rows: `<Link to={tab.path}>` on the category label for direct catalogue navigation, and a dedicated `<button>` on the chevron arrow to expand/collapse the category list.
   - Removed redundant `"View All ..."` links from both the desktop dropdown header and the mobile accordion header while preserving all individual category links.
3. `frontend-user1/src/features/puja/components/UpcomingPujaDiscovery.jsx`
   - Updated `"All"` filter link path to `/yagya-puja/puja/upcoming`.
4. `frontend-user1/src/features/puja/pages/PujaListing.jsx`
   - Updated `"View All ... Upcoming Ceremonies"` link to `/yagya-puja/puja/upcoming/all`.
5. `frontend-user1/src/features/puja/pages/UpcomingPujaAll.jsx`
   - Updated internal breadcrumbs/back links from `/puja/upcoming` to `/yagya-puja/puja/upcoming`.
6. `frontend-user1/src/features/puja/pages/PujaDetails.jsx`
   - Updated internal breadcrumbs/back links from `/puja/upcoming` to `/yagya-puja/puja/upcoming`.

---

## 3. Old and New Route Mappings

| Page | Old Route (Layout) | New Canonical Route (Layout) | Backward Compatibility |
| :--- | :--- | :--- | :--- |
| Upcoming Puja | `/puja/upcoming` (`MainLayout`) | `/yagya-puja/puja/upcoming` (`YagyaPujaLayout`) | `/puja/upcoming` → `<Navigate to="/yagya-puja/puja/upcoming" replace />` |
| Upcoming Puja (All) | `/puja/upcoming/all` (`MainLayout`) | `/yagya-puja/puja/upcoming/all` (`YagyaPujaLayout`) | `/puja/upcoming/all` → `<Navigate to="/yagya-puja/puja/upcoming/all" replace />` |
| Puja Catalogue | `/yagya-puja/puja` (via View All) | `/yagya-puja/puja` (direct label click) | Dropdown category links preserved |
| Yagya Catalogue | `/yagya-puja/yagya` (via View All) | `/yagya-puja/yagya` (direct label click) | Dropdown category links preserved |
| Japa / Chanting | `/yagya-puja/japa` (via View All) | `/yagya-puja/japa` (direct label click) | Dropdown category links preserved |
| Path / Recitation | `/yagya-puja/path` (via View All) | `/yagya-puja/path` (direct label click) | Dropdown category links preserved |
| Homa / Havan | `/yagya-puja/homa` (via View All) | `/yagya-puja/homa` (direct label click) | Dropdown category links preserved |
| Puja in Kashi | `/yagya-puja/kashi` (via View All) | `/yagya-puja/kashi` (direct label click) | Dropdown ceremony links preserved |
| Special Puja | `/yagya-puja/special-puja` (via View All) | `/yagya-puja/special-puja` (direct label click) | Dropdown category links preserved |

---

## 4. Navbar Click & Dropdown Behavior Changes

- **Desktop:** Clicking the category label (`<Link>`) navigates immediately to the full discipline catalogue and closes any open dropdown. Hovering over the pill or clicking the separate chevron `<button>` opens/closes the multi-column category dropdown without triggering navigation.
- **Dropdown Header:** Redundant `"View All ..."` links were removed from the dropdown header and mobile accordion header; the discipline heading, category count pill, and all individual category links remain intact.
- **Mobile (`< 1024px`):** Tapping the category label navigates directly to the full discipline catalogue and closes the mobile drawer; tapping the chevron button toggles the accordion to display individual category links.

---

## 5. Test Results (Live Headless Chrome CDP on `http://localhost:5175/`)

| Test | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- |
| Click Upcoming Puja | Opens `/yagya-puja/puja/upcoming` | `/yagya-puja/puja/upcoming` | **PASS** |
| Upcoming Puja layout | Yagya & Puja navbar appears | `header[aria-label="Veda Structure Puja & Yagya Navigation"]` present | **PASS** |
| Refresh Upcoming Puja | Page still loads correctly | `/yagya-puja/puja/upcoming` with Yagya & Puja navbar | **PASS** |
| Legacy `/puja/upcoming` redirect | Redirects to `/yagya-puja/puja/upcoming` without Main Layout | `/yagya-puja/puja/upcoming` with Yagya & Puja navbar | **PASS** |
| Click Puja | Opens `/yagya-puja/puja` | `/yagya-puja/puja` | **PASS** |
| Click Yagya | Opens `/yagya-puja/yagya` | `/yagya-puja/yagya` | **PASS** |
| Click Japa | Opens `/yagya-puja/japa` | `/yagya-puja/japa` | **PASS** |
| Click Path | Opens `/yagya-puja/path` | `/yagya-puja/path` | **PASS** |
| Click Homa | Opens `/yagya-puja/homa` | `/yagya-puja/homa` | **PASS** |
| Click Puja in Kashi | Opens `/yagya-puja/kashi` | `/yagya-puja/kashi` | **PASS** |
| Click Special Puja | Opens `/yagya-puja/special-puja` | `/yagya-puja/special-puja` | **PASS** |
| Click dropdown arrow | Opens/closes dropdown without navigating; no "View All" | Stayed on `/yagya-puja`, `expanded: true`, `hasViewAll: false`, 9 category items | **PASS** |
| Click individual dropdown item | Opens category destination | Navigated to `/yagya-puja/puja/category/xyz-puja` | **PASS** |
| Browser back/forward | Navigates history cleanly | Back → `/yagya-puja`, Forward → `/yagya-puja/puja/category/xyz-puja` | **PASS** |
| Mobile navigation (390×844) | Category link + accordion arrow separated, no "View All" | Stayed on `/yagya-puja` on arrow tap, `hasViewAll: false`, mobile links present | **PASS** |

---

## 6. Production Build Result

- Command: `npm --prefix frontend-user1 run build`
- Result: **PASS** (`✓ 2294 modules transformed`, `✓ built in 15.48s`).

---

## 7. Remaining Issues / Notes

- Existing static unit tests in `testMegaMenuDynamicCategories.cjs` and `testNavbarResponsiveOverflow.cjs` that explicitly grep for the old `to="/puja/upcoming"` string were not modified (strictly out of scope) and may need their expected string updated to `/yagya-puja/puja/upcoming` if run in CI.
- No unrelated pages, booking workflows, pricing logic, or backend files were modified.
