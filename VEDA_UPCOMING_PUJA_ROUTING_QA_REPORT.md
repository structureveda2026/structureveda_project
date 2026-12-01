# VEDA STRUCTURE: UPCOMING PUJA ROUTING & LAYOUT QA REPORT

> **Scope:** Public Frontend (`frontend-user1`) Upcoming Puja routing and layout consistency only. No backend, database, API, booking/payment logic, Admin Panel, Library, or regular Puja/Yagya/Homa/Japa/Path pages were modified.

---

## 1. Canonical Routes & Layout Structure

All Upcoming Puja pages now render inside `YagyaPujaLayout` (`YagyaPujaNavBar` + Yagya & Puja header/search/login controls):

| Page | Canonical Route | Layout Wrapper |
|---|---|---|
| **Upcoming Puja Listing** | `/yagya-puja/puja/upcoming` | `YagyaPujaLayout` |
| **Upcoming Puja All Events** | `/yagya-puja/puja/upcoming/all` | `YagyaPujaLayout` |
| **Upcoming Puja Detail** | `/yagya-puja/puja/upcoming/:slug` | `YagyaPujaLayout` |
| **Upcoming Puja Booking** | `/yagya-puja/puja/upcoming/:slug/book?packageId=<id>` | `YagyaPujaLayout` |

### Route Ordering & Backward Compatibility
- In `frontend-user1/src/routes/AppRoutes.jsx`, static `/yagya-puja/puja/upcoming` and `/yagya-puja/puja/upcoming/all` are placed **before** `/yagya-puja/puja/upcoming/:slug` and `/yagya-puja/puja/upcoming/:slug/book`, and all `upcoming/*` routes are placed **before** `/yagya-puja/puja/:slug` so dynamic parameters never capture `/upcoming`.
- Legacy `/puja/:slug` and `/puja/:slug/book` paths redirect via `LegacyUpcomingPujaRedirect` and `LegacyUpcomingPujaBookingRedirect` to `/yagya-puja/puja/upcoming/:slug` and `/yagya-puja/puja/upcoming/:slug/book` (preserving query string and hash) so old links land inside `YagyaPujaLayout`.

---

## 2. Files Modified

| File | Summary of Changes |
|---|---|
| `frontend-user1/src/routes/AppRoutes.jsx` | Moved `PujaDetails` and `PujaBookingPage` under `YagyaPujaLayout` at `/yagya-puja/puja/upcoming/:slug` and `/yagya-puja/puja/upcoming/:slug/book`; added `LegacyUpcomingPujaRedirect` and `LegacyUpcomingPujaBookingRedirect`. |
| `frontend-user1/src/features/puja/pages/PujaDetails.jsx` | Updated **Proceed to Booking** navigation to `/yagya-puja/puja/upcoming/${slug}/book?packageId=...`. |
| `frontend-user1/src/features/puja/pages/PujaBookingPage.jsx` | Updated **Back** and **Change Package** links to `/yagya-puja/puja/upcoming/${slug}?packageId=...#packages` and invalid-package fallback link to `/yagya-puja/puja/upcoming/${slug}#packages`. |
| `frontend-user1/src/features/puja/components/FeaturedUpcomingPuja.jsx` | Updated event links to `/yagya-puja/puja/upcoming/${event.slug}`. |
| `frontend-user1/src/features/puja/components/NextUpcomingPujaSpotlight.jsx` | Updated spotlight links to `/yagya-puja/puja/upcoming/${currentEvent.slug}`. |
| `frontend-user1/src/features/puja/components/PujaByOccasion.jsx` | Updated occasion card links to `/yagya-puja/puja/upcoming/${singleEvent.slug}`. |
| `frontend-user1/src/features/puja/components/PujaCard.jsx` | Updated card link to `/yagya-puja/puja/upcoming/${puja.slug}`. |
| `frontend-user1/src/features/puja/components/UpcomingPujaCalendar.jsx` | Updated calendar event links to `/yagya-puja/puja/upcoming/${event.slug}`. |
| `frontend-user1/src/features/puja/components/UpcomingPujaCard.jsx` | Updated listing card link to `/yagya-puja/puja/upcoming/${puja.slug}`. |
| `frontend-user1/src/features/puja/components/UpcomingSpecialEvents.jsx` | Updated special event link to `/yagya-puja/puja/upcoming/${matchingEvents[0].slug}`. |

---

## 3. Verification Results

| Check | Result | Details |
|---|---|---|
| **Vite Production Build** (`npx --prefix frontend-user1 vite build frontend-user1`) | **PASS** | `✓ 2303 modules transformed`, built in `4.70s`, exit code `0` |
| **ESLint** (`AppRoutes.jsx`, `PujaDetails.jsx`, `PujaBookingPage.jsx`, `UpcomingPujaCard.jsx`) | **PASS** | 0 errors in those files (the other 6 edited card/calendar components only have pre-existing `react-hooks/purity` `Date.now` / unused-var lint errors unrelated to the route string edits) |
| **Headless Chrome E2E QA** (`1440×900` Desktop & `390×844` Mobile) | **PASS** | `ROUTING_QA_PASSED` with `0` console errors. Verified: (1) `/yagya-puja/puja/upcoming` renders `YagyaPujaNavBar`; (2) `/yagya-puja/puja/upcoming/dfsdfads` renders `YagyaPujaNavBar` on direct access & reload; (3) **Proceed to Booking** navigates to `/yagya-puja/puja/upcoming/dfsdfads/book?packageId=...` with `YagyaPujaNavBar` preserved on reload and on `390×844` mobile (`0` horizontal overflow); (4) **Change Package** returns to `/yagya-puja/puja/upcoming/dfsdfads?packageId=...#packages`; (5) legacy `/puja/dfsdfads` redirects cleanly to `/yagya-puja/puja/upcoming/dfsdfads` inside `YagyaPujaLayout` |

### Captured Verification Screenshots
- `qa_routing_listing_desktop.png`
- `qa_routing_details_desktop.png`
- `qa_routing_booking_desktop.png`
- `qa_routing_booking_mobile.png`
