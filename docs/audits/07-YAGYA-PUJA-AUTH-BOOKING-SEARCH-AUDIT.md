# Veda Structure: Yagya & Puja Module — Authentication, Booking & Search Audit

**Audit Type:** Read-Only Static Functional & Architectural Audit  
**Date:** 2026-12-23  
**Scope:** `frontend-user1/src/features/yagyaPuja/`, shared frontend auth/routing, `backend/` booking, payment, and auth middleware  
**Restrictions Observed:** No source code modified, no live browser testing, no real bookings or payments triggered.

---

## A. Executive Summary

This read-only audit investigated authentication enforcement, booking flows, navbar search, login redirect handling, and session/state preservation across the Yagya & Puja module (`/yagya-puja`).

| ID | Issue | Severity | Status | Primary Root Cause |
| --- | --- | --- | --- | --- |
| **AUD-01** | Unauthenticated users can enter booking wizards and create bookings/payments | **P0 (Critical)** | Confirmed | `ProtectedRoute.jsx` is unused in `AppRoutes.jsx`; backend booking/payment routes use `optionalAuthenticate` instead of `authenticate`. |
| **AUD-02** | Yagya & Puja navbar search is completely broken | **P1 (High)** | Confirmed | `YagyaPujaNavBar.jsx` navigates to `/shop?q=...` (or `/shop`), which does not exist in `AppRoutes.jsx` and hits `<NotFound />`. No search API or results page exists. |
| **AUD-03** | Clicking Login exits `/yagya-puja` layout into main website layout; refresh loses return path | **P1 (High)** | Confirmed | `/login` is nested under `MainLayout > AuthLayout` in `AppRoutes.jsx`. `YagyaPujaNavBar.jsx` passes `state={{ from: currentReturnPath }}`, which is lost on hard refresh if not mirrored in `?redirect=`. |
| **AUD-04** | Booking configuration/Sankalp state is not preserved across auth redirects | **P2 (Medium)** | Confirmed | No pre-login booking draft persistence exists across a route transition to `/login`. |
| **AUD-05** | Hardcoded fallback JWT secret and permissive `optionalAuthenticate` fallback | **P0 (Critical)** | Confirmed | `auth.middleware.js` falls back to a hardcoded string if `JWT_SECRET` is unset, and `optionalAuthenticate` populates `req.user` from decoded token even if DB lookup fails. |

---

## B. Issue-by-Issue Findings

### Issue 1: Booking and Purchase Without Authentication (AUD-01)

- **Observed behavior:** Any unauthenticated user can navigate directly to booking routes for Puja, Yagya, Japa, Path, Homa, Upcoming Puja, and Special Puja, complete the wizard, and submit requests to booking and payment endpoints.
- **Expected behavior:** Users should be able to browse services publicly, but protected booking submission and payment initiation should require authentication on both frontend and backend.
- **Exact root cause:**
  1. `frontend-user1/src/routes/ProtectedRoute.jsx` exists but is **never imported or used** in `frontend-user1/src/routes/AppRoutes.jsx`.
  2. All booking and status routes inside `<YagyaPujaLayout />` (`AppRoutes.jsx:104-152`) are publicly accessible:
     - `/yagya-puja/puja/upcoming/:slug/book` (`PujaBookingPage`)
     - `/yagya-puja/puja/:slug/book` (`RitualBookingWizard serviceType="PUJA"`)
     - `/yagya-puja/yagya/:slug/book` (`RitualBookingWizard serviceType="YAGYA"`)
     - `/yagya-puja/japa/:slug/book` (`RitualBookingWizard serviceType="JAPA"`)
     - `/yagya-puja/path/:slug/book` (`RitualBookingWizard serviceType="PATH"`)
     - `/yagya-puja/homa/:slug/book` (`RitualBookingWizard serviceType="HOMA"`)
     - `/yagya-puja/special-puja/samskar/:slug/book` (`RitualBookingWizard serviceType="PUJA"`)
     - `/yagya-puja/{yagya,japa,path,homa}/:slug/booking-status`
  3. Backend routes intentionally allow guest requests via `optionalAuthenticate`:
     - `backend/src/routes/ritualBooking.routes.js:15-17` (`POST /calculate-price`, `POST /`, `GET /:bookingReference`)
     - `backend/src/routes/payment.routes.js:15,19,24` (`GET /booking-status/:bookingReference`, `POST /create-order`, `POST /verify`)
     - `backend/src/routes/upcomingPuja.routes.js:16-17` (`POST /book`, `POST /:slug/book`)
  4. `backend/src/controllers/ritualBooking.controller.js` explicitly sets `const userId = req.user ? req.user.id : null` across all 5 ritual handlers (lines 683, 951, 1239, 1537, 1836).
  5. `backend/src/controllers/payment.controller.js:33-34` explicitly allows guest payment initiation when `userId` is `null` if the caller possesses the `bookingReference`.
- **User impact:** Unauthenticated users can create guest bookings and initiate payment orders without logging in, bypassing account-bound booking tracking and authorization.

### Issue 2: Yagya & Puja Navbar Search Not Working (AUD-02)

- **Observed behavior:** Submitting a search query in the Yagya & Puja navbar redirects to `/shop?q=...` (or `/shop`), which renders the 404 Not Found page.
- **Expected behavior:** Searching from the Yagya & Puja navbar should query Puja, Yagya, Japa, Path, and Homa services and display matching results with navigation to their respective detail pages.
- **Exact root cause:**
  - `frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx:312-324`:
    ```js
    const handleSearchSubmit = (e) => {
      e.preventDefault();
      const query = searchQuery.trim();
      if (query) {
        navigate(`/shop?q=${encodeURIComponent(query)}`);
      } else {
        navigate("/shop");
      }
      setIsMobileMenuOpen(false);
    };
    ```
  - `/shop` is not defined in `frontend-user1/src/routes/AppRoutes.jsx`, so React Router matches `<Route path="*" element={<NotFound />} />`.
  - No search suggestions dropdown, no `/yagya-puja/search` route, and no search results page component exist.
- **User impact:** Navbar search is completely unusable on both desktop and mobile layouts.

### Issue 3: Login Redirects to Main Website Layout (AUD-03)

- **Observed behavior:** Clicking Login in the Yagya & Puja navbar navigates to `/login`, which renders inside `<MainLayout />` and `<AuthLayout />` (main website chrome) rather than keeping the user inside the Yagya & Puja layout.
- **Expected behavior:** Users should authenticate without losing module context and reliably return to the originating Yagya & Puja page (including after a page refresh).
- **Evidence from source code:**
  - `YagyaPujaNavBar.jsx:621-624` (desktop) and `667-670` (mobile) link to `/login` with `state={{ from: currentReturnPath }}`.
  - `AppRoutes.jsx:157,227-230` places `/login` and `/signup` inside `<MainLayout /> > <AuthLayout />`.
  - `LoginForm.jsx:34,67` calls `resolveAuthRedirect(location)` and navigates to `redirectTarget` on login success.
  - `authRedirect.js:5-29` supports both `location.state.from` and `?redirect=` query param, and validates that the path starts with `/` and not `//`, `/login`, or `/signup`.
- **Gap identified:** Because `YagyaPujaNavBar.jsx` only passes `state={{ from: currentReturnPath }}` and not `?redirect=...`, refreshing `/login` wipes React Router location state and causes `resolveAuthRedirect` to fall back to `"/"`.

### Issue 4: Session & Booking State Preservation (AUD-04)

- **Current persistence:**
  - Auth session: `localStorage` (`accessToken`, `user`) managed by `frontend-user1/src/features/auth/authSlice.js:4-25,113-115` and attached automatically by `frontend-user1/src/services/api.js:11-22`.
  - Redirect target: React Router `location.state.from` only (lost on refresh or direct URL entry).
  - Booking form fields (variant, count, duration, date, muhurta, venue, gotra, sankalp): Not persisted across an auth redirect.
- **Not verified:** Individual ritual wizard internal `sessionStorage`/`localStorage` usage inside `RitualBookingWizard.jsx` was not exhaustively line-audited during this static pass; verify before implementing draft restoration.

### Issue 5: Authentication & Security Review (AUD-05)

| Finding | Type | Evidence |
| --- | --- | --- |
| Hardcoded fallback JWT secret | **Confirmed Security Risk** | `backend/src/middleware/auth.middleware.js:22,78` uses `"your_super_secret_jwt_key_here_min_32_chars"` when `process.env.JWT_SECRET` is missing. |
| `optionalAuthenticate` accepts decoded JWT without active DB user | **Confirmed Security Risk** | `backend/src/middleware/auth.middleware.js:89-91` sets `req.user` from `decoded` if `decoded && decoded.role`, even if the DB user is missing or deactivated. |
| Unauthenticated booking creation & payment initiation | **Confirmed Policy/Auth Gap** | `ritualBooking.routes.js:16`, `payment.routes.js:19,24`, `upcomingPuja.routes.js:16-17` all use `optionalAuthenticate`. |
| Safe redirect validation | **Positive Control** | `frontend-user1/src/features/auth/authRedirect.js:18-26` prevents open redirects (`//`, external URLs, `/login`, `/signup` loops). |

---

## C. Authentication Flow Diagram

### Current Flow
```mermaid
flowchart LR
    A["/yagya-puja/*"] --> B["Click Book Now"]
    B --> C["RitualBookingWizard (No Route Guard)"]
    C --> D["POST /api/ritual-bookings (optionalAuthenticate)"]
    D --> E["POST /api/payments/create-order (optionalAuthenticate)"]
    A --> F["Click Login in Navbar"]
    F --> G["/login (MainLayout > AuthLayout, state.from only)"]
    G -->|"Hard refresh loses state.from"| H["Fallback redirect: /"]
```

### Recommended Flow
```mermaid
flowchart LR
    A["/yagya-puja/*"] --> B["Click Book Now / Open /book"]
    B --> C{"Authenticated?"}
    C -- "No" --> D["Save draft + Redirect to /login?redirect=/yagya-puja/..."]
    D --> E["Login Success (validate internal redirect)"]
    E --> F["Return to Original Booking Page + Restore Draft"]
    C -- "Yes" --> F
    F --> G["POST /api/ritual-bookings (authenticate)"]
    G --> H["POST /api/payments/create-order (authenticate + ownership check)"]
```

---

## D. Booking Flow Analysis

| Ritual Type | Route Pattern | Frontend Guard | Backend Auth Middleware |
| --- | --- | --- | --- |
| Puja | `/yagya-puja/puja/:slug/book` | None | `optionalAuthenticate` |
| Upcoming Puja | `/yagya-puja/puja/upcoming/:slug/book` | None | `optionalAuthenticate` |
| Yagya | `/yagya-puja/yagya/:slug/book` | None | `optionalAuthenticate` |
| Japa | `/yagya-puja/japa/:slug/book` | None | `optionalAuthenticate` |
| Path | `/yagya-puja/path/:slug/book` | None | `optionalAuthenticate` |
| Homa | `/yagya-puja/homa/:slug/book` | None | `optionalAuthenticate` |
| Special Puja (Samskar) | `/yagya-puja/special-puja/samskar/:slug/book` | None | `optionalAuthenticate` |

---

## E. Search Flow Analysis

`Search Input (YagyaPujaNavBar.jsx)` → `onSubmit: handleSearchSubmit` → `navigate('/shop?q=...')` → **Broken: `/shop` route does not exist in `AppRoutes.jsx`** → `<NotFound />`.

- **Broken Stage:** Navigation target & missing search results route/page/API integration.
- **Input acceptance & event binding:** Working (`searchQuery` state, `onChange`, `onSubmit` are present in `YagyaPujaNavBar.jsx`).

---

## F. Redirect and State Preservation Analysis

- **Use existing `authRedirect.js`:** Pass the return path via both `state={{ from: currentReturnPath }}` **and** `?redirect=${encodeURIComponent(currentReturnPath)}` from `YagyaPujaNavBar.jsx` and `ProtectedRoute.jsx`.
- **Do not duplicate auth systems:** Reuse `LoginForm.jsx` and `authSlice.js`. If module-specific chrome is desired on `/login`, render it conditionally or add a thin `/yagya-puja/login` wrapper route inside `<YagyaPujaLayout />` using the same `<LoginForm />`.

---

## G. Prioritized Fix Plan

| Priority | Task | Files Likely to Change | Notes / Regression Risk |
| --- | --- | --- | --- |
| **P0** | Require `process.env.JWT_SECRET` (remove hardcoded fallback) & tighten `optionalAuthenticate` | `backend/src/middleware/auth.middleware.js` | Ensure local `.env` defines `JWT_SECRET` before restart. |
| **P0** | Require `authenticate` on booking creation, payment order creation, verification, and status endpoints (if guest checkout is not required) | `backend/src/routes/ritualBooking.routes.js`, `payment.routes.js`, `upcomingPuja.routes.js` | Breaks any intentional guest booking flow; confirm product requirement first. |
| **P1** | Guard booking & booking-status routes with `ProtectedRoute` | `frontend-user1/src/routes/AppRoutes.jsx`, `ProtectedRoute.jsx` | Pass `?redirect=` so refresh preserves return path. |
| **P1** | Implement `/yagya-puja/search` results page and fix `handleSearchSubmit` | `YagyaPujaNavBar.jsx`, `AppRoutes.jsx`, new `YagyaPujaSearchResults.jsx` | Query existing Puja, Yagya, Japa, Path, Homa catalogue services/APIs. |
| **P2** | Preserve module context on Login click (`?redirect=` + optional `/yagya-puja/login` route) | `YagyaPujaNavBar.jsx`, `AppRoutes.jsx` | Low risk; keep main website `/login` untouched. |
| **P2** | Persist booking draft state in `sessionStorage` keyed by ritual slug across auth redirect | `RitualBookingWizard.jsx` | Clear draft after successful booking creation. |

---

## H. Regression Risk Analysis

- **Main website authentication:** Changing `authRedirect.js` or `LoginForm.jsx` affects all users; keep changes additive and reuse existing safe-redirect validation.
- **Guest booking compatibility:** Switching backend routes from `optionalAuthenticate` to `authenticate` will immediately return `401` to unauthenticated callers; deploy frontend guards alongside backend enforcement.
- **Existing user sessions:** Removing the hardcoded JWT fallback only affects environments missing `JWT_SECRET`.
- **All ritual flows (Puja, Yagya, Japa, Path, Homa, Special Puja):** Because they share `RitualBookingWizard.jsx` and `ritualBooking.routes.js`, fixing route guards and backend auth covers all ritual types consistently.

---

## I. Compliance Confirmation

- **No source files were modified** (only this new audit report was created).
- **No live browser testing was performed.**
- **No real booking or payment was triggered.**
