# Veda Structure: Complete Yagya & Puja Booking Flow Regression Audit Report

**Audit Date:** 2026-11-29  
**Trigger Issue:** React runtime error on `/yagya-puja/puja/rudrabhishek-puja/book`:  
`Objects are not valid as a React child (found: object with keys {id, name, slug, description}).`

---

## 1. Booking Architecture Discovery (Phase 1 & Phase 2)

### Public Booking Routes (`frontend-user1/src/routes/AppRoutes.jsx`)
- `/yagya-puja/puja/:slug/book` -> `RitualBookingWizard` (`serviceType="PUJA"`) -> `PujaSinglePageBooking`
- `/yagya-puja/yagya/:slug/book` -> `RitualBookingWizard` (`serviceType="YAGYA"`) -> `YagyaSinglePageBooking`
- `/yagya-puja/japa/:slug/book` -> `RitualBookingWizard` (`serviceType="JAPA"`) -> `JapaSinglePageBooking`
- `/yagya-puja/path/:slug/book` -> `RitualBookingWizard` (`serviceType="PATH"`) -> `PathSinglePageBooking`
- `/yagya-puja/homa/:slug/book` -> `RitualBookingWizard` (`serviceType="HOMA"`) -> `HomaSinglePageBooking`
- `/yagya-puja/special-puja/samskar/:slug/book` -> `RitualBookingWizard` (`serviceType="PUJA"`) -> `PujaSinglePageBooking` (with `SHODASHA_SAMSKARS` fallback registry)
- `/puja/:slug` -> `PujaDetails` -> `SankalpForm` (independent Upcoming Community Puja booking flow)
- Booking status routes: `/yagya-puja/{yagya,japa,path,homa}/:slug/booking-status` -> `{Yagya,Japa,Path,Homa}BookingStatus`

### Shared State, Pricing, Booking & Payment Pipeline
- **Frontend State & Orchestration:** `frontend-user1/src/features/yagyaPuja/context/RitualBookingContext.jsx`
- **Catalogue Services:** `pujaCatalogueService.js`, `yagyaCatalogueService.js`, `homaCatalogueService.js`, `japaCatalogueService.js`, `pathCatalogueService.js`
- **Authoritative Backend Pricing:** `POST /api/ritual-bookings/calculate-price`
- **Booking Creation:** `POST /api/ritual-bookings` (generates `VEDA-*` reference)
- **Payment Order & Verification:** Cashfree order creation and server-side verification via `/api/payments/*` (`payment.routes.js`), with webhook signature verification.
- **Confirmation View:** `RitualBookingConfirmation.jsx`

---

## 2. Service-Wise Booking Health (Table A)

> **Note on Browser & Live Payment Testing:** Live Chrome browser verification could not be executed in this environment because Chrome DevTools remote debugging was not active (`DevToolsActivePort` missing). Live Cashfree checkout transactions were not executed to avoid real payment charges. Statuses below reflect verified API/serializer responses, static/unit regression checks, and backend integration tests.

### Puja (`/yagya-puja/puja/:slug/book`)

| Service | Route | Page Loads | Data Rendering | Form | Pricing | Booking API | Payment Flow | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Sacred Rudrabhishek Puja | `/yagya-puja/puja/rudrabhishek-puja/book` | PASS (build + fix) | PASS (fixed `category.name`) | PASS (static) | PASS (₹1,100, HTTP 200) | PASS (verified via unified/P3 regression) | NOT TESTED (live browser/sandbox) | **PARTIAL** |
| Ganesha Vighnaharta Puja | `/yagya-puja/puja/ganesh-vighnaharta-puja/book` | PASS (build + fix) | PASS (fixed `category.name`) | PASS (static) | PASS (₹1,100, HTTP 200) | PASS (shared controller) | NOT TESTED | **PARTIAL** |
| Kashi Ganga Ghat Pujan & Aarti | `/yagya-puja/puja/kashi-ganga-pujan/book` | PASS (build + fix) | PASS (fixed `category.name`) | PASS (static) | PASS (₹1,100, HTTP 200) | PASS (shared controller) | NOT TESTED | **PARTIAL** |
| Maha Lakshmi Sri Suktam Puja | `/yagya-puja/puja/maha-lakshmi-sri-suktam-puja/book` | PASS (build + fix) | PASS (fixed `category.name`) | PASS (static) | PASS (₹1,200, HTTP 200) | PASS (shared controller) | NOT TESTED | **PARTIAL** |
| Gauri Shankar & Vivah Badha Nivaran Puja | `/yagya-puja/puja/shiva-parvati-vivah-puja/book` | PASS (build + fix) | PASS (fixed `category.name`) | PASS (static) | PASS (₹1,350, HTTP 200) | PASS (shared controller) | NOT TESTED | **PARTIAL** |
| Maha Mrityunjaya Puja | `/yagya-puja/puja/maha-mrityunjaya-puja/book` | PASS (build + fix) | PASS (fixed `category.name`) | PASS (static) | PASS (₹1,500, HTTP 200) | PASS (shared controller) | NOT TESTED | **PARTIAL** |
| Navagraha Shanti Puja | `/yagya-puja/puja/navagraha-shanti-puja/book` | PASS (build + fix) | PASS (fixed `category.name`) | PASS (static) | PASS (₹1,500, HTTP 200) | PASS (shared controller) | NOT TESTED | **PARTIAL** |
| Special Puja: 16 Shodasha Samskars | `/yagya-puja/special-puja/samskar/:slug/book` | PASS (build + fix) | PASS (string `category`) | PASS (static) | BLOCKED (404 on backend; uses frontend baseline ₹5,100) | BLOCKED (not seeded in `puja_services`) | BLOCKED | **BLOCKED** |

### Yagya (`/yagya-puja/yagya/:slug/book`)

| Service | Route | Page Loads | Data Rendering | Form | Pricing | Booking API | Payment Flow | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Ganapati Siddhi Maha Yagya | `/yagya-puja/yagya/maha-ganapati-atharvashirsha-yagya/book` | PASS (build) | PASS (no raw object render) | PASS (11/11 static checks) | PASS (₹18,000, HTTP 200) | PASS (shared controller) | NOT TESTED | **PARTIAL** |
| Maha Mrityunjaya Yagya | `/yagya-puja/yagya/maha-mrityunjaya-yagya/book` | PASS (build) | PASS | PASS | PASS (₹21,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Maha Lakshmi Sri Suktam Yagya | `/yagya-puja/yagya/maha-lakshmi-kubera-yagya/book` | PASS (build) | PASS | PASS | PASS (₹21,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Navagraha Shanti Maha Yagya | `/yagya-puja/yagya/navagraha-shanti-maha-yagya/book` | PASS (build) | PASS | PASS | PASS (min 4 pandits enforced, HTTP 200 w/ 4+) | PASS | NOT TESTED | **PARTIAL** |
| Rudra Maha Yagya | `/yagya-puja/yagya/maha-rudra-yagya-kashi/book` | PASS (build) | PASS | PASS | PASS (min 5 pandits enforced, HTTP 200 w/ 5+) | PASS | NOT TESTED | **PARTIAL** |
| Durga Chandi Maha Yagya | `/yagya-puja/yagya/durga-saptashati-chandi-homa/book` | PASS (build) | PASS | PASS | PASS (min 5 pandits enforced, HTTP 200 w/ 5+) | PASS | NOT TESTED | **PARTIAL** |

### Homa (`/yagya-puja/homa/:slug/book`)

| Service | Route | Page Loads | Data Rendering | Form | Pricing | Booking API | Payment Flow | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Maha Ganapati Homa | `/yagya-puja/homa/ganapati-homa/book` | PASS (build) | PASS | PASS | PASS (₹7,500, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Navagraha Homa | `/yagya-puja/homa/navagraha-homa/book` | PASS (build) | PASS | PASS | PASS (₹9,500, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Maha Lakshmi & Kubera Homa | `/yagya-puja/homa/lakshmi-kubera-homa/book` | PASS (build) | PASS | PASS | PASS (₹10,500, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Maha Mrityunjaya Homa | `/yagya-puja/homa/maha-mrityunjaya-homa/book` | PASS (build) | PASS | PASS | PASS (₹11,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Rudra Homa (Shri Rudram Fire Ritual) | `/yagya-puja/homa/rudra-homa/book` | PASS (build) | PASS | PASS | PASS (₹12,500, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Durga Homa (Chandi Homa) | `/yagya-puja/homa/durga-chandi-homa/book` | PASS (build) | PASS | PASS | PASS (₹15,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Ayushya Homa (Longevity Fire Ritual) | `/yagya-puja/homa/ayushya-homa/book` | PASS (build) | PASS | PASS | PASS (₹8,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Vastu Shanti Homa | `/yagya-puja/homa/vastu-shanti-homa/book` | PASS (build) | PASS | PASS | PASS (₹8,500, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |

### Japa (`/yagya-puja/japa/:slug/book`)

| Service | Route | Page Loads | Data Rendering | Form | Pricing | Booking API | Payment Flow | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Shiva Panchakshari Mantra Japa | `/yagya-puja/japa/shiva-panchakshari-japa/book` | PASS (build) | PASS | PASS | PASS (₹15,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Navagraha Mantra Japa | `/yagya-puja/japa/navagraha-mantra-japa/book` | PASS (build) | PASS | PASS | PASS (₹16,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Maha Mrityunjaya Japa | `/yagya-puja/japa/maha-mrityunjaya-japa/book` | PASS (build) | PASS | PASS | PASS (₹18,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Durga Saptashati & Navarna Japa | `/yagya-puja/japa/durga-saptashati-mantra-japa/book` | PASS (build) | PASS | PASS | PASS (₹19,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Gayatri Mantra Japa | `/yagya-puja/japa/gayatri-mantra-japa/book` | PASS (build) | PASS | PASS | PASS (₹24,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Hanuman Moola Mantra Japa | `/yagya-puja/japa/hanuman-mantra-japa/book` | PASS (build) | PASS | PASS | PASS (₹14,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Maha Ganapati Mantra Japa | `/yagya-puja/japa/ganapati-atharvashirsha-japa/book` | PASS (build) | PASS | PASS | PASS (₹15,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Maha Lakshmi & Shri Suktam Japa | `/yagya-puja/japa/maha-lakshmi-shri-suktam-japa/book` | PASS (build) | PASS | PASS | PASS (₹17,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |

### Path (`/yagya-puja/path/:slug/book`)

| Service | Route | Page Loads | Data Rendering | Form | Pricing | Booking API | Payment Flow | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Aditya Hridaya Stotra & Surya Namaskar Recitation | `/yagya-puja/path/aditya-hridaya-stotra-surya-path/book` | PASS (build) | PASS | PASS | PASS (₹3,800, HTTP 200) | PASS (36/36 P3 tests) | NOT TESTED | **PARTIAL** |
| Sundarkand Path | `/yagya-puja/path/sundarkand-path/book` | PASS (build) | PASS | PASS | PASS (₹5,100, HTTP 200) | PASS (36/36 P3 tests) | NOT TESTED | **PARTIAL** |
| Shiva Mahimna Stotra & Namakam-Chamakam (Rudri Path) | `/yagya-puja/path/shiva-mahimna-rudri-path/book` | PASS (build) | PASS | PASS | PASS (₹6,500, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Shrimad Bhagavad Gita Sampurna Recitation | `/yagya-puja/path/shrimad-bhagavad-gita-recitation/book` | PASS (build) | PASS | PASS | PASS (₹9,500, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Durga Saptashati Path (Chandi Path) | `/yagya-puja/path/durga-saptashati-path/book` | PASS (build) | PASS | PASS | PASS (₹11,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Shri Ramcharitmanas Akhand / Navah Parayan | `/yagya-puja/path/ramcharitmanas-navah-parayan/book` | PASS (build) | PASS | PASS | PASS (₹31,000, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Vishnu Sahasranama & Purusha Suktam Path | `/yagya-puja/path/vishnu-sahasranama-purusha-suktam-path/book` | PASS (build) | PASS | PASS | PASS (₹4,500, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |
| Shri Suktam & Kanakadhara Stotra Path | `/yagya-puja/path/shri-suktam-kanakadhara-stotra-path/book` | PASS (build) | PASS | PASS | PASS (₹4,800, HTTP 200) | PASS | NOT TESTED | **PARTIAL** |

### Upcoming Puja (`/puja/:slug`)

| Service | Route | Page Loads | Data Rendering | Form | Pricing | Booking API | Payment Flow | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Upcoming Community Puja (`SankalpForm`) | `/puja/:slug` | PASS (build) | PASS (no object-as-child) | NOT TESTED | N/A | NOT TESTED (0 active upcoming pujas in local DB) | NOT TESTED | **NOT TESTED** |

---

## 3. Confirmed Defects (Table B)

### Defect 1: Object-as-React-Child Crash on All Standard Puja Booking Routes
- **Service & Route:** All backend Puja services via `/yagya-puja/puja/:slug/book` (triggered on `/yagya-puja/puja/rudrabhishek-puja/book`).
- **Exact File & Line:** `frontend-user1/src/features/yagyaPuja/components/booking/PujaSinglePageBooking.jsx:145` (rendered at lines `299` and `1181`).
- **Root Cause:** `serializePublicPujaServiceDetail` (`backend/src/serializers/pujaService.serializer.js:125-131`) returns `category` as `{ id, name, slug, description }`. `PujaSinglePageBooking.jsx` assigned `const ceremonyCategory = specialContext?.category || service?.category || "Puja"` and rendered `{ceremonyCategory}` directly in JSX. For standard Puja bookings where `specialContext` is `null`, React attempted to render the category object directly, throwing `Objects are not valid as a React child`.
- **Recent Regression?** **YES** — introduced in commit `c347acd` (2026-11-28) during Special Puja integration.
- **Fix Implemented:** Safely normalized `ceremonyCategory` in `PujaSinglePageBooking.jsx:145-149`:
  ```js
  const rawCategory = specialContext?.category || service?.category;
  const ceremonyCategory =
    typeof rawCategory === "string"
      ? rawCategory
      : rawCategory?.name || "Puja";
  ```
- **Regression Test Added:** `frontend-user1/src/features/yagyaPuja/tests/testBookingDataShapeRegression.cjs`
- **Verification Result:** **PASS** (18/18 checks passed + Vite production build passed).

### Defect 2: `TypeError` in `RitualBookingContext.jsx` Error Fallback When `service.category` Is an Object
- **Service & Route:** Any booking route (`/yagya-puja/{puja,yagya,homa,japa,path}/:slug/book`) if `calculatePrice` enters its `catch` block.
- **Exact File & Line:** `frontend-user1/src/features/yagyaPuja/context/RitualBookingContext.jsx:2212`.
- **Root Cause:** `service?.category?.includes("Samskar")` assumes `service.category` is always a string. For all backend-serialized services, `service.category` is an object `{ id, name, slug, description }` (missing `.includes()`), throwing `TypeError: service?.category?.includes is not a function` inside the `catch` block and leaving `isCalculatingPrice` stuck as `true`.
- **Recent Regression?** **YES** — introduced in commit `c347acd` (2026-11-28).
- **Fix Implemented:** Extracted string `categoryName` safely before calling `.includes("Samskar")` (`RitualBookingContext.jsx:2211-2218`).
- **Regression Test Added:** `frontend-user1/src/features/yagyaPuja/tests/testBookingDataShapeRegression.cjs`
- **Verification Result:** **PASS** (18/18 checks passed + Vite production build passed).

---

## 4. Git Regression Findings (Table C)

- **Commit `c347acd` (`fix code`, 2026-11-28):**
  - Modified `frontend-user1/src/features/yagyaPuja/components/booking/PujaSinglePageBooking.jsx` (added `ceremonyCategory = specialContext?.category || service?.category || "Puja"` and rendered it at line 1181, replacing static `"SACRED CEREMONY"`).
  - Modified `frontend-user1/src/features/yagyaPuja/context/RitualBookingContext.jsx` (added `service?.category?.includes("Samskar")`).
  - Both changes assumed `service.category` was a string (as in `SHODASHA_SAMSKARS`), overlooking that `serializePublicPujaServiceDetail` returns `category` as `{ id, name, slug, description }`.
- **Commit `f22b5f2` (`fix and improove code`, 2026-11-04):**
  - Introduced `PujaSinglePageBooking.jsx`, `YagyaSinglePageBooking.jsx`, `HomaSinglePageBooking.jsx`, `JapaSinglePageBooking.jsx`, and `PathSinglePageBooking.jsx`. Audit confirmed the other four (`Yagya`, `Homa`, `Japa`, `Path`) do not render `service.category` or `service.purposeDetails` directly in JSX.

---

## 5. Final Verification Summary (Section D)

- **Frontend Regression & Static Suites:**
  - `testBookingDataShapeRegression.cjs`: **18/18 PASS**
  - `testCombinedSinglePageBookings.cjs`: **12/12 PASS**
  - `testYagyaSinglePageBooking.cjs`: **11/11 PASS**
  - `testFamilyMemberAndInteractiveSections.cjs`: **47/47 PASS**
  - `testStickySummaryLayout.cjs`: **28/28 PASS**
  - `qaSpecialPujaVerification.cjs`: **PASS** (note: documents that 16 Shodasha Samskars are blocked on backend pricing/booking because individual Samskar slugs are not seeded in `puja_services`).
- **Backend API & Integration Tests:**
  - `testPhase1UnifiedBookings.cjs`: **32/32 PASS** (includes `/api/ritual-bookings/calculate-price`, `/api/payments/booking-status/:ref`, Cashfree webhook signature verification).
  - `test_phase_p3_path_pricing_booking.cjs`: **36/36 PASS** (Path pricing, booking creation, and regression for PUJA, YAGYA, HOMA, JAPA).
  - Live local Express catalogue + pricing audit across seeded DB services: HTTP `200` confirmed for all 7 seeded Pujas, 8 Homas, 8 Japas, 8 Paths, and Yagyas with valid pandit/tier parameters.
- **Production Build (`npm --prefix frontend-user1 run build`):** **PASS** (`✓ built in 17.36s`, 2294 modules transformed).
- **Browser & Live Payment Limitations:**
  - Live Chrome DevTools browser verification could not run because Chrome remote debugging was unavailable (`DevToolsActivePort` not found).
  - Live Cashfree checkout/payment completion was not executed to avoid real transactions.
  - Local DB had 0 active Upcoming Pujas, so `/puja/:slug` (`SankalpForm`) could not be exercised against live DB data.
