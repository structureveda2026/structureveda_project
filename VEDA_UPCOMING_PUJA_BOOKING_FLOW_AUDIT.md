# VEDA STRUCTURE: UPCOMING PUJA BOOKING FLOW AUDIT

> **Audit Mode:** Strictly Read-Only Investigation (no code, schema, API, or UI modifications).  
> **Goal:** Audit the current Upcoming Puja booking flow (`frontend-user1` + `backend`) and map out a simplified, Sri Mandir-inspired 4-stage booking flow:  
> **1. Select Puja Package → 2. Review Booking → 3. Enter Devotee Details → 4. Confirm & Pay**

---

## 1. Current End-to-End Booking Flow Diagram

Currently, Upcoming Puja has **no multi-step checkout or Cashfree payment step**. Everything happens inline on `/puja/:slug` (`PujaDetails.jsx`) via smooth-scrolling:

```mermaid
flowchart TD
  A["/yagya-puja/puja/upcoming (PujaListing.jsx)"] -->|"Click Card"| B["/puja/:slug (PujaDetails.jsx)"]
  B --> C["PujaHero.jsx ('Book This Puja' -> #packages)"]
  C --> D["PujaPackages.jsx (Select Tier -> #sankalp-details)"]
  D --> E{"maxDevotees === 1?"}
  E -->|"Yes (Single)"| F["SankalpForm: Inline Primary Devotee Inputs"]
  E -->|"No (Multi)"| G["SankalpForm: Inline Member #1 Form -> Must click 'Save Devotee #1 Details'"]
  G --> H["Optional: '+ Add Family Member' Modal (Members #2..N)"]
  F --> I["Common Fields: City*, Country, Sankalp Purpose"]
  H --> I
  I -->|"Submit"| J["POST /api/upcoming-pujas/book"]
  J -->|"201 Created (bookingStatus: Confirmed, paymentStatus: Pending)"| K["Inline 'Sankalp Confirmed' Screen (No Cashfree Checkout)"]
```

---

## 2. Exact Route & Component Mapping

| Stage | Current Route | Current Component(s) | Current Behavior |
|---|---|---|---|
| **Listing & Discovery** | `/yagya-puja/puja/upcoming` (`AppRoutes.jsx#L87`) | `PujaListing.jsx`, `UpcomingPujaCard.jsx`, `NextUpcomingPujaSpotlight.jsx` | Lists events; cards link to `/puja/:slug` |
| **All Ceremonies** | `/yagya-puja/puja/upcoming/all` (`AppRoutes.jsx#L88`) | `UpcomingPujaAll.jsx` | Full directory linking to `/puja/:slug` |
| **1. Select Puja Package** | `/puja/:slug` (`AppRoutes.jsx#L156`) | `PujaDetails.jsx`, `PujaPackages.jsx` | Renders tiers in 4-col grid; sets `selectedPackageId` and scrolls to `#sankalp-details` |
| **2. Review Booking** | *(None — merged into top of `SankalpForm.jsx`)* | `SankalpForm.jsx#L338-L360` | Shows a compact "Selected Participation Tier" banner (name, devotee limit, price); **no** dedicated review step, no add-ons, no price breakdown |
| **3. Enter Devotee Details** | `/puja/:slug#sankalp-details` | `SankalpForm.jsx#L437-L1072`, `sankalpValidation.js` | Split between Single-Devotee inline form, Multi-Devotee Member #1 inline form + "Save Devotee #1" button, and Add/Edit Modal |
| **4. Confirm & Pay** | *(No Payment / No Status Route)* | `SankalpForm.jsx#L378-L432` | Calls `POST /api/upcoming-pujas/book` and immediately shows `"Sankalp Confirmed"` (`paymentStatus: "Pending"`, Cashfree never invoked) |

---

## 3. Complete Field Inventory (Required vs. Optional)

### A. Genuinely Required Ceremony Information (Backend + Ritual)
| Field | Where Collected | Backend Requirement (`createPujaBooking`) | Purpose |
|---|---|---|---|
| `pujaId` | `PujaDetails` state | **Required** (UUID or slug) | Identifies ceremony |
| `packageId` | `PujaPackages` selection | **Required** (UUID in `puja_packages`) | Determines `amount` & `maxDevotees` |
| `members[0].fullName` | `SankalpForm` (Primary) | **Required** (`notEmpty`) | Primary devotee name for Sankalp |
| `members[0].mobileNumber` | `SankalpForm` (Primary) | **Required** (`notEmpty`) | WhatsApp video updates & booking contact |
| `members[1..N].fullName` | `SankalpForm` Modal | **Required** (if added) | Additional family member names for Sankalp |

### B. Optional Ceremony & UI Fields
| Field | Where Collected | Frontend Status | Backend Status | Notes |
|---|---|---|---|---|
| `gotra` | Inline / Modal | Optional | Optional (stored in `devotees` JSONB) | If blank, `SankalpForm#L414` displays `"Gotra: Kashyap"` in confirmation UI without saving it |
| `city` | `SankalpForm#L807` | **Required in UI**, optional in backend | Stored in `shippingAddress.city` | Required for Prasad / Sankalp record, though street address/pincode are not collected |
| `country` | `SankalpForm#L823` | Optional (default `"India"`) | Stored in `shippingAddress.country` | — |
| `sankalpPurpose` | `SankalpForm#L839` | Optional | Optional (`sankalp_purpose`) | Free-text intention |
| `email` | Inline (single) / Modal | Optional | Optional (`primaryEmail`) | Omitted in Multi-Devotee Member #1 inline form! |
| `relationship` | Multi-devotee inline & modal | Default `"Primary Devotee"` / `"Other Family Member"` | Stored in `devotees` JSONB | Used by `validateMemberEligibility` |
| `gender` | All devotee forms | Default `"Male"` | Stored in `devotees` JSONB | Not used in backend |
| `maritalStatus` | Multi-devotee inline & modal | Default `"Married"` / `"Unmarried"` | Stored in `devotees` JSONB | Used by `validateMemberEligibility` (blocks married daughters) |
| `dateOfBirth` | Modal only (members #2..N) | Optional text | Stored in `devotees` JSONB | Not collected for Member #1 |

---

## 4. Duplicated, Confusing, or Unnecessary Fields & Friction

1. **Multi-step save friction in Multi-Devotee mode (`SankalpForm.jsx#L569-L700`):** Users must fill Member #1, click **"Save Devotee #1 Details"**, then optionally click **"+ Add Family Member"** (opens a modal), and then click **"Submit Sankalp & Proceed"**. Forgetting to click "Save Devotee #1 Details" throws a blocking error on submit.
2. **Inconsistent fields across Single vs. Multi vs. Modal:**
   - `email` exists in Single-Devotee inline and Modal, but is **missing** in Multi-Devotee Member #1 inline form.
   - `dateOfBirth` exists only in the Modal (for members #2..N), not for Member #1.
   - `maritalStatus` is hidden in Single-Devotee mode (`validateMemberEligibility` is also skipped there).
3. **Unnecessary / low-value friction for a Sri Mandir-style flow:** Requiring `gender`, `maritalStatus`, and `dateOfBirth` for routine collective Pujas adds clutter compared to Name + Gotra + WhatsApp/Phone.
4. **Incomplete Prasad / Ashirwad shipping address:** `PujaBooking` has `shippingAddress` (JSONB), `prasadStatus`, and `prasadTrackingNumber`, yet `SankalpForm` only collects `city` and `country` (no street address, state, or postal code if physical Prasad delivery is desired).

---

## 5. Existing Package & Add-On Data Sources

- **Packages (`puja_packages`):** Managed in Admin (`UpcomingPujaForm.tsx`) and returned via `GET /api/upcoming-pujas/:slug` (`puja.packages`: `id`, `name`, `price`, `maxDevotees`, `description`, `features`, `isDefault`).
  - *Current Bug (`upcomingPujaService.js#L48-L137`):* Falls back to 3 hardcoded mock tiers (`pkg-individual`, `pkg-couple`, `pkg-family`) if `item.packages` is empty, which fails booking submission.
- **Optional Offerings / Add-ons / Ashirwad Box:** **Do NOT exist** in the database, backend APIs, or Admin Panel. Prasad/Ashirwad is currently a bundled text feature (`"Prasad Box Delivered"`), not a selectable paid or free add-on.

---

## 6. Existing API Calls & Payment Integration

- **Current Upcoming Puja APIs:**
  - `GET /api/upcoming-pujas` & `GET /api/upcoming-pujas/:slug`
  - `POST /api/upcoming-pujas/book` (via `upcomingPujaService.bookUpcomingPuja`)
- **Cashfree Integration Status for Upcoming Puja:** **Not Integrated.**
  - `payment.controller.js` + `bookingResolver.service.js` already power Cashfree for `CONSULTATION` (`bookings`) and `RITUAL` (`ritual_bookings`: Yagya/Homa/Japa/Path/Puja).
  - `createPujaBooking` bypasses `payment.controller.js` completely, hardcodes `bookingStatus: "Confirmed"`, `paymentStatus: "Pending"`, and increments `bookedCount` immediately.
  - `communityPujaBookingAdmin.controller.js#L60` explicitly sets `paymentGateway: "Not Integrated"`.
  - `AppRoutes.jsx` has no `/puja/:slug/booking-status` route for Cashfree return redirects.

---

## 7. Current Frontend vs. Backend Responsibilities

| Concern | Current Frontend (`frontend-user1`) | Current Backend (`backend`) |
|---|---|---|
| **Pricing** | Displays `pkg.formattedPrice` | Authoritatively reads `pkg.price` from `PujaPackage` (safe from tampering) |
| **Capacity** | Does not display remaining slots or block closed form | Checks `bookedCount >= totalCapacity` **without** DB transaction/row lock |
| **Eligibility** | `validateMemberEligibility` runs in modal & Member #1 save (skipped in single mode) | **No** Shastric eligibility check on server |
| **Duplicate Prevention** | `submitting` boolean disables button during request only | **No** idempotency key or duplicate-booking check |
| **Payment & Status** | Shows `"Sankalp Confirmed"` immediately | Sets `bookingStatus: "Confirmed"`, `paymentStatus: "Pending"` |

---

## 8. Sri Mandir-Inspired Simplified 4-Stage Proposed Flow

To replace the cluttered inline+modal experience without breaking existing architecture:

1. **Stage 1 — Select Puja Package (`PujaPackages.jsx` / Modal or Step 1):**
   - Clean tier cards (`Individual`, `Couple`, `Family`, etc. from `puja.packages`) showing price, `maxDevotees`, and inclusions.
   - Clicking **"Select & Continue"** opens or advances to the streamlined 4-stage booking flow (or dedicated `/puja/:slug/book` / drawer/stepper).
2. **Stage 2 — Review Booking (New Lightweight Step):**
   - Displays ceremony summary (name, date, Kshetra location), selected package tier, devotee count allowance, bundled Prasad/Ashirwad info, and clear itemized price (`Package Price` + optional future add-ons if approved = `Total Payable`).
   - Allows switching tier before entering details.
3. **Stage 3 — Enter Devotee Details (Unified Single Screen, Zero Extra "Save Member #1" Step):**
   - Primary Contact: **WhatsApp / Mobile Number** (`*`), **Email** (optional), **City** (`*`) / optional full Prasad address if Prasad delivery is enabled.
   - Devotee Names: Dynamic list of `1..maxDevotees` simple inline inputs (`Full Name *`, `Gotra` optional with "Don't know Gotra -> Kashyap" helper, and `Relationship` only if needed for eligibility) — eliminating the separate "Save Devotee #1" click and the add-member modal.
   - Optional `Sankalp Purpose / Wish`.
4. **Stage 4 — Confirm & Pay (Real Cashfree Integration):**
   - Calls `POST /api/upcoming-pujas/book` (creating `Pending` booking with `idempotencyKey`) → `POST /api/payments/create-order` → launches Cashfree Checkout JS SDK → redirects/verifies via `/puja/:slug/booking-status` (`POST /api/payments/verify`) → shows verified confirmation with `bookingReference`, `paymentStatus: "Paid"`, and devotee summary.

---

## 9. Component Reuse, Modification & Removal Plan

| Component / File | Action | Notes |
|---|---|---|
| `PujaHero.jsx`, `PujaAbout.jsx`, `PujaFAQ.jsx`, `PujaReviewsSection.jsx`, `PujaListing.jsx` | **Reuse as-is** | Hero CTA scrolls to `#packages` or opens booking stepper |
| `PujaPackages.jsx` | **Modify lightly** | Adapt grid columns (`1–4` packages) and trigger Stage 2 Review |
| `SankalpForm.jsx` | **Refactor / Replace** | Replace dual inline+modal form with unified 4-stage Stepper (`Review` → `Devotee Details` → `Confirm & Pay`); remove fake `"Kashyap"` fallback and premature `"Sankalp Confirmed"` |
| `PujaBookingStatus.jsx` *(New)* | **Create** | Handles Cashfree `?order_id=` verification redirect at `/puja/:slug/booking-status` (matching `YagyaBookingStatus` pattern) |
| `upcomingPujaService.js` | **Modify** | Remove fake fallback packages; support `idempotencyKey` and payment initiation |
| `sankalpValidation.js` | **Reuse / Refine** | Apply consistently if Shastric rule is retained by client |
| `pujaData.js` | **Keep isolated / Deprecate mock packages** | Ensure live booking never uses static mock IDs |

---

## 10. Risks to Existing Booking, Pricing, Capacity & Payment Functionality

1. **Shared `payment.controller.js` & `bookingResolver.service.js`:** Extending `resolveBookingEntity` for `VEDA-PUJA-*` must **only** fall back to `PujaBooking` when `RitualBooking` does not match, so existing Yagya/Homa/Japa/Path (`VEDA-*`) and Consultation (`VB-*`/`AB-*`) flows are 100% unaffected.
2. **Capacity Overselling vs. Abandoned Checkouts:** Incrementing `bookedCount` before payment locks out real devotees on abandoned checkouts; incrementing only on `markConfirmed` requires a `LOCK.UPDATE` capacity re-check + `"Payment Review Required"` fallback if the last slot fills concurrently.
3. **Zero-Package Events:** Removing fake fallback packages without blocking `Published` status on 0-package events in Admin would leave those events unbookable.
4. **Shared `PujaListingHero.jsx`:** Shared with `/yagya-puja/kashi` (`useHeroBanner("kashi")`) — must remain untouched during booking flow work.

---

## Recommended Implementation Sequence

1. **Phase 1 — Backend Foundation (Safe & Isolated):** Add Cashfree columns + `idempotency_key` migration to `puja_bookings`, wrap `createPujaBooking` in `sequelize.transaction` (`LOCK.UPDATE`) with `Pending` initial status + idempotency guard, add `COMMUNITY_PUJA` adapter to `bookingResolver.service.js`, and require `>=1` package on `Published` events in Admin.
2. **Phase 2 — Frontend 4-Stage Booking Flow & Status Page:** Remove mock packages in `upcomingPujaService.js`, refactor `SankalpForm.jsx` into the 4-stage Sri Mandir-style stepper (`Select Package` → `Review` → `Devotee Details` → `Confirm & Pay`), and add `/puja/:slug/booking-status` for Cashfree verification.
3. **Phase 3 — Optional Enhancements (Post-Client Confirmation):** Add optional Prasad/Ashirwad full shipping address fields and/or Admin-configurable add-ons if required.
4. **Phase 4 — End-to-End Verification:** Run backend concurrency/idempotency/payment tests (`test_phase_4a_*` regression + new Upcoming Puja suite) and full browser E2E verification across desktop and mobile.
