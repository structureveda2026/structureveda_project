# VEDA STRUCTURE: UPCOMING PUJA COMPLETE END-TO-END AUDIT

> **Audit Mode:** Strictly Read-Only Investigation (no code, schema, API, UI, or database modifications).  
> **Scope:** Public Frontend (`frontend-user1`), Admin Panel (`admin-veda-structure`), Backend (`backend`), and PostgreSQL (`upcoming_pujas`, `puja_packages`, `puja_bookings`).

---

## 1. Complete Architecture & File Map

Upcoming Puja is an **isolated Community Puja / Scheduled Ceremony system** that does **not** share `ritual_bookings`, `puja_services`, or the Cashfree `payment.controller.js` pipeline used by regular Puja, Yagya, Homa, Japa, and Path services.

| Layer | File Path | Responsibility |
|---|---|---|
| **DB Migrations** | `backend/migrations/20260912223000-create-upcoming-pujas-table.cjs` | `upcoming_pujas` schema |
| | `backend/migrations/20260912223100-create-puja-packages-table.cjs` | `puja_packages` schema |
| | `backend/migrations/20260912223200-create-puja-bookings-table.cjs` | `puja_bookings` schema |
| **Backend Models** | `backend/src/models/upcomingPujaModel.js` | `UpcomingPuja` Sequelize model |
| | `backend/src/models/pujaPackageModel.js` | `PujaPackage` tier model (`price`, `maxDevotees`, `isDefault`) |
| | `backend/src/models/pujaBookingModel.js` | `PujaBooking` registration model (`bookingStatus`, `paymentStatus`, `prasadStatus`) |
| **Backend Routes & Controllers** | `backend/src/routes/upcomingPuja.routes.js` | Public `GET /`, `GET /:slug`, `POST /book`, `POST /:slug/book` |
| | `backend/src/controllers/upcomingPuja.controller.js` | Public listing, slug detail, `createPujaBooking`, `serializePublicPuja` |
| | `backend/src/routes/upcomingPujaAdmin.routes.js` | Admin CRUD `/api/admin/upcoming-pujas` |
| | `backend/src/controllers/upcomingPujaAdmin.controller.js` | Admin list, detail, create, update, delete + package sync |
| | `backend/src/routes/communityPujaBookingAdmin.routes.js` | Admin booking list/detail `/api/admin/community-puja-bookings` |
| | `backend/src/controllers/communityPujaBookingAdmin.controller.js` | Admin `PujaBooking` serializer (`paymentGateway: "Not Integrated"`) |
| **Admin Frontend** | `admin-veda-structure/src/services/upcomingPujaService.ts` | Admin API client for `/admin/upcoming-pujas` |
| | `admin-veda-structure/src/pages/UpcomingPujas.tsx` | Admin Upcoming Puja list |
| | `admin-veda-structure/src/pages/UpcomingPujaForm.tsx` | Admin Create/Edit event & package tiers form |
| | `admin-veda-structure/src/pages/UpcomingPujaDetail.tsx` | Admin event detail view |
| | `admin-veda-structure/src/pages/CommunityPujaBookings.tsx` | Admin registrations list |
| | `admin-veda-structure/src/pages/CommunityPujaBookingDetail.tsx` | Admin registration detail |
| **Public Frontend** | `frontend-user1/src/services/upcomingPujaService.js` | Public API client + `mapApiPujaToUiModel` + `bookUpcomingPuja` |
| | `frontend-user1/src/features/puja/pages/PujaListing.jsx` | Public Upcoming Puja landing (`/yagya-puja/puja/upcoming`) |
| | `frontend-user1/src/features/puja/pages/UpcomingPujaAll.jsx` | Full directory (`/yagya-puja/puja/upcoming/all`) |
| | `frontend-user1/src/features/puja/pages/PujaDetails.jsx` | Event detail + booking page (`/puja/:slug`) |
| | `frontend-user1/src/features/puja/components/PujaListingHero.jsx` | Listing Hero (shared with `/yagya-puja/kashi`) |
| | `frontend-user1/src/features/puja/components/NextUpcomingPujaSpotlight.jsx` | Spotlight carousel & countdown |
| | `frontend-user1/src/features/puja/components/UpcomingPujaDiscovery.jsx` | Purpose filter & category navigation |
| | `frontend-user1/src/features/puja/components/UpcomingPujaCard.jsx` | Listing event card |
| | `frontend-user1/src/features/puja/components/FeaturedUpcomingPuja.jsx` | Featured event spotlight |
| | `frontend-user1/src/features/puja/components/PujaHero.jsx` | Event detail Hero gallery & countdown |
| | `frontend-user1/src/features/puja/components/PujaAbout.jsx` | About the Puja section |
| | `frontend-user1/src/features/puja/components/PujaPackages.jsx` | Participation tier selector |
| | `frontend-user1/src/features/puja/components/SankalpForm.jsx` | Devotee registration & submission |
| | `frontend-user1/src/features/puja/utils/sankalpValidation.js` | Shastric married-daughter eligibility rule |
| | `frontend-user1/src/features/puja/data/pujaData.js` | Legacy static mock data |

---

## 2. Database and API Inventory

### Database Tables (PostgreSQL)
1. **`upcoming_pujas`**: `id` (UUID PK), `slug` (unique), `name`, `eyebrow`, `tagline`, `short_description`, `full_description`, `banner_image`, `gallery_images` (JSONB), `location`, `temple`, `deity`, `category`, `occasion`, `purpose_categories` (JSONB), `ceremony_date` (DATEONLY), `start_date_time` (DATE/TIMESTAMPTZ), `booking_close_at` (DATE/TIMESTAMPTZ), `total_capacity`, `booked_count`, `is_featured`, `remote_available`, `benefits` (JSONB), `significance` (JSONB), `whats_included` (JSONB), `procedure_steps` (JSONB), `status` (`Draft | Published | Booking Closed | Completed | Cancelled`).
   - *Live DB Observation:* 5 `upcoming_pujas` rows exist (4 with past `startDateTime` in Sept/Oct 2026 and test slugs like `jkbjklkj`, `kllkkkk`, `fdvfd`; 1 future row `dfsdfads` on `2027-01-03` with `bookedCount: 4`).
2. **`puja_packages`**: `id` (UUID PK), `puja_id` (FK), `name`, `price` (DECIMAL 10,2), `max_devotees` (INT >= 1), `description`, `features` (JSONB), `is_default` (BOOLEAN).
3. **`puja_bookings`**: `id` (UUID PK), `booking_reference` (unique), `puja_id` (FK), `package_id` (FK), `user_id` (nullable FK), `amount` (DECIMAL 10,2), `primary_devotee_name`, `primary_phone`, `primary_email`, `devotees` (JSONB), `sankalp_purpose`, `shipping_address` (JSONB), `booking_status` (`Pending | Confirmed | Cancelled | Completed`), `payment_status` (`Pending | Paid | Failed | Refunded`), `prasad_status`, `prasad_tracking_number`.
   - *Live DB Observation:* 4 `puja_bookings` rows exist.

### API Endpoints
- **Public (`backend/src/routes/upcomingPuja.routes.js` mounted at `/api/upcoming-pujas`):**
  - `GET /api/upcoming-pujas` — Lists `Published` / `Booking Closed` pujas (`startDateTime >= now` unless `includePast=true`), ordered by `startDateTime ASC`.
  - `GET /api/upcoming-pujas/:slug` — Single ceremony by `slug` (`Published` / `Booking Closed`).
  - `POST /api/upcoming-pujas/book` & `POST /api/upcoming-pujas/:slug/book` (`optionalAuthenticate`) — Validates capacity/time, package, and members, creates `PujaBooking` with `bookingStatus: "Confirmed"`, `paymentStatus: "Pending"`, increments `bookedCount`.
- **Admin (`backend/src/routes/upcomingPujaAdmin.routes.js` & `communityPujaBookingAdmin.routes.js`):**
  - `GET/POST /api/admin/upcoming-pujas`, `GET/PUT/DELETE /api/admin/upcoming-pujas/:id`
  - `GET /api/admin/community-puja-bookings`, `GET /api/admin/community-puja-bookings/:id`
- **Image Upload:** Reuses `POST /api/admin/uploads/images` (`mediaUploadService.ts`).

---

## 3. Admin-to-Public Data Flow & Pricing Trace

Tracing live DB record **`11cb9f5e-9d17-4f3d-a3ef-a984081eb8e3` (`slug: "jkbjklkj"`)**:
1. **Admin Form (`UpcomingPujaForm.tsx`) → `POST/PUT /api/admin/upcoming-pujas`**:
   - Stores `name`, `slug`, `eyebrow`, `shortDescription`, `fullDescription`, `bannerImage`, `galleryImages`, `purposeCategories`, `ceremonyDate`, `startDateTime`, `bookingCloseAt`, `totalCapacity`, `isFeatured`, `remoteAvailable`, `benefits`, `significance`, `whatsIncluded`, `procedureSteps`, `status`, and `packages` (`Individual Devotee Sankalp`, `price: 1100.00`, `maxDevotees: 1`, `isDefault: true`).
   - *Gap:* `UpcomingPujaForm.tsx` pre-fills hardcoded Rudrabhishek/Ganga strings for `benefits`, `significance`, `whatsIncluded`, `procedureSteps` on create, has **no FAQ editor**, and allows saving 0 packages.
2. **Database → Public API (`upcomingPuja.controller.js`)**:
   - `GET /api/upcoming-pujas` filters `startDateTime >= now` (so `2026-10-06` is hidden from listing, though `GET /api/upcoming-pujas/jkbjklkj` still returns it because detail endpoint does not filter past dates and `serializePublicPuja` marks it `Booking Closed`).
   - `serializePublicPuja` omits `totalCapacity` and `bookedCount`, and maps `Completed`/`Cancelled` to `"Booking Closed"`.
3. **Public UI (`upcomingPujaService.js` → `PujaDetails.jsx` → `PujaHero.jsx` → `PujaPackages.jsx` → `SankalpForm.jsx`)**:
   - **Hero price vs Tier price:** `mapApiPujaToUiModel` uses `defaultPackage = packages.find(p => p.isDefault) || packages[0]`. If `isDefault` is on a higher-priced tier (e.g., ₹2,500) while a ₹1,100 tier exists, `PujaHero` says `"Participation Starts At ₹2,500"` instead of `Math.min(...)`.
   - **Client-side price manipulation:** `createPujaBooking` reads `pkg.price` from `PujaPackage` on the server (`amount: pkg.price`), so client-side price tampering is **prevented** server-side.
   - **Payment status:** `createPujaBooking` sets `bookingStatus: "Confirmed"`, `paymentStatus: "Pending"`, and **no Cashfree payment order is created**. `SankalpForm` displays `"Sankalp Confirmed"` without collecting payment.

---

## 4. End-to-End Booking Flow Diagram

```mermaid
flowchart LR
  A["Admin: UpcomingPujaForm.tsx"] -->|"POST/PUT /api/admin/upcoming-pujas"| B["upcoming_pujas + puja_packages"]
  B -->|"GET /api/upcoming-pujas & /:slug"| C["PujaListing.jsx & PujaDetails.jsx"]
  C --> D["PujaHero & PujaPackages (Select Tier)"]
  D --> E["SankalpForm.jsx (Primary + Additional Devotees)"]
  E -->|"POST /api/upcoming-pujas/book"| F["createPujaBooking (upcomingPuja.controller.js)"]
  F -->|"No Transaction / No Duplicate Check / No Cashfree"| G["puja_bookings (bookingStatus: Confirmed, paymentStatus: Pending) + bookedCount++"]
  G --> H["SankalpForm Confirmation ('Sankalp Confirmed')"]
  G --> I["Admin: CommunityPujaBookings.tsx (paymentGateway: Not Integrated)"]
```

---

## 5. Section-wise UI/UX Audit

- **A. Upcoming Puja Hero (`PujaHero.jsx`):**
  - Gallery carousel works (`images` falls back to `[puja.image]`), but `currentSlide` does not reset on `slug` change.
  - Countdown falls back to today `23:59:59` or `+17h 05m 37s` whenever `bookingCloseAt` is null or in the past.
  - Rating (`"4.8"`), review count (`"7.3K Reviews"`), and already-booked count (`"15K+"`) are **hardcoded** because the backend provides none of them.
  - `"Book This Puja"` remains enabled even when `puja.isBookingOpen === false`.
- **B. About the Puja (`PujaAbout.jsx`):**
  - `aboutImage` is hardcoded to `defaultPujaAboutImage` (ignores `puja.image` / `puja.galleryImages`).
  - Always renders a hardcoded second paragraph about Yagya/Abhishek regardless of the ceremony.
- **C. Participation Tiers (`PujaPackages.jsx` & `upcomingPujaService.js`):**
  - If `item.packages` is empty, `upcomingPujaService.js` injects 3 fake tiers (`pkg-individual`, `pkg-couple`, `pkg-family`) whose non-UUID IDs fail on `POST /api/upcoming-pujas/book`.
  - `lg:grid-cols-4` leaves empty columns when 1–3 packages exist.
- **D. Sankalp Registration (`SankalpForm.jsx`):**
  - Single-devotee mode skips `validateMemberEligibility` on submit; mobile number has no format validation (only non-empty).
  - Multi-devotee mode requires clicking `"Save Devotee #1"` before `"Complete Sankalp Booking"`, otherwise fails with a generic error.
  - Confirmation screen says `"Sankalp Confirmed"` with no payment step/status, and displays `"Gotra: Kashyap"` even when Gotra was left blank (not saved in DB).
  - Form remains active even when `puja.isBookingOpen === false`.
- **E. Upcoming Puja Listing (`PujaListing.jsx`, `UpcomingPujaDiscovery.jsx`, `UpcomingPujaAll.jsx`):**
  - Purpose filter labels (`"Health"`, `"Marriage"`, `"Peace"`, `"Family"`) do not match Admin `STANDARD_PURPOSES` (`"Health & Longevity"`, `"Marriage & Relationships"`, `"Peace & Mental Well-being"`, `"Family & Home"`), causing zero matches.
  - `UpcomingPujaAll.jsx` has no search, filter, or pagination controls.

---

## 6. Prioritized Bug & Root Cause List

| Issue ID | Section | Severity | Category | Issue | Root Cause | File | Evidence | Expected Behavior | Recommended Fix |
|---|---|---|---|---|---|---|---|---|---|
| **UP-001** | Booking & Payment | **Critical** | Pricing & Booking | Bookings are marked `Confirmed` with `paymentStatus: "Pending"` and zero payment collection | `createPujaBooking` creates `PujaBooking` directly without Cashfree order creation or verification; `payment.controller.js` has no `PujaBooking` support | `backend/src/controllers/upcomingPuja.controller.js`, `backend/src/controllers/payment.controller.js`, `backend/src/controllers/communityPujaBookingAdmin.controller.js` | `upcomingPuja.controller.js#L318-L320`; `communityPujaBookingAdmin.controller.js#L60` (`paymentGateway: "Not Integrated"`) | Either integrate Cashfree `create-order`/`verify` with `Pending` → `Confirmed` on payment, or clearly label as unpaid reservation | Integrate `PujaBooking` into `payment.controller.js` (or add dedicated payment flow) and keep `bookingStatus: "Pending"` until paid |
| **UP-002** | Booking Concurrency | **Critical** | Backend / DB | Concurrent bookings can exceed `totalCapacity` | `createPujaBooking` checks `bookedCount >= totalCapacity` outside a DB transaction/row lock and increments afterward | `backend/src/controllers/upcomingPuja.controller.js` | `upcomingPuja.controller.js#L240-L323` | Atomic capacity check + increment inside `sequelize.transaction` with `LOCK.UPDATE` | Wrap booking creation & `bookedCount` increment in `sequelize.transaction` with row lock |
| **UP-003** | Booking Safety | **High** | Security & Validation | Duplicate booking submissions are not prevented | No idempotency key or duplicate check on `(pujaId, primaryPhone)` / double-click | `backend/src/controllers/upcomingPuja.controller.js` | `upcomingPuja.controller.js#L197-L329` | Reject/deduplicate rapid duplicate submissions | Add idempotency key or recent-duplicate check in `createPujaBooking` |
| **UP-004** | Participation Tiers | **High** | Functional / Pricing | Events with 0 packages show 3 fake tiers that fail booking submission | `mapApiPujaToUiModel` injects mock packages (`pkg-individual`, etc.) when `item.packages` is empty | `frontend-user1/src/services/upcomingPujaService.js` | `upcomingPujaService.js#L48-L137` | Do not fabricate fake non-UUID packages; require at least 1 package in Admin or show "Packages unavailable" | Require >=1 package in `upcomingPujaAdmin.controller.js` and remove mock package fallback |
| **UP-005** | Upcoming Puja Hero | **High** | UI/UX / Data | Fake `"4.8"`, `"7.3K Reviews"`, and `"15K+ already booked"` shown on every event | `PujaHero.jsx` hardcodes fallback strings; `UpcomingPuja` & `serializePublicPuja` do not expose `bookedCount` or reviews | `frontend-user1/src/features/puja/components/PujaHero.jsx`, `backend/src/controllers/upcomingPuja.controller.js` | `PujaHero.jsx#L248-L263` | Show real `bookedCount` (when > 0) and omit fake ratings/reviews unless DB-backed | Expose `bookedCount` / `totalCapacity` in `serializePublicPuja`; remove hardcoded `"4.8"`, `"7.3K"`, `"15K+"` |
| **UP-006** | Upcoming Puja Hero | **High** | Functional Bug | Countdown shows fake `17h 5m 37s` or midnight when `bookingCloseAt` is expired or null | `getTargetTime()` falls back to `23:59:59` or `+17h 5m 37s` whenever `bookingCloseAt <= Date.now()` | `frontend-user1/src/features/puja/components/PujaHero.jsx` | `PujaHero.jsx#L43-L57` | Show `00:00:00` / "Booking Closed" when `bookingCloseAt` has passed or `!puja.isBookingOpen` | Return `00:00:00` and hide/label closed state when `bookingCloseAt` is in the past |
| **UP-007** | Listing Filters | **High** | Functional Bug | Filtering by `"Health"`, `"Marriage"`, `"Peace"`, or `"Family"` matches 0 events | `UpcomingPujaDiscovery` uses short labels while `UpcomingPujaForm` saves `"Health & Longevity"`, `"Marriage & Relationships"`, etc., and `PujaListing` checks exact `.includes()` | `frontend-user1/src/features/puja/components/UpcomingPujaDiscovery.jsx`, `admin-veda-structure/src/pages/UpcomingPujaForm.tsx`, `frontend-user1/src/features/puja/pages/PujaListing.jsx` | `UpcomingPujaDiscovery.jsx#L18-L27` vs `UpcomingPujaForm.tsx#L63-L72` | Filter labels must match saved `purposeCategories` values | Align `PURPOSES` values with `STANDARD_PURPOSES` |
| **UP-008** | Sankalp Form | **High** | Functional / UX | Users can fill and submit `SankalpForm` even when `isBookingOpen === false` | `PujaDetails.jsx` & `SankalpForm.jsx` do not check `puja.isBookingOpen` to disable CTA/form | `frontend-user1/src/features/puja/components/PujaHero.jsx`, `frontend-user1/src/features/puja/components/SankalpForm.jsx` | `PujaHero.jsx#L285-L295`, `SankalpForm.jsx#L234-L303` | Disable booking button and show "Bookings Closed" banner instead of active form | Gate `PujaHero` CTA & `SankalpForm` on `puja.isBookingOpen` |
| **UP-009** | Hero Pricing | **Medium** | Pricing | `"Participation Starts At"` shows default tier price instead of minimum tier price | `mapApiPujaToUiModel` picks `isDefault` tier rather than `Math.min(...prices)` | `frontend-user1/src/services/upcomingPujaService.js` | `upcomingPujaService.js#L139-L141` | Starting price should be the lowest tier price (`Math.min`) | Compute `Math.min` across `normalizedPackages` for `formattedPrice` |
| **UP-010** | About the Puja | **Medium** | UI/UX | `PujaAbout` ignores dynamic `puja.image` and renders a hardcoded second paragraph | `aboutImage` hardcoded to `defaultPujaAboutImage`; static `<p>` at lines 90-98 | `frontend-user1/src/features/puja/components/PujaAbout.jsx` | `PujaAbout.jsx#L15-L16`, `#L90-L98` | Use ceremony image (`puja.image`) with fallback and render only ceremony description | Use `puja.image || defaultPujaAboutImage` and remove hardcoded second paragraph |
| **UP-011** | Event Detail & FAQs | **Medium** | Missing Functionality | FAQs on `/puja/:slug` are always hardcoded; Admin cannot edit FAQs | `UpcomingPuja` model & `UpcomingPujaForm.tsx` have no `faqs` field; `upcomingPujaService.js` always injects `defaultFaqs` | `frontend-user1/src/services/upcomingPujaService.js`, `admin-veda-structure/src/pages/UpcomingPujaForm.tsx` | `upcomingPujaService.js#L245-L258`, `#L310+` | Support dynamic `faqs` per ceremony or make generic FAQ configurable | Add `faqs` JSONB field or confirm global FAQ behavior |
| **UP-012** | Sankalp Form | **Medium** | Validation & Data Consistency | Single-devotee mode skips `validateMemberEligibility`; confirmation fakes `"Gotra: Kashyap"` when blank; mobile lacks format validation | `handleSubmit` only runs `validateMemberEligibility` in modal/Member1 save, not `isSingleDevotee`; line 414 defaults blank gotra in UI only | `frontend-user1/src/features/puja/components/SankalpForm.jsx` | `SankalpForm.jsx#L241-L251`, `#L414` | Validate phone format & eligibility uniformly; display `"Not specified"` if Gotra is blank | Run `validateMemberEligibility` in `isSingleDevotee` + phone regex; remove fake `"Kashyap"` fallback |
| **UP-013** | Backend Visibility | **Medium** | Backend/API | `Completed` and `Cancelled` ceremonies aren't cleanly distinguished on `GET /:slug`, and `GET /:slug` returns expired ceremonies | `serializePublicPuja` maps all non-open states to `"Booking Closed"` and `getPublicUpcomingPujaBySlug` does not check `startDateTime` | `backend/src/controllers/upcomingPuja.controller.js` | `upcomingPuja.controller.js#L26`, `#L159-L163` | Preserve `"Completed"`/`"Cancelled"` status labels cleanly | Preserve `Completed` / `Cancelled` status in `serializePublicPuja` |
| **UP-014** | Admin Form | **Medium** | Admin UX | Creating a new event pre-fills Rudrabhishek/Ganga text in benefits, significance, whatsIncluded, and procedureSteps | Hardcoded initial `FormState` arrays in `UpcomingPujaForm.tsx` | `admin-veda-structure/src/pages/UpcomingPujaForm.tsx` | `UpcomingPujaForm.tsx#L165-L184` | Start with clean empty arrays or explicit template button | Clear hardcoded Rudrabhishek defaults or offer an optional "Load Template" button |
| **UP-015** | Detail Carousel & Grid | **Low** | UI/UX | `PujaHero` `currentSlide` doesn't reset when navigating between related pujas; `PujaPackages` 4-col grid leaves gaps for 1–3 tiers | Missing `useEffect` reset on `puja?.id` in `PujaHero`; static `lg:grid-cols-4` in `PujaPackages` | `frontend-user1/src/features/puja/components/PujaHero.jsx`, `frontend-user1/src/features/puja/components/PujaPackages.jsx` | `PujaHero.jsx#L21`, `PujaPackages.jsx#L23` | Reset slide index on `puja.id` change and adapt grid columns (`lg:grid-cols-${Math.min(packages.length, 4)}`) | Add `setCurrentSlide(0)` effect and dynamic grid columns |
| **UP-016** | All Pujas Directory | **Low** | Missing Functionality | `/yagya-puja/puja/upcoming/all` has no search, purpose filter, or pagination | `UpcomingPujaAll.jsx` only fetches and maps all items chronologically | `frontend-user1/src/features/puja/pages/UpcomingPujaAll.jsx` | `UpcomingPujaAll.jsx#L42-L50` | Provide search/purpose filter and pagination for large schedules | Add filter/search bar and pagination if event volume grows |

---

## 7. Business Decisions Requiring Client Input

1. **Payment Integration (Critical):** Should Upcoming Puja bookings require online Cashfree payment before marking `bookingStatus: "Confirmed"` (just like `ritual_bookings`), or is free/pay-later Sankalp registration intentional?
2. **Social Proof (`rating`, `reviewCount`, `bookedCount`):** Should `PujaHero` display real `bookedCount` from the DB only, or add Admin-configurable / real review fields? Should fake `"4.8"`, `"7.3K Reviews"`, and `"15K+"` be removed immediately?
3. **Zero-Package Events:** Should the Admin Panel enforce at least 1 `PujaPackage` tier when publishing an Upcoming Puja?
4. **Expired / Past Events:** Should `/puja/:slug` remain viewable with `"Ceremony Completed"` / `"Booking Closed"` for past events, or redirect/hide them?
5. **Shastric Eligibility Rule:** Confirm whether `validateMemberEligibility` ("married daughters not eligible for Family Sankalp") should apply to all Upcoming Pujas or only specific rituals, and whether it should also apply in single-devotee mode.

---

## 8. Regression Risk Assessment

- **`PujaListingHero.jsx` is shared** between `/yagya-puja/puja/upcoming` and `/yagya-puja/kashi` (which uses `useHeroBanner("kashi", ...)`). Do **not** alter `useHeroBanner("kashi", ...)` integration when modifying Upcoming Puja listing behavior.
- **`payment.controller.js`** currently serves Consultations and Ritual Bookings (`ritual_bookings`). Any future integration of `puja_bookings` into Cashfree must add a dedicated resolver branch without disturbing existing `VEDA-BOOK-*` or `VEDA-RITUAL-*` verification/webhook logic.
- **Regular Puja / Yagya / Homa / Japa / Path** use separate models (`puja_services`, `ritual_bookings`) and are unaffected if fixes stay strictly within `upcomingPuja*`, `pujaBooking*`, and `frontend-user1/src/features/puja/`.

---

## 9. Recommended Phase-wise Fixing Sequence

1. **Phase 1 — Data Integrity, Concurrency & Pricing Safety (Backend + Service):**
   - Add `sequelize.transaction` + `LOCK.UPDATE` + duplicate-booking protection in `createPujaBooking`.
   - Expose `bookedCount` & `totalCapacity` in `serializePublicPuja`; preserve `Completed`/`Cancelled` status.
   - Remove fake fallback packages in `upcomingPujaService.js`, compute `formattedPrice` from `Math.min`, and enforce `>=1` package in Admin when publishing.
2. **Phase 2 — Payment Integration (Pending Client Decision on UP-001):**
   - Integrate `PujaBooking` with Cashfree `create-order` / `verify` / `webhook` and keep `bookingStatus: "Pending"` until paid.
3. **Phase 3 — Public UI/UX & Filter Accuracy:**
   - Remove hardcoded `"4.8"` / `"7.3K Reviews"` / `"15K+"` in `PujaHero.jsx`; fix expired `bookingCloseAt` countdown; disable booking UI when `!puja.isBookingOpen`.
   - Align `UpcomingPujaDiscovery` `PURPOSES` with Admin `STANDARD_PURPOSES`.
   - Fix `PujaAbout.jsx` image & hardcoded second paragraph, `SankalpForm.jsx` single-devotee eligibility + phone validation + Gotra display, and `PujaPackages.jsx` responsive grid.
4. **Phase 4 — End-to-End Verification:**
   - Run backend booking concurrency/pricing tests and full browser E2E verification across listing, detail, tier selection, Sankalp form, payment, and Admin bookings.
