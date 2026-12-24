# 07 — Yagya & Puja Module: Authentication, Booking, Search & Session State Audit

**Audit Scope:** `frontend-user1/src/features/yagyaPuja/`, `frontend-user1/src/features/puja/`, `frontend-user1/src/features/auth/`, `frontend-user1/src/routes/`, `frontend-user1/src/services/`, and corresponding `backend/src/` routes, controllers, services, and auth middleware.  
**Mode:** Strictly Read-Only Static Code Audit (no source files edited; no live browser, API, or database execution performed).  
**Status Note:** Any runtime or live UI behavior that cannot be observed from static files alone is explicitly marked **Not verified**.

---

## A. Executive Summary

Static inspection of the frontend and backend codebases confirms all four user-reported defects in the `/yagya-puja` module and uncovers a cluster of related authorization, routing, and state-recovery gaps:

1. **Unauthenticated Booking & Checkout (Critical — Frontend + Backend):**
   - Although [ProtectedRoute.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/routes/ProtectedRoute.jsx#L1-L16) exists, it is **not used anywhere** in [AppRoutes.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/routes/AppRoutes.jsx#L86-L236).
   - Every `/yagya-puja/*/*/book` route (Regular Puja, Yagya, Japa, Path, Homa, Special Puja, and Upcoming Puja) mounts directly for anonymous visitors.
   - On the backend, [ritualBooking.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/ritualBooking.routes.js#L15-L17), [payment.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/payment.routes.js#L15-L24), and [upcomingPuja.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/upcomingPuja.routes.js#L16-L17) all attach **`optionalAuthenticate`** instead of `authenticate`. Anonymous callers can create `RitualBooking` and `PujaBooking` records (`userId: null`), initiate Cashfree orders, verify payments, and read booking status/customer PII.
2. **Broken Yagya & Puja Navbar Search (High — Frontend):**
   - Both the desktop search form ([YagyaPujaNavBar.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L506)) and mobile search form ([YagyaPujaNavBar.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L857)) invoke `handleSearchSubmit` ([YagyaPujaNavBar.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L312-L324)), which navigates to `/shop?q=...` (or `/shop`).
   - `/shop` is **not registered** in `AppRoutes.jsx`, so every navbar search lands on `<NotFound />`. Meanwhile, all five backend ritual controllers and the upcoming puja controller already implement `?search=` (`Op.iLike`), unused by the navbar.
3. **Login Leaves the Yagya & Puja Context (Medium — Frontend UX & Routing):**
   - Clicking **Login** in `YagyaPujaNavBar.jsx` does pass `state={{ from: currentReturnPath }}` ([lines 119, 621–624, 1055–1058](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L621-L624)), and [authRedirect.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/auth/authRedirect.js#L5-L29) + `LoginForm.jsx` / `SignupForm.jsx` do return authenticated users to `from`.
   - However, `/login` and `/signup` are nested inside `<MainLayout />` -> `<AuthLayout />` ([AppRoutes.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/routes/AppRoutes.jsx#L157-L230)), visually replacing `<YagyaPujaNavBar />` with the main website header and navigation. Furthermore, `LoginForm.jsx:112` links to `/forgot-password`, which drops `location.state.from` and is **not registered** in `AppRoutes.jsx` (404).
4. **Booking Configuration & Draft Form Loss Across Auth/Reload (Medium — Frontend State):**
   - Form fields (Yajman, Sankalp, Family Members, Venue, Add-ons, and Configuration) live only in React component state inside [RitualBookingContext.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/context/RitualBookingContext.jsx#L569-L590) and [SankalpForm.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/puja/components/SankalpForm.jsx#L51-L56).
   - Router `state` (`service`, `selectedVariant`, `selectedFormat`, `configuration`, `specialPujaContext`) is lost on `/login` redirects if only `currentReturnPath` (`pathname + search + hash`) is preserved, or on browser refresh. Only URL query params (`?count=`, `?format=`, `?packageId=`) and the post-submit booking reference (`localStorage["veda_active_ritual_booking"]`) persist.
5. **Incidental Findings:**
   - [bookingResolver.service.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/services/bookingResolver.service.js#L209-L211) builds Cashfree `returnUrl` as `/yagya-puja/puja/${serviceSlug}/booking-status?order_id={order_id}`, but **no `/yagya-puja/puja/:slug/booking-status` route exists** in `AppRoutes.jsx` (unlike Yagya, Japa, Path, and Homa).
   - [auth.middleware.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/middleware/auth.middleware.js#L22) uses a hardcoded fallback JWT secret string when `JWT_SECRET` is unset, and `optionalAuthenticate` accepts decoded JWT role/id claims even if no DB `User` record is loaded ([line 89-91](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/middleware/auth.middleware.js#L89-L91)).

---

## B. Issue 1: Unauthenticated Booking & Purchase Analysis

### 1. Frontend Route & Component Audit
- **`ProtectedRoute` exists but is unused:** [ProtectedRoute.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/routes/ProtectedRoute.jsx#L4-L14) reads `state.auth.isAuthenticated` from Redux and redirects to `/login` with `state={{ from: location }}`, but `AppRoutes.jsx` never imports or wraps any route with it.
- **No booking-page auth checks:** A repository search across `frontend-user1/src/features/yagyaPuja` and `frontend-user1/src/features/puja` confirms that **zero booking pages or single-page booking components read `isAuthenticated`**. Only `YagyaPujaNavBar.jsx` checks `isAuthenticated` (to render Login vs Profile/Logout), and `RitualBookingContext.jsx:553` reads `user` strictly to prefill `yajmanDetails` (`name`, `mobile`, `email`).
- **Detail-page CTAs do not gate navigation:** Clicking Book Now on Puja, Yagya, Japa, Path, Homa, Special Puja, or Upcoming Puja navigates straight to `/book` regardless of authentication state.

### 2. Ritual-by-Ritual Booking & Payment Matrix

| Ritual Type | Detail Page CTA | Booking Route (`AppRoutes.jsx`) | Booking Component | Backend Booking Endpoint & Auth Middleware | Backend Payment / Status Endpoints & Auth Middleware | Guest Allowed Today? |
|---|---|---|---|---|---|---|
| **Regular Puja** | [PujaServiceDetails.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/pages/PujaServiceDetails.jsx#L613-L617) | `/yagya-puja/puja/:slug/book` | `RitualBookingWizard` (`serviceType="PUJA"`) -> `PujaSinglePageBooking` | `POST /api/ritual-bookings` (`optionalAuthenticate`) | `POST /api/payments/create-order`, `POST /api/payments/verify`, `GET /api/payments/booking-status/:ref` (`optionalAuthenticate`) | **Yes** (`userId: null`) |
| **Yagya** | [YagyaServiceDetails.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/pages/YagyaServiceDetails.jsx#L1001-L1002) | `/yagya-puja/yagya/:slug/book` | `RitualBookingWizard` (`serviceType="YAGYA"`) -> `YagyaSinglePageBooking` | `POST /api/ritual-bookings` (`optionalAuthenticate`) | Same Cashfree `payment.routes.js` (`optionalAuthenticate`) + `/booking-status` | **Yes** (`userId: null`) |
| **Japa** | [JapaServiceDetails.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/pages/JapaServiceDetails.jsx#L681-L688) | `/yagya-puja/japa/:slug/book` | `RitualBookingWizard` (`serviceType="JAPA"`) -> `JapaSinglePageBooking` | `POST /api/ritual-bookings` (`optionalAuthenticate`) | Same Cashfree `payment.routes.js` (`optionalAuthenticate`) + `/booking-status` | **Yes** (`userId: null`) |
| **Path** | [PathServiceDetails.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/pages/PathServiceDetails.jsx#L400-L416) | `/yagya-puja/path/:slug/book` | `RitualBookingWizard` (`serviceType="PATH"`) -> `PathSinglePageBooking` | `POST /api/ritual-bookings` (`optionalAuthenticate`) | Same Cashfree `payment.routes.js` (`optionalAuthenticate`) + `/booking-status` | **Yes** (`userId: null`) |
| **Homa / Havan** | [HomaServiceDetails.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/pages/HomaServiceDetails.jsx#L241-L252) | `/yagya-puja/homa/:slug/book` | `RitualBookingWizard` (`serviceType="HOMA"`) -> `HomaSinglePageBooking` | `POST /api/ritual-bookings` (`optionalAuthenticate`) | Same Cashfree `payment.routes.js` (`optionalAuthenticate`) + `/booking-status` | **Yes** (`userId: null`) |
| **Special Puja (Samskar)** | [SpecialPujaServiceDetail.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/pages/SpecialPujaServiceDetail.jsx#L191-L198) | `/yagya-puja/special-puja/samskar/:slug/book` | `RitualBookingWizard` (`serviceType="PUJA"`) -> `PujaSinglePageBooking` | `POST /api/ritual-bookings` (`optionalAuthenticate`) | Same Cashfree `payment.routes.js` (`optionalAuthenticate`) | **Yes** (`userId: null`) |
| **Upcoming Puja** | [PujaDetails.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/puja/pages/PujaDetails.jsx#L110-L111) | `/yagya-puja/puja/upcoming/:slug/book` | [PujaBookingPage.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/puja/pages/PujaBookingPage.jsx#L7-L143) + [SankalpForm.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/puja/components/SankalpForm.jsx#L120-L159) | `POST /api/upcoming-pujas/book` and `POST /api/upcoming-pujas/:slug/book` (`optionalAuthenticate`) | Records `bookingStatus: "Confirmed"`, `paymentStatus: "Pending"` directly (no Cashfree order flow) | **Yes** (`userId: null`) |

### 3. Backend Route Enforcement Audit
- [ritualBooking.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/ritualBooking.routes.js#L15-L17):
  - `POST /calculate-price` -> `optionalAuthenticate` (price preview only — safe to keep public or optionally authenticated so users can explore pricing before logging in).
  - `POST /` (`createRitualBooking`) -> `optionalAuthenticate`; sets `userId: req.user ? req.user.id : null` ([ritualBooking.controller.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/controllers/ritualBooking.controller.js#L1836)).
  - `GET /:bookingReference` (`getRitualBookingByReference`) -> `optionalAuthenticate`; returns full booking record whenever `booking.userId` is `null` ([ritualBooking.controller.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/controllers/ritualBooking.controller.js#L1949-L1968)).
- [payment.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/payment.routes.js#L15-L24):
  - `GET /booking-status/:bookingReference`, `POST /create-order`, and `POST /verify` all use `optionalAuthenticate`.
  - `POST /webhook` is server-to-server from Cashfree and verifies HMAC-SHA256 signature (`verifyCashfreeWebhookSignature`, [payment.controller.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/controllers/payment.controller.js#L747-L751)), which must remain unauthenticated by user JWT.
- [upcomingPuja.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/upcomingPuja.routes.js#L16-L17): `POST /book` and `POST /:slug/book` both use `optionalAuthenticate` and store `userId: req.user ? req.user.id : null` ([upcomingPuja.controller.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/controllers/upcomingPuja.controller.js#L307)).
- **Comparison with Wishlist & Admin Routes:** [wishlist.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/wishlist.routes.js#L11) enforces `router.use(authenticate)`, and [ritualBookingAdmin.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/ritualBookingAdmin.routes.js#L12) + [upcomingPujaAdmin.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/upcomingPujaAdmin.routes.js#L14) enforce `router.use(authenticate, authorizeAdmin)`. Only the booking and payment endpoints omit strict `authenticate`.

---

## C. Issue 2: Yagya & Puja Navbar Search Analysis

### 1. Exact Frontend Execution Trace
1. **Desktop input & form:** [YagyaPujaNavBar.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L506) renders `<form onSubmit={handleSearchSubmit} ...>` with `searchQuery` state (`"Search Puja, Yagya, Homa, Japa..."`).
2. **Mobile drawer input & form:** [YagyaPujaNavBar.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L857) also renders `<form onSubmit={handleSearchSubmit} ...>`.
3. **Submit handler ([lines 312–324](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L312-L324)):**
   ```js
   const handleSearchSubmit = (e) => {
     e.preventDefault();
     const query = searchQuery.trim();
     if (query) {
       navigate(`/shop?q=${encodeURIComponent(query)}`);
     } else {
       navigate("/shop");
     }
   };
   ```
4. **Routing failure:** [AppRoutes.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/routes/AppRoutes.jsx#L86-L236) has **no `/shop` route**. Both `/shop` and `/shop?q=...` fall through to `<Route path="*" element={<NotFound />} />` ([AppRoutes.jsx:233](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/routes/AppRoutes.jsx#L233)).
5. **No live suggestions or ritual API wiring:** Pressing keys or submitting never calls any ritual service endpoint (`puja`, `yagya`, `japa`, `path`, `homa`, or `upcoming-pujas`).

### 2. Existing Backend Search Readiness
All ritual catalogue APIs **already support server-side `?search=` filtering** (case-insensitive `Op.iLike`), even though the navbar does not use them:
- `GET /api/puja-services?search=...` (`pujaService.controller.js:93-100`)
- `GET /api/yagya-services?search=...` (`yagyaService.controller.js:93-100`)
- `GET /api/japa-services?search=...` (`japaService.controller.js:96-103`)
- `GET /api/path-services?search=...` (`pathService.controller.js:128-140`)
- `GET /api/homa-services?search=...` (`homaService.controller.js:118-126`)
- `GET /api/upcoming-pujas?search=...` (`upcomingPuja.controller.js`)

*(Special Puja / Shodasha Samskar entries live statically on the frontend in `SHODASHA_SAMSKARS` and would need client-side matching if included in unified search results.)*

### 3. Search Flow Comparison (Current vs Recommended)

```mermaid
flowchart LR
  subgraph Current["Current Broken Flow"]
    A["Desktop/Mobile Search Form<br/>(YagyaPujaNavBar.jsx:506, 857)"] --> B["handleSearchSubmit()<br/>lines 312-324"]
    B --> C["navigate('/shop?q=...')"]
    C --> D["No '/shop' route in AppRoutes.jsx"]
    D --> E["404 NotFound Page"]
  end

  subgraph Recommended["Recommended Multi-Ritual Search Flow"]
    F["Debounced Input / Submit<br/>(YagyaPujaNavBar)"] --> G{"Quick Dropdown OR<br/>Search Results Route"}
    G -->|"Instant Dropdown"| H["Parallel GET ?search=<br/>Puja, Yagya, Japa, Path, Homa, Upcoming<br/>+ Local Shodasha Samskar filter"]
    G -->|"Enter / View All"| I["/yagya-puja/search?q=...<br/>Grouped by Ritual Type"]
    H --> J["Direct Click -> Canonical<br/>/yagya-puja/<type>/<slug>"]
    I --> J
  end
```

---

## D. Issue 3: Login Context Loss & Redirect Behavior

### 1. What Works Today vs What Breaks
- **Return-URL capture in `YagyaPujaNavBar.jsx`:** Both desktop ([lines 621–624](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L621-L624)) and mobile ([lines 1055–1058](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L1055-L1058)) Login links compute `currentReturnPath = ${location.pathname}${location.search}${location.hash}` ([line 119](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx#L119)) and pass `state={{ from: currentReturnPath }}`.
- **Redirect resolution ([authRedirect.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/auth/authRedirect.js#L5-L29)):** `resolveAuthRedirect(location)` reads `location.state.from` (string or Location object) first, then `?redirect=`, validates that the path starts with `"/"`, does not start with `"//"`, and does not point to `/login` or `/signup`. When `LoginForm` or `SignupForm` succeeds, it navigates to that target (`replace: true`), and `AuthHeader.jsx` preserves `location.state` when toggling between `/login` and `/signup`.
- **Why users feel kicked out to the main website:**
  1. **Layout switch on `/login` and `/signup`:** In [AppRoutes.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/routes/AppRoutes.jsx#L157-L230), `<Route path="/login">` and `<Route path="/signup">` are children of `<MainLayout />` -> `<AuthLayout />`, **never** `<YagyaPujaLayout />`. As a result, clicking Login inside `/yagya-puja` immediately swaps `<YagyaPujaNavBar />` and the Yagya & Puja footer for the main website's shell.
  2. **Broken & state-dropping `/forgot-password` link:** `LoginForm.jsx:112` renders `<Link to="/forgot-password">` without preserving `state`, and `/forgot-password` is not registered in `AppRoutes.jsx` (renders `NotFound` inside `MainLayout`).
  3. **Direct `/login` visits or post-signup manual navigation fallback:** If a user opens `/login` directly (no `state.from` and no `?redirect=`), `authRedirect.js:28` defaults to `"/"` (main website homepage), losing `/yagya-puja` module context entirely.
  4. **Missing `?redirect=` mirror from navbar:** Passing only `state={{ from: currentReturnPath }}` (without `?redirect=...`) means a page reload on `/login` in browsers or external redirects that strip history `state` falls back to `"/"`. (In-memory `history.state` behavior across specific browser refreshes is **Not verified** at runtime, though `?redirect=` query fallback explicitly prevents state loss.)

### 2. Login Context Flow Comparison

```mermaid
flowchart TD
  A["User on /yagya-puja/...<br/>Clicks Login or hits Book Guard"] --> B["Navigates to /login<br/>state.from = pathname + search + hash"]
  B --> C{"Current Architecture"}
  C --> D["Mounts MainLayout -> AuthLayout<br/>(Main site Navbar replaces YagyaPujaNavBar)"]
  D --> E{"User action"}
  E -->|"Completes Login/Signup"| F["resolveAuthRedirect returns state.from<br/>(but router state objects like service/config were dropped)"]
  E -->|"Clicks Forgot Password"| G["/forgot-password -> 404 NotFound (drops state)"]
  E -->|"Refreshes /login without ?redirect="| H["No state -> defaults to '/' (Main Home)"]

  B --> I{"Recommended Architecture"}
  I --> J["Pass both state.from AND ?redirect=<encoded><br/>(or render /yagya-puja/login under YagyaPujaLayout)"]
  J --> K["Preserves YagyaPuja visual shell + back link"]
  K --> L["Restores exact /yagya-puja/... URL + draft booking state"]
```

---

## E. Issue 4: Session & Booking State Preservation Analysis

### 1. Persistence Inventory Across the Booking Lifecycle

| State Piece | Storage Mechanism | Survives `/login` Redirect? | Survives Full Page Reload? | Survives Auth Expiry (`401`)? |
|---|---|---|---|---|
| **Auth Token & Profile** (`accessToken`, `user`) | `localStorage` (`accessToken`, `user`) + Redux `state.auth` | Re-populated on login | Yes (unless expired) | Cleared in `api.js` + `App.jsx` (`forceLogout()`); user stays on current route unless guarded |
| **Route Path & Search Params** (`?count=`, `?format=`, `?packageId=`) | URL (`currentReturnPath`) | **Yes** if `state.from` / `?redirect=` survives | **Yes** | **Yes** |
| **Service Object** (`location.state.service`) | React Router `location.state` | **Lost** (`YagyaPujaNavBar` stores string `currentReturnPath`; `ProtectedRoute` stores `location` object, still cleared on reload or manual `/login`) | **Lost** | **Lost** if navigated away |
| **Fetched Service Recovery** | `RitualBookingWizard` `useEffect` ([lines 894–961](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/yagyaPuja/pages/RitualBookingWizard.jsx#L894-L961)) & `PujaBookingPage` | **Re-fetched by `slug`** for Puja/Yagya/Japa/Path/Homa/Upcoming, and matched in `SHODASHA_SAMSKARS` for Samskar | **Re-fetched by `slug`** | N/A |
| **Homa Pre-selected Config** (`HomaServiceDetails.jsx:245-249`) | `location.state.configuration` | **Lost** (and `RitualBookingWizard` does not even hydrate `location.state.configuration`) | **Lost** | Lost |
| **Special Puja Custom Context** (`PujaSinglePageBooking.jsx:141`) | `location.state.specialPujaContext` | **Lost** (route pathname keeps `isSpecialPuja=true`, but custom `targetLocation` / `category` override disappears) | **Lost** | Lost |
| **Path Format / Japa Count** (`?format=`, `?count=`) | URL query string (`PathSinglePageBooking.jsx:266`, `RitualBookingWizard.jsx:1081`) | **Preserved** in `currentReturnPath` | **Preserved** | **Preserved** |
| **Upcoming Package Selection** (`?packageId=`) | URL query string (`PujaBookingPage.jsx:11`) | **Preserved** in `currentReturnPath` | **Preserved** | **Preserved** |
| **Wizard Draft Inputs** (configuration, date/time, Yajman, Sankalp, family members, location, add-ons, currentStep, `SankalpForm` members/city) | React component state only (`RitualBookingContext.jsx:569-590`, `SankalpForm.jsx:51-56`) | **Completely Lost** | **Completely Lost** | Preserved only while mounted; lost if redirected to `/login` |
| **Pending Booking Reference** (`VEDA-*`) | `localStorage["veda_active_ritual_booking"]` (`RitualBookingContext.jsx:125, 629-688, 1885`) | **Yes** (only after `POST /api/ritual-bookings` succeeds) | **Yes** — triggers `GET /api/payments/booking-status/:ref` and jumps to Step 7 (`setCurrentStep(6)`) | **Risk:** if booking was owned by user (`userId != null`) and token expires (`401`), `booking-status` returns `403`, which **does not clear** `veda_active_ritual_booking` (`RitualBookingContext.jsx:679` only removes on `404`), leaving recovery in limbo until re-login as the same user |

### 2. Auth Expiry (`401`) Handling
- [api.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/services/api.js) clears `localStorage.accessToken` / `user` and dispatches `window.dispatchEvent(new CustomEvent("veda:auth-expired"))` on HTTP `401`.
- [App.jsx](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/App.jsx#L21-L30) listens for `veda:auth-expired`, dispatches `forceLogout()` + `clearWishlist()`, and shows `"Your session has expired. Please login again."`.
- Because booking routes have no `ProtectedRoute` wrapper, an expired session during booking does **not** trigger a redirect to login; if the user submits afterwards, the backend silently creates a `userId: null` guest booking instead of requiring re-authentication!

---

## F. Complete Current vs Recommended Booking & Auth Flow

```mermaid
sequenceDiagram
  autonumber
  actor U as User (Guest)
  participant Nav as YagyaPujaNavBar
  participant UI as Booking Wizard / SankalpForm
  participant Auth as /login (AuthLayout)
  participant API as Backend API

  Note over U,API: CURRENT FLOW (Unguarded)
  U->>UI: Visits /yagya-puja/<type>/<slug>/book (no auth guard)
  U->>UI: Enters Yajman, Sankalp, Family, Address
  U->>API: POST /api/ritual-bookings (optionalAuthenticate, no JWT)
  API-->>UI: 201 Created (userId = null, ref = VEDA-...)
  U->>API: POST /api/payments/create-order (optionalAuthenticate)
  API-->>UI: Cashfree paymentSessionId (no owner binding)

  Note over U,API: RECOMMENDED FLOW (Auth-Gated + Context & Draft Preserved)
  U->>UI: Clicks Book Now on Detail Page OR opens /book directly
  UI->>UI: Persist draft selection to sessionStorage
  UI-->>Auth: Navigate to /yagya-puja/login?redirect=<encoded_book_url> (or ProtectedRoute)
  Auth->>API: POST /api/auth/login -> JWT
  Auth-->>UI: Redirect back to /yagya-puja/<type>/<slug>/book
  UI->>UI: Rehydrate draft from sessionStorage + prefill Redux user
  U->>API: POST /api/ritual-bookings (authenticate -> userId = req.user.id)
  API-->>UI: 201 Created (bound to authenticated userId)
  U->>API: POST /api/payments/create-order (authenticate + strict owner/admin check)
```

---

## G. Security Findings & Risks

| Severity | Finding | Evidence | Impact |
|---|---|---|---|
| **Critical** | **Guest booking creation & immediate Confirmed Upcoming Puja records without auth** | `ritualBooking.routes.js:16` and `upcomingPuja.routes.js:16-17` use `optionalAuthenticate`; `upcomingPuja.controller.js:318` sets `bookingStatus: "Confirmed"` unconditionally | Unauthenticated spam/capacity exhaustion (`bookedCount` increment), unlinked (`userId: null`) orders, broken user order history |
| **Critical** | **Unauthenticated Cashfree payment initiation, verification, and status polling** | `payment.routes.js:15-24` uses `optionalAuthenticate` | Anyone without an account can initiate/verify Cashfree orders for guest bookings; if combined with predictable or leaked references, enables unauthorized payment actions |
| **High** | **Guest PII exposure when `booking.userId === null`** | `ritualBooking.controller.js:1949-1968` skips authorization when `!booking.userId`; `bookingResolver.service.js:105-109, 214-218` has `if (!this.userId) return true; // guest booking` | Any unauthenticated caller possessing a `VEDA-*` reference for a guest booking can retrieve `yajmanDetails`, `sankalpDetails`, `familyMembers`, `locationDetails` via `GET /api/ritual-bookings/:ref`, and phone/email/name via `GET /api/payments/booking-status/:ref` |
| **High** | **`optionalAuthenticate` trusts JWT claims even when DB user lookup fails or record is missing** | [auth.middleware.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/middleware/auth.middleware.js#L87-L91): `else if (decoded && decoded.role) { req.user = { id: decoded.id, ... }; }` | If a user account is deleted or deactivated while a JWT remains valid (or DB lookup transiently fails), `optionalAuthenticate` still populates `req.user` as `isActive: true` |
| **High** | **Hardcoded fallback JWT secret in auth middleware** | [auth.middleware.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/middleware/auth.middleware.js#L22) and [line 78](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/middleware/auth.middleware.js#L78): `process.env.JWT_SECRET \|\| "your_super_secret_jwt_key_here_min_32_chars"` | If `JWT_SECRET` is ever missing in an environment, tokens can be forged using the hardcoded public default |
| **Medium** | **Frontend-only guards are insufficient without backend `authenticate`** | `ProtectedRoute.jsx` only runs in React | Anyone calling `/api/ritual-bookings`, `/api/payments/*`, or `/api/upcoming-pujas/book` via cURL/Postman/API client bypasses frontend guards unless backend middleware enforces `authenticate` |
| **Low / Verified Good** | **Open-redirect protection in `resolveAuthRedirect`** | [authRedirect.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/frontend-user1/src/features/auth/authRedirect.js#L5-L29) rejects non-`/` prefixes, `//`, `/login`, `/signup` | External open redirects via `?redirect=` are properly blocked (keep same validation if adding `state` or query helpers; also consider rejecting `/\`, control characters, or explicit allowlist) |

---

## H. Prioritized Fix Architecture & Roadmap

### P0 — Mandatory Authentication Enforcement (Backend + Frontend)
1. **Backend booking & payment routes:**
   - Replace `optionalAuthenticate` with `authenticate` on:
     - `POST /api/ritual-bookings` and `GET /api/ritual-bookings/:bookingReference` ([ritualBooking.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/ritualBooking.routes.js#L16-L17))
     - `POST /api/upcoming-pujas/book` and `POST /api/upcoming-pujas/:slug/book` ([upcomingPuja.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/upcomingPuja.routes.js#L16-L17))
     - `GET /api/payments/booking-status/:bookingReference`, `POST /api/payments/create-order`, and `POST /api/payments/verify` ([payment.routes.js](file:///c:/Users/shiva/OneDrive/Desktop/freelance-structure-veda/structureveda_project/backend/src/routes/payment.routes.js#L15-L24)) — **keep `POST /api/payments/webhook` unauthenticated by JWT** (Cashfree HMAC signature only).
   - Keep `POST /api/ritual-bookings/calculate-price` on `optionalAuthenticate` so browsing users can still preview pricing on detail/catalogue pages without friction (or switch to `authenticate` only if `/book` itself is gated).
   - **Check existing shared callers first:** Notice `payment.routes.js` is shared with **Astrologer Consultation** (`AstrologerBooking` / `Consultation` — see `bookingResolver.service.js:67-130`) and **Annual Astrology Report** (`mountAstroReportRoutes` — check whether it uses `payment.routes.js`). Verify consultation booking behavior before locking `payment.routes.js` globally, OR require `authenticate` for `BOOKING_TYPES.RITUAL` inside `payment.controller.js` / `bookingResolver.canAccess` while auditing consultations in the same change.
   - Remove the `!this.userId` guest bypass in `ritualBooking.controller.js:1949-1968` and `bookingResolver.service.js:214-218` for all newly enforced authenticated ritual bookings (or require `user && (user.id === this.userId || user.role === "admin")`).
2. **Frontend route & submit protection:**
   - Wrap all 7 `/book` and 4 `/booking-status` routes under `<YagyaPujaLayout />` with `<ProtectedRoute />` (using module-aware redirect `/yagya-puja/login?redirect=...` or `/login?redirect=...`).
   - Optionally guard detail-page "Book Now" CTAs only if desired UX is pre-login prompt before entering `/book`; keeping `ProtectedRoute` on the `/book` routes already handles both CTA clicks and pasted URLs consistently.
   - Add defensive `isAuthenticated` checks inside `RitualBookingContext.initiateBookingAndPayment` and `SankalpForm.handleSubmitBooking` to handle mid-session `401` expiry gracefully (save draft, notify user, redirect to login with return URL).

### P1 — Fix Yagya & Puja Navbar Search
1. Create a dedicated search results page (e.g. `YagyaPujaSearchResults.jsx`) registered inside `<YagyaPujaLayout />` at `/yagya-puja/search` (reading `?q=...` and optional `?type=`).
2. Update `handleSearchSubmit` in `YagyaPujaNavBar.jsx` (replacing `/shop?q=...` and `/shop`) to navigate to `/yagya-puja/search?q=${encodeURIComponent(query)}`.
3. Fetch matching items in parallel via the existing backend `?search=` endpoints (`pujaCatalogueService`, `yagyaCatalogueService`, `japaCatalogueService`, `pathCatalogueService`, `homaCatalogueService`, `upcomingPujaService`, plus client-side match on `SHODASHA_SAMSKARS`).
4. Add a debounced autocomplete dropdown under the desktop/mobile search input showing categorized results linking directly to `/yagya-puja/<type>/<slug>`, with a "View all results" link to `/yagya-puja/search?q=...`.

### P2 — Preserve Yagya & Puja Context During Login + Draft State Recovery
1. **Context-preserving auth route:** Register `/yagya-puja/login` and `/yagya-puja/signup` inside `<YagyaPujaLayout />` (reusing `LoginForm` and `SignupForm` inside a Yagya-styled card wrapper, passing `?redirect=` in addition to `state={{ from }}`), **or** render a Yagya-themed header/back banner inside `AuthLayout` when `from` starts with `/yagya-puja`. Also verify `YagyaPujaNavBar` attaches both `state={{ from: currentReturnPath }}` and `?redirect=${encodeURIComponent(currentReturnPath)}`, and change fallback default for Yagya-originated logins from `"/"` to `"/yagya-puja"`.
2. **Draft state persistence across login redirects:**
   - Persist wizard draft state (`slug`, `serviceType`, `configuration`, `yajmanDetails`, `sankalpDetails`, `familyMembers`, `locationDetails`, `addons`, `currentStep`, and `specialPujaContext`) keyed by `ritualType:slug` in `sessionStorage` whenever values change on the booking page (clearing on successful confirmation).
   - Do the same for `SankalpForm` (`members`, `commonData`) keyed by `upcomingPuja:${slug}:${packageId}`, and pass Homa's pre-selected `configuration` via URL query params or `sessionStorage` instead of `location.state`-only.
   - Restore saved draft on mount after login returns to `/book`, while still letting `user` prefill empty Yajman fields without overwriting saved edits.

### P3 — Route Completeness & Security Hardening
1. Register the missing `/yagya-puja/puja/:slug/booking-status` route in `AppRoutes.jsx` (matching Yagya/Japa/Path/Homa and `bookingResolver.service.js:209-211`).
2. Fix or remove the dead `/forgot-password` link in `LoginForm.jsx:112` (implement route or hide until ready; preserve `redirect` query/state if implemented).
3. Remove hardcoded fallback JWT secrets from `auth.middleware.js:22,78` (fail closed at startup/verify if `JWT_SECRET` is missing) and stop `optionalAuthenticate` from constructing a synthetic `isActive: true` user when DB lookup fails or the user does not exist.

---

## I. Regression & Side-Effect Matrix + Verification Checklist

| Area | Potential Side Effect When Fixing | Mitigation |
|---|---|---|
| **Astrologer Consultation Bookings** | Switching `payment.routes.js` (`create-order`, `verify`, `booking-status`) from `optionalAuthenticate` to `authenticate` will reject unauthenticated consultation payments too | Check whether `/astrologers/:slug/book-consultation` requires login; either protect consultation routes too, or enforce `authenticate` specifically for `BOOKING_TYPES.RITUAL` during transition |
| **Main Website Auth (`/login`, `/signup`)** | Modifying `LoginForm` / `SignupForm` or `authRedirect.js` for `/yagya-puja` | Keep `/login` & `/signup` backward compatible under `MainLayout`; pass `defaultRedirect="/yagya-puja"` only from Yagya-scoped auth routes or `?module=yagya-puja` |
| **Admin Panel Booking Views** | Admin reads via `/api/admin/ritual-bookings` & `/api/admin/upcoming-pujas` | Keep `authorizeAdmin` routes unchanged; ensure `admin-veda-structure` continues reading bookings whether legacy `userId` is `null` or populated |
| **Legacy Redirects (`/puja/:slug/book`)** | `LegacyUpcomingPujaBookingRedirect` redirects to `/yagya-puja/puja/upcoming/:slug/book` | Ensure `ProtectedRoute` preserves `search` (`?packageId=...`) across legacy redirects -> `/login` -> target |
| **In-flight Guest `veda_active_ritual_booking`** | Existing `localStorage` booking refs created with `userId: null` prior to enforcement | Clear `veda_active_ritual_booking` on `401`/`403` mismatches or logout so users are not stuck on Step 7 |

### Post-Implementation Verification Checklist *(Current State: Not Executed / Not Verified)*
- [ ] **Not verified (runtime):** Unauthenticated visit to `/yagya-puja/{puja,yagya,japa,path,homa}/:slug/book`, `/yagya-puja/special-puja/samskar/:slug/book`, and `/yagya-puja/puja/upcoming/:slug/book` redirects to login with `?redirect=` preserved.
- [ ] **Not verified (runtime):** Unauthenticated `POST /api/ritual-bookings`, `POST /api/upcoming-pujas/book`, `POST /api/payments/create-order`, `POST /api/payments/verify`, and `GET /api/payments/booking-status/:ref` return `401 Unauthorized`.
- [ ] **Not verified (runtime):** Searching in both desktop and mobile `YagyaPujaNavBar` returns matching rituals across Puja, Yagya, Japa, Path, Homa, Upcoming Puja, and Special Puja without hitting `/shop` 404.
- [ ] **Not verified (runtime):** Logging in / signing up from `/yagya-puja` preserves module navigation shell, returns to exact booking URL with query params + restored draft form values, and binds `userId` in the DB.
- [ ] **Not verified (runtime):** Cashfree return URL `/yagya-puja/puja/:slug/booking-status?order_id=...` renders status cleanly instead of 404.
