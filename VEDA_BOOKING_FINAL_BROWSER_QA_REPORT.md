# Veda Structure: Final Live Browser Booking QA Report

**QA Date:** 2026-11-29  
**Frontend Target:** `http://localhost:5175/` (Vite v8.2.1 dev server)  
**Backend Target:** `http://127.0.0.1:5000` (Express + PostgreSQL)  
**Browser Used:** Google Chrome Headless (`--headless=new`, controlled via Chrome DevTools Protocol WebSocket in Node.js)

---

## 1. Per-Route Live Browser Verification Summary

| Category | Route Tested | Page Renders (`<h1>`) | React / Page Exceptions | Console Errors | API Failures | Price Calculation | Required-Field Validation | Overall Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Puja** | `/yagya-puja/puja/rudrabhishek-puja/book` | PASS (`Arrange Sacred Rudrabhishek Puja`) | **0** | **0** | **0** | **PASS** (`₹1,100` -> `₹1,600` after `+` pandit click) | **PASS** (validation triggered) | **PASS** |
| **Yagya** | `/yagya-puja/yagya/maha-mrityunjaya-yagya/book` | PASS (`Arrange Maha Mrityunjaya Yagya`) | **0** | **0** | **0** | **PASS** (`₹21,000` + tiers `₹35k/₹51k/₹71k/₹91k`) | **PASS** (`Please enter the primary Yajman full name.`) | **PASS** |
| **Homa** | `/yagya-puja/homa/ayushya-homa/book` | PASS (`Ayushya Homa (Longevity Fire Ritual)`) | **0** | **0** | **0** | **PASS** (`₹8,000`) | **PASS** (Yajman name + mobile validation messages) | **PASS** |
| **Japa** | `/yagya-puja/japa/shiva-panchakshari-japa/book` | PASS (`Shiva Panchakshari Mantra Japa`) | **0** | **0** | **0** | **PASS** (`₹15,000` + counts `₹23k/₹42k/₹79k`) | **PASS** (Yajman name + mobile validation messages) | **PASS** |
| **Path** | `/yagya-puja/path/sundarkand-path/book` | PASS (`Sundarkand Path`) | **0** | **0** | **0** | **PASS** (`₹5,100`) | **PASS** (validation triggered) | **PASS** |
| **Special Puja (Samskar)** | `/yagya-puja/special-puja/samskar/namakarana/book` | PASS (`Arrange Namakarana (नामकरण)`) | **0** | 2 expected `AxiosError 404` logs | `404` on `/api/ritual-bookings/calculate-price` | **FALLBACK PASS** (`₹5,100` baseline displayed, no crash or infinite spinner) | **PASS** (validation triggered) | **BLOCKED (Backend DB)** |

---

## 2. Previously Broken Scenarios Verified

1. **Standard Puja with Object-Shaped `service.category` (`/yagya-puja/puja/rudrabhishek-puja/book`):**
   - **Result:** **PASS**. Page rendered `"Arrange Sacred Rudrabhishek Puja"` cleanly with `0` React exceptions and `0` console errors. The `Objects are not valid as a React child` error is completely resolved.
2. **Special Puja with String-Shaped `category` (`/yagya-puja/special-puja/samskar/namakarana/book`):**
   - **Result:** **PASS** (UI & fallback). Page rendered `"Arrange Namakarana (नामकरण)"` with `0` React exceptions.
3. **Price Calculation Success & Selection Updates:**
   - **Result:** **PASS**. On Rudrabhishek Puja, clicking the `+` pandit control updated the live backend-calculated total from `₹1,100` to `₹1,600` (`+₹500`) without page reload or errors.
4. **Price Calculation Failure & Fallback Behavior:**
   - **Result:** **PASS**. On Namakarana Samskar, `/api/ritual-bookings/calculate-price` returned `404` (expected since `namakarana` is not seeded in `puja_services`). `RitualBookingContext.jsx` caught the `404`, resolved `categoryName` safely without throwing `service?.category?.includes is not a function`, displayed the `₹5,100` baseline estimate, and cleared `isCalculatingPrice` (no infinite loading spinner).
5. **Required-Field Validation:**
   - **Result:** **PASS** across all 6 routes. Submitting without required Yajman details prevented booking submission and displayed field-level validation errors.

---

## 3. Payment Verification Status

- **Cashfree Configuration (`backend/src/services/cashfree.service.js` & `backend/.env`):**
  - `CASHFREE_APP_ID` and `CASHFREE_SECRET_KEY` are configured in `backend/.env`.
  - `CASHFREE_ENVIRONMENT` is not set to `"PRODUCTION"`, so `cashfree.service.js` runs in **Cashfree Sandbox** mode.
- **Webhook & Status Endpoints:**
  - Verified via backend integration suite `testPhase1UnifiedBookings.cjs` (`32/32 PASS`, including Cashfree webhook HMAC signature verification and `/api/payments/booking-status/:ref`).
- **Live Browser Checkout Execution:**
  - **NOT TESTED** in browser (per safety rules, no live/sandbox customer booking or Cashfree checkout payment was submitted in the browser).

---

## 4. Known Blockers & Root Cause Analysis

1. **Special Puja 16 Shodasha Samskars (`/yagya-puja/special-puja/samskar/:slug/book`):**
   - **Root Cause:** `backend/src/scripts/seedPujaCatalogue.js` only seeds 7 standard Puja services (`rudrabhishek-puja`, `maha-mrityunjaya-puja`, `navagraha-shanti-puja`, `maha-lakshmi-sri-suktam-puja`, `ganesh-vighnaharta-puja`, `kashi-ganga-pujan`, `shiva-parvati-vivah-puja`). The 16 Shodasha Samskars were created strictly as static frontend data (`frontend-user1/src/features/yagyaPuja/data/specialPujaData.js`) without corresponding rows in PostgreSQL `puja_services`.
   - **Impact:** UI rendering and baseline estimate fallback work cleanly, but backend authoritative pricing (`POST /api/ritual-bookings/calculate-price`) and booking creation (`POST /api/ritual-bookings`) return `404 Puja service not found` until the 16 Samskars are seeded in `puja_services`.
2. **Upcoming Community Puja (`/puja/:slug` -> `SankalpForm`):**
   - **Root Cause:** Local PostgreSQL currently has `0` active rows in `upcoming_pujas` (`GET /api/upcoming-pujas` returned `[]`).
   - **Status:** **NOT TESTED** in live browser against DB records.
