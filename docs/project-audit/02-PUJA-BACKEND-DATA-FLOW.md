# 02 — Regular Puja Backend, Database & End-to-End Data Flow Audit

> **Trace Covered:** `Admin Panel (admin-veda-structure) -> Admin API -> Backend Controller -> PostgreSQL (Sequelize) -> Public Serializer & API -> Frontend Service (pujaCatalogueService.js) -> PujaServiceDetails.jsx`

---

## 1. Database Models, Associations & Migrations

### Models (`backend/src/models/`)
- **`PujaService`** (`pujaServiceModel.js`, table `puja_services`, `timestamps: true`, `paranoid: true`, `createdAt: "created_at"`, `updatedAt: "updated_at"`, `deletedAt: "deletedAt"` mapped to `deleted_at`).
- **`PujaCategory`** (`pujaCategoryModel.js`, table `puja_categories`, `timestamps: true`, `paranoid: true`).
- **`PujaPurpose`** (`pujaPurposeModel.js`, table `puja_purposes`, `timestamps: true`, **not `paranoid` / no `deleted_at`**).
- **`RitualBooking`** (`ritualBookingModel.js`, table `ritual_bookings`, polymorphic `serviceType: "PUJA"`, `serviceId: UUID`).
- **`WishlistItem`** (`wishlistItemModel.js`, table `wishlist_items`, polymorphic `itemType: "puja"`, `itemId: STRING(150)`).

### Associations (`backend/src/models/index.js`)
- `PujaPurpose.hasMany(PujaService, { foreignKey: "purposeId", as: "services" })` / `PujaService.belongsTo(PujaPurpose, { foreignKey: "purposeId", as: "purposeDetails" })`
- `PujaCategory.hasMany(PujaService, { foreignKey: "categoryId", as: "services" })` / `PujaService.belongsTo(PujaCategory, { foreignKey: "categoryId", as: "categoryDetails" })`
- `User.hasMany(RitualBooking, { foreignKey: "userId", as: "ritualBookings" })` / `RitualBooking.belongsTo(User, { foreignKey: "userId", as: "user" })`
- `User.hasMany(WishlistItem, { foreignKey: "userId", as: "wishlistItems", onDelete: "CASCADE" })`

### Puja-Related Migrations (`backend/migrations/`)
1. `20260920223000-create-puja-purposes-table.cjs`
2. `20260920223100-create-puja-services-table.cjs` (includes GIN index on `duration_hours`, FK `purpose_id -> puja_purposes.id` `ON DELETE SET NULL`)
3. `20261002100000-create-puja-categories-table.cjs`
4. `20261002100100-add-category-id-to-puja-services.cjs` (`category_id` FK -> `puja_categories.id` `ON DELETE SET NULL`)
5. `20261030100000-add-seo-to-puja-services.cjs` (`seo` JSONB default `{}`)
6. `20261203100000-create-wishlist-items-table.cjs` (added in PR #31; pending on production VPS)
7. `20261204100000-add-deleted-at-to-ritual-tables.cjs` (added in PR #31; adds nullable `deleted_at` + index to 10 ritual tables including `puja_services` and `puja_categories`; pending on production VPS)

---

## 2. API Endpoints & Response Shapes

### Public Endpoints
- **`GET /api/puja-services`** (`backend/src/routes/pujaService.routes.js` -> `pujaService.controller.js`)
  - Query params: `search`, `purpose` (slug), `category` (slug), `duration` (positive int via `Op.contains`), `mode` (`in_person|remote|hybrid`), `isFeatured` (`"true"|"false"`), `sortBy` (`featured|price-asc|price-desc|name-asc`), `page` (default `"1"`), `limit` (1–100, default `"20"`).
  - Filters `isActive: true` (and `deleted_at IS NULL` via Sequelize `paranoid: true`).
  - Response: `{ success: true, count, total, page, limit, totalPages, data: [serializePublicPujaServiceListing] }`.
- **`GET /api/puja-services/:slug`** (`pujaService.controller.js`)
  - Looks up `slug: String(slug).trim().toLowerCase(), isActive: true`, includes active `purposeDetails` and `categoryDetails` (`required: false`).
  - Response `200`: `{ success: true, data: serializePublicPujaServiceDetail }` (`404` if missing/inactive/trashed).
- **`GET /api/puja-services/purposes`** -> `{ success: true, count, data: [serializePublicPujaPurpose] }`.
- **`GET /api/puja-categories`** & **`GET /api/puja-categories/:slug`** (`pujaCategory.routes.js` -> `pujaCategory.controller.js`) -> `{ success: true, count?, data: serializePublicPujaCategory }`.

### Admin Endpoints (Protected by `authenticate`, `authorizeAdmin`)
- **`GET /api/admin/puja-services`**: supports `search`, `purpose`, `category`, `isActive`, `isFeatured`, `mode`, `trash` (`true`), `sortBy`, `page`, `limit` (max 100). Returns `{ success: true, count, total, trashCount, page, limit, totalPages, data: [serializeAdminPujaServiceListing] }`.
- **`GET /api/admin/puja-services/:id`**: UUID validated (`400`), `findByPk(id)` without `paranoid: false` (`404` if in trash). Returns `{ success: true, data: serializeAdminPujaServiceDetail }`.
- **`POST /api/admin/puja-services`** & **`PUT /api/admin/puja-services/:id`**: validates required fields, slug uniqueness across active + trashed records (`409`), rejects `data:` base64 image URLs (`400`), normalizes FAQs and SEO.
- **`DELETE /api/admin/puja-services/:id`**: soft-deletes via `ritualDelete.service.js` (`deleted_at` set, `isActive` preserved).
- **`POST /api/admin/puja-services/:id/restore`**: restores from trash (blocked `409` if parent `PujaCategory` is trashed/missing).
- **`DELETE /api/admin/puja-services/:id/permanent`**: hard-deletes (blocked `409` if `RitualBooking` references exist or slug is in protected Special Puja list; cleans up `WishlistItem` rows).
- **`/api/admin/puja-categories`** (`GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id`, `POST /:id/restore`, `DELETE /:id/permanent`).
- **Uploads (`POST /api/admin/uploads/images`, `DELETE /api/admin/uploads/images`)**: Multer memory storage (10 MB max, JPG/PNG/WEBP) -> Cloudinary or `backend/uploads/`.

---

## 3. Complete Field Mapping Table (`PujaService`)

| Field | Database Source (`puja_services`) | Public Detail API Field (`serializePublicPujaServiceDetail`) | Frontend Service Output (`mapApiPujaServiceDetailToUi`) | Rendering Component (`PujaServiceDetails.jsx` / Other) |
|---|---|---|---|---|
| `id` | `id` (`UUID` PK) | `id` | `id` | Key & booking payload (`RitualBookingWizard` / `WishlistHeartButton`) |
| `slug` | `slug` (`STRING(150)`, unique) | `slug` | `slug` | URL param, fallback image lookup, `PublicSEO` canonical, booking URL |
| `name` | `name` (`STRING(200)`) | `name` | `name` | Breadcrumb, Hero `<h1>`, Final CTA description |
| `eyebrow` | `eyebrow` (`STRING(120)`) | `eyebrow \|\| null` | `eyebrow` | Hero badge (fallback `"VEDIC PUJA SERVICE"`) |
| `tagline` | `tagline` (`STRING(255)`) | `tagline \|\| null` | `tagline` | Hero italic quote (conditional) |
| `shortDescription` | `short_description` (`TEXT`) | `shortDescription \|\| null` | `shortDescription` | Hero summary (`shortDescription \|\| stripHtmlToPlainText(fullDescription)`); fallback in About |
| `fullDescription` | `full_description` (`TEXT`) | `fullDescription \|\| null` | `fullDescription \|\| shortDescription \|\| ""` | About section via `<RitualRichTextDescription />` |
| `deity` | `deity` (`STRING(100)`) | `deity` | `deity` | About image caption `${service.deity} Invocation` (no fallback if empty) |
| `purposeId` / `purposeDetails` | `purpose_id` (FK -> `puja_purposes`) | `purposeCategory` (`name`), `purposeKey` (`slug`), `purposeDetails` (`{ id, name, slug, description, iconName, displayOrder }`) | `purposeDetails`, `purposeCategory`, `purposeKey` | Not rendered directly on `PujaServiceDetails.jsx`; used in listing filters (`PujaCategoryListing` / `PujaServiceFilters`) |
| `purposeSummary` | `purpose_summary` (`STRING(255)`) | `purpose` (`service.purposeSummary \|\| null`) | `purposeSummary: item.purposeSummary \|\| item.purpose \|\| null` | Used on listing cards; not rendered on `PujaServiceDetails.jsx` |
| `categoryId` / `categoryDetails` | `category_id` (FK -> `puja_categories`) | `category: { id, name, slug, description } \| null` | `category` | Breadcrumb link + Hero category chip (`/yagya-puja/puja/category/${slug}`) |
| `availableDurations` | `available_durations` (`JSONB`) | `availableDurations` (`string[]`) | `availableDurations` (`string[]`) | Used as fallback for `duration` string if `item.duration` is empty; **unreachable in Admin form** |
| `duration` | `duration` (`STRING(50)`) | `duration \|\| null` | `item.duration \|\| availableDurations.join(", ") \|\| "2–3 Hours"` | Hero duration chip + When & Where Card 3 |
| `durationHours` | `duration_hours` (`ARRAY(INTEGER)`) | `durationHours` (`number[]`) | `durationHours` (`number[]`) | Booking duration selector & `ritualPricing.service.js` validation |
| `locationType` | `location_type` (`STRING(150)`) | `locationType \|\| null` | `item.locationType \|\| "Kashi Ghats & Consecrated Mandirs"` | Hero gallery bottom pill, Hero chip, When & Where Card 1 |
| `location` | `location` (`STRING(255)`) | `location \|\| null` | `item.location \|\| "Kashi (Varanasi) / Consecrated Shrines"` | **Unused** on `PujaServiceDetails.jsx` |
| `availableMode` | `available_mode` (`STRING(30)`) | `availableMode` (`"in_person"\|"remote"\|"hybrid"`) | `rawAvailableMode` (raw) + `availableMode` (formatted label) | Booking wizard mode normalization (`PujaSinglePageBooking`) |
| `isKashiAvailable` | `is_kashi_available` (`BOOLEAN`) | `isKashiAvailable` (`boolean`) | `Boolean` (default `true`) | When & Where Card 1 copy & booking mode options |
| `startingPrice` | `starting_price` (`DECIMAL(10,2)`) | `startingPrice` (`number`), `formattedPrice` (`₹...`) | `startingPrice`, `formattedPrice` (fallback `"₹1,100"`) | Hero price display & authoritative base price in `ritualPricing.service.js` |
| `isFeatured` | `is_featured` (`BOOLEAN`) | `isFeatured` (`boolean`) | `Boolean` | Hero `"Featured Service"` badge & `PujaServiceCard` |
| `bannerImage` | `banner_image` (`STRING(500)`) | `image` & `bannerImage` (`\|\| null`) | `primaryImage = bannerImage \|\| image \|\| fallbackImg` | Hero gallery slide 0 (`images[0]`) |
| `galleryImages` | `gallery_images` (`JSONB`) | `galleryImages` (`string[]`) | `images = [primaryImage, ...galleryImages]` | Hero gallery carousel slides (`images[1..]`) |
| `whatsIncluded` | `whats_included` (`JSONB`) | `whatsIncluded` (`string[]`) | `whatsIncluded` (`string[]`) | Section 5 (`What's Included in Your Service`) |
| `whyPerform` | `why_perform` (`JSONB`) | `whyPerform` | Normalized to `[{ title, description }]` | Section 3 (`Why Perform This Puja?`) |
| `significance` | `significance` (`JSONB`) | `significance` (`string[]`) | `significance` (`string[]`) | Section 4 (`Spiritual Significance`) |
| `procedureSteps` | `procedure_steps` (`JSONB`) | `procedureSteps` | Spread `{ ...s, step }` (**breaks on string[]!**) | Section 6 (`How the Puja is Performed`) |
| `faqs` | `faqs` (`JSONB`) | `faqs` (`normalizeFaqs` -> `{ question, answer }[]`) | `faqs` (`{ question, answer }[]`) | Section 8 (`Frequently Asked Questions`) |
| `seo` | `seo` (`JSONB`) | `seo` (`service.seo \|\| {}`) | `seo` | `<PublicSEO service={service} serviceType="puja" />` |

---

## 4. Confirmed Data & API Inconsistencies

1. **Admin vs Seed vs Frontend Schema Conflict on `procedureSteps` and `whyPerform`:**
   - Seeded DB data (`ganesh-vighnaharta-puja` verified live) stores `procedureSteps` as `[{ step, title, description }]` and `whyPerform` as `[{ icon, title, description }]`.
   - `admin-veda-structure/src/pages/PujaServiceForm.tsx` authors both fields as `string[]` (`CompactListManager` + `BulkStringListModal`).
   - `pujaCatalogueService.js` (L95–100) spreads `{ ...s, step }` without handling `typeof s === "string"`, so Admin-created `procedureSteps` render with `step.title === undefined` and `step.description === undefined` (blank step cards).
   - For `whyPerform` strings, `pujaCatalogueService.js` (L91) sets `{ title: b, description: "" }`, leaving empty description `<p>` elements.
2. **Broken `purpose` Display in Admin (`PujaServices.tsx`, `PujaServiceDetail.tsx`):**
   - `serializeAdminPujaServiceListing` (L193) and `serializeAdminPujaServiceDetail` (L230) return `purpose` as a plain string, while Admin TypeScript types (`pujaServiceCatalogueService.ts` L20–24) and UI (`PujaServices.tsx` L583, `PujaServiceDetail.tsx` L302) access `s.purpose?.name`, always falling back to `"Vedic Ritual"`.
3. **Broken FAQ Display & HTML Rendering in Admin Detail (`PujaServiceDetail.tsx`):**
   - `serializeAdminPujaServiceDetail` returns normalized `{ question, answer }`, whereas `PujaServiceDetail.tsx` (L272–273) reads `faq.q` and `faq.a` (blank). Furthermore, `PujaServiceDetail.tsx` (L199) renders `fullDescription` HTML inside `<p className="whitespace-pre-line">` as raw HTML text.
4. **FAQ Answer HTML Mismatch on Public Details (`PujaServiceDetails.jsx` L741):**
   - `PujaServiceForm.tsx` and `BulkFaqModal.tsx` use `CompactRichTextEditor` (HTML output) for FAQ answers, while `PujaServiceDetails.jsx` renders `<p>{faq.answer}</p>` as plain text.
5. **Unreachable `availableDurations` in Admin (`PujaServiceForm.tsx`):**
   - Form initializes `["2 Hours", "3 Hours"]` and submits it in `payload`, but renders no UI input for editing it.
6. **Admin Form Category Dropdown Uses Public Endpoint (`pujaServiceCatalogueService.ts` L276):**
   - `getCategories()` calls `/puja-categories` (`isActive: true` only) instead of `/admin/puja-categories`, risking silent `categoryId: null` clearing when editing a service assigned to an inactive category.
7. **Missing `PUJA` `availableMode` / `isKashiAvailable` Server Validation (`ritualBooking.controller.js`):**
   - Unlike `YAGYA`/`JAPA`/`HOMA`/`PATH`, the `PUJA` branch in `ritualBooking.controller.js` does not validate `service.availableMode` or `service.isKashiAvailable` against the chosen booking mode.
8. **`locationType` Vocabulary Divergence:**
   - Admin form options: `temple | ashram | home | custom`; Booking validation options: `remote | customer_home | veda_structure | temple | kashi | other`.
9. **Sitemap Cache & `<lastmod>` Gaps (`sitemap.controller.js`, `pujaServiceAdmin.controller.js`):**
   - `sitemap.controller.js` omits `updatedAt` from `attributes`, causing `<lastmod>` to always emit today's date; `createAdminPujaService` and `updateAdminPujaService` do not call `invalidateSitemapCache()`.
10. **Production Deployment State Mismatch:**
    - Live production `api.vedastructure.com` returns `404 Cannot POST /api/wishlist` and `404 Cannot GET /api/hero-banners/puja` because the VPS PM2 process has not been restarted since before PR #27 (pending `.github/workflows/deploy-backend.yml` + `scripts/deploy-backend.sh` fixes).
