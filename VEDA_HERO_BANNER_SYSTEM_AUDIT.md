# VEDA STRUCTURE: COMPLETE HERO BANNER SYSTEM AUDIT

> **Audit Scope:** Strictly Read-Only System Audit across Public Frontend (`frontend-user1`), Admin Frontend (`admin-veda-structure`), Backend (`backend`), and Database (`Sequelize` / PostgreSQL).  
> **Target Sections:** Puja, Yagya, Japa / Chanting, Path / Recitation, Homa / Havan, Puja in Kashi, and Special Puja.  
> **Note:** No source files, database schemas, routes, or UI components were modified during this audit.

---

## 1. Existing Architecture Overview

Currently, the Hero Banner architecture across all 7 Yagya & Puja sections is **100% static, decentralized, and hardcoded** in `frontend-user1`:

- **No shared Hero component:** Each of the 7 sections renders its own standalone Hero component (or inline JSX section in the case of Special Puja).
- **No backend API or database backing:** Zero hero/banner models, tables, migrations, controllers, or API routes exist in `backend/`.
- **No Admin UI management:** `admin-veda-structure` has no route, sidebar link, or form to view, upload, or edit Hero Banners.
- **Two distinct visual layout families exist today:**
  1. **Full-Bleed Background Hero (5 sections):** `Puja`, `Japa / Chanting`, `Homa / Havan`, `Puja in Kashi`, and `Special Puja` render a full-width background photo (`<img>` or CSS `backgroundImage`) with a directional gradient scrim/overlay and foreground typography + CTAs.
     - Light/Cream Scrim variant: `Puja`, `Puja in Kashi`, `Special Puja`
     - Dark Scrim variant: `Japa / Chanting`, `Homa / Havan`
  2. **Split Two-Column Editorial Hero (2 sections):** `Yagya` and `Path / Recitation` render a two-column layout where copy/CTAs sit in one column and a standalone visual/card sits in the adjacent column on a soft warm gradient background.

---

## 2. Section-wise Hero Implementation Details

### Summary Matrix

| # | Section | Route(s) | Hero Component & File Path | Layout Pattern | Image Source | Dynamic / API? |
|---|---|---|---|---|---|---|
| 1 | **Puja** | `/yagya-puja/puja` | `PujaServiceListingHero` (`frontend-user1/src/features/yagyaPuja/components/PujaServiceListingHero.jsx`) | Full-bleed CSS `backgroundImage` + directional cream overlay | `../../../assets/images/puja/puja-kashi.webp.png` | Hardcoded |
| 2 | **Yagya** | `/yagya-puja/yagya` | `YagyaServiceListingHero` (`frontend-user1/src/features/yagyaPuja/components/YagyaServiceListingHero.jsx`) | Split 12-col grid (left image, right editorial copy) on warm gradient | `../../../assets/images/yagya_hero.png` | Hardcoded |
| 3 | **Japa / Chanting** | `/yagya-puja/japa` | `JapaHero` (`frontend-user1/src/features/yagyaPuja/components/japa/JapaHero.jsx`) | Full-bleed `<img>` + dark gradient scrim + embedded search bar | `../../../../assets/images/japa-hero-bg.jpg` | Hardcoded |
| 4 | **Path / Recitation** | `/yagya-puja/path` | `PathListingHero` (`frontend-user1/src/features/yagyaPuja/components/PathListingHero.jsx`) | Split 2-col grid (left copy + dual CTAs, right scripture card) | `../../../assets/images/c-gita.jpg` (+ `mantraImg`) | Hardcoded |
| 5 | **Homa / Havan** | `/yagya-puja/homa` | `HomaListingHero` (`frontend-user1/src/features/yagyaPuja/components/HomaListingHero.jsx`) | Full-bleed CSS `backgroundImage` + dark left-to-right scrim | `../../../assets/images/homa/homa-hero-morning-sanctum.jpg` | Hardcoded |
| 6 | **Puja in Kashi** | `/yagya-puja/kashi` (also `/yagya-puja/puja/upcoming`) | `PujaListingHero` (`frontend-user1/src/features/puja/components/PujaListingHero.jsx`) | Full-bleed `<img>` + soft left cream scrim | `../../../assets/images/upcoming_puja_hero.jpg` | Hardcoded |
| 7 | **Special Puja** | `/yagya-puja/special-puja` | Inline inside `SpecialPujaLanding` (`frontend-user1/src/features/yagyaPuja/pages/SpecialPujaLanding.jsx`, lines 68–135) | Full-bleed CSS `backgroundImage` + directional cream overlay | `SPECIAL_PUJA_IMAGES.hero` | Hardcoded |

---

### Detailed Per-Section Breakdown

#### 1. Puja
- **Component:** `PujaServiceListingHero.jsx` (used by `PujaCatalogueListing.jsx`)
- **Background Image:** Static ES import `heroBgImg` (`../../../assets/images/puja/puja-kashi.webp.png`), applied via inline `style={{ backgroundImage: url(${heroBgImg}) }}`.
- **Positioning & Overlay:** `bg-cover bg-[center_45%] sm:bg-[center_right_15%] lg:bg-[center_right_10%]`. Directional cream overlay using `from-[#fffaf0]/92 via-[#fffaf0]/82 ... to-transparent` horizontally on desktop and `max-lg:bg-gradient-to-b` vertically on mobile/tablet.
- **Copy (Hardcoded):**
  - Eyebrow: `"VEDIC PUJA • SANKALPA • VIDHI"`
  - Heading (`<h1>`): `"Vedic Puja, Performed With Purpose"`
  - Subtitle, supporting description, and 3 trust points (including `"Personal Sankalpa"`).
- **CTAs:**
  - Primary button: `"Explore Vedic Pujas"` → `handleScrollToCatalogue` (scrolls to `#puja-catalogue`)
  - Secondary link: `"Talk to a Vedic Expert"` → `<Link to="/astrologers">`
- **Responsive Behavior:** Switches overlay direction (`max-lg:bg-gradient-to-b`) and shifts background focal point between `center_45%`, `center_right_15%`, and `center_right_10%`.

#### 2. Yagya
- **Component:** `YagyaServiceListingHero.jsx` (used by `YagyaCatalogueListing.jsx`)
- **Image:** Static ES import `yagyaHeroImg` (`../../../assets/images/yagya_hero.png`) rendered as an `<img>` in the left column of a 12-column editorial grid; section background is a warm gradient (`from-[#fbf4e8] via-[#f8edd8] to-[#f4e4c7]`).
- **Copy (Hardcoded):**
  - Breadcrumbs: `/` → `/yagya-puja` → `Vedic Yagya Services`
  - Eyebrow: `"VEDIC YAGYA • SANKALPA • MANTRA • AGNI"`
  - Heading (`<h1>`): `"Vedic Yagya, Performed With Sankalpa"`
  - Subtitle and supporting text.
- **CTAs:**
  - Primary button: `"Explore Yagya"` (scrolls to `#yagya-catalogue`)
  - Secondary link: `<Link to="/astrologers">`

#### 3. Japa / Chanting
- **Component:** `JapaHero.jsx` (used by `JapaCatalogueListing.jsx`)
- **Background Image:** Static ES import `heroBgImg` (`../../../../assets/images/japa-hero-bg.jpg`) rendered as `<img src={heroBgImg} />` inside a `bg-[#140c06]` container.
- **Positioning & Overlay:** `object-cover object-center`, dark gradient scrim `from-[#170e06]/95 via-[#170e06]/85 to-[rgba(23,14,6,0.45)]`.
- **Copy & Interactive Elements (Hardcoded + Props):**
  - Eyebrow: `"VEDIC JAPA • MANTRA • SANKALPA"`
  - Heading (`<h1>`): `"Begin Your Sacred Mantra Japa With Sankalpa"`
  - Supporting text + 3 compact highlights (`Anushthan Counts (11k - 1.25L)`, `Synchronized Purohit Team`, `Personalized Gotra Sankalpa`).
  - **Special Functional Note:** Embeds a live catalogue search `<form>` wired to `searchQuery`, `setSearchQuery`, and `onSearchSubmit` props from `JapaCatalogueListing.jsx`.
- **CTAs:**
  - Primary button: `"Explore Japa Catalogue"` → `onExploreClick`
  - Secondary button: `"Talk to a Vedic Expert"` → `onExpertClick`

#### 4. Path / Recitation
- **Component:** `PathListingHero.jsx` (used by `PathCatalogueListing.jsx`)
- **Image:** Static ES imports `gitaImg` (`../../../assets/images/c-gita.jpg`) and `mantraImg` rendered inside a right-column scripture card on `bg-gradient-to-b from-[#fcf7ee] via-[#faf4e6] to-[#f6eedc]`.
- **Copy (Hardcoded):** Left-column editorial text.
- **CTAs:**
  - Primary button: `"Explore Path"` → `onExploreClick`
  - Secondary button: `"Request Custom Path"` → `onRequestCustomClick`

#### 5. Homa / Havan
- **Component:** `HomaListingHero.jsx` (used by `HomaCatalogueListing.jsx`)
- **Background Image:** Static ES import `homaHeroImg` (`../../../assets/images/homa/homa-hero-morning-sanctum.jpg`) applied via CSS `backgroundImage: url(${homaHeroImg})`.
- **Positioning & Overlay:** Container `bg-[#1C120C] text-[#FFFDF9]`, `min-h-[620px] ... xl:min-h-[700px]`, responsive `bg-[position:82%_center]` through `xl:bg-[position:88%_center]`, dark left-to-right gradient scrim `from-[#1C120C]/95 ... to-transparent`.
- **Copy (Hardcoded):**
  - Breadcrumb: `/` → `/yagya-puja` → `Vedic Homa & Havan`
  - Eyebrow: `"VEDIC HOMA • HAVAN • AGNI"`
  - Heading (`<h1>`): `"Vedic Homa & Havan"`
  - Subtitle: `"Sacred Fire Ceremonies, Rooted in Vedic Tradition"`
  - Description + 3 bottom trust indicators (`Sacred Fire Rituals`, `Initiated Vedic Purohits`, `Kashi & Remote Participation`).
- **CTAs:**
  - Primary button: `"Explore Homa Ceremonies"` → `handleScrollToCategories`
  - Secondary link: `"Browse All Categories"` → `<Link to="/yagya-puja/homa/all">`

#### 6. Puja in Kashi
- **Component:** `PujaListingHero.jsx` (used by `PujaListing.jsx`)
- **Background Image:** Static ES import `heroBgImg` (`../../../assets/images/upcoming_puja_hero.jpg`) rendered via `<img src={heroBgImg} />` with `object-cover object-[68%_center]`.
- **Overlay:** Soft left cream scrim `from-[#fbf6ec] via-[#fbf6ec]/75 to-transparent`.
- **Copy (Hardcoded):**
  - Breadcrumb
  - Eyebrow: `"Yagya & Puja in Kashi"`
  - Heading (`<h1>`): `"Authentic Vedic Rituals, Performed with Purpose"`
  - Description + 4 trust badges (`Sacred Kashi`, `Vedic Acharyas`, `Personalized Sankalp`, `Online & Offline`).
- **CTAs:**
  - Primary button: `"Explore Rituals"` → `handleScrollToExplore`
  - Secondary link: `"Book a Puja"` → `<Link to="/yagya-puja/puja">`

#### 7. Special Puja
- **Component:** Inline inside `SpecialPujaLanding.jsx` (lines 68–135); no dedicated Hero component exists.
- **Background Image:** `SPECIAL_PUJA_IMAGES.hero` applied via CSS `backgroundImage`.
- **Positioning & Overlay:** `bg-cover bg-center sm:bg-[center_right_20%] lg:bg-[center_right_10%]`, directional cream overlay `from-[#fffaf0]/96 ... to-transparent` (`max-lg:bg-gradient-to-b` on smaller screens).
- **Copy (Hardcoded):**
  - Eyebrow: `"SPECIAL VEDIC CEREMONIES"`
  - Heading (`<h1>`): `"Celebrate Every Sacred Milestone with Authentic Vedic Rituals"`
  - Subtitle.
- **CTAs:**
  - Primary button: `"Explore Special Pujas"` → `onClick={handleScrollToCategories}`
  - Secondary link: `"Consult an Acharya"` → `<Link to="/contact">`

---

## 3. Admin Panel Findings (`admin-veda-structure`)

- **Hero/Banner Management:** Verified via `admin-veda-structure/src/App.tsx` and `admin-veda-structure/src/components/Sidebar.tsx` that **zero** Hero Banner routes, pages, services, or sidebar items exist.
- **Existing `RITUAL_SECTIONS` in `Sidebar.tsx`:** Currently groups `Upcoming Puja`, `Puja`, `Yagya`, `Japa / Chanting`, `Path / Recitation`, `Homa / Havan`, and `Puja in Kashi` (marked `disabled: true`, `badge: "Coming Soon"`). Note that `Special Puja` does not have an admin sidebar section yet.
- **Reusable Admin Infrastructure Available:**
  - `admin-veda-structure/src/services/mediaUploadService.ts` already handles image validation, upload to `/api/admin/uploads/images`, URL resolution (`resolveMediaUrl`), and uploaded URL detection (`isUploadedImageUrl`).
  - `ProtectedRoute`, `ToastContext`, `ConfirmDialog`, and standard Tailwind/Lucide UI conventions are already established across all admin pages.

---

## 4. Backend and Database Findings (`backend`)

- **Models (`backend/src/models/index.js`):** Contains `PujaCategory`, `PujaService`, `YagyaCategory`, `YagyaService`, `JapaCategory`, `JapaService`, `HomaCategory`, `HomaService`, `PathCategory`, `PathService`, `UpcomingPuja`, etc., **but no Hero or Banner model**.
- **Routes (`backend/src/app.js` & `backend/src/routes/index.js`):** All public and admin API endpoints are mounted under `/api/...` and `/api/admin/...`. No `/api/hero-banners` or `/api/admin/hero-banners` routes exist.
- **Why existing Category/Service tables should NOT be overloaded:**
  1. `Puja in Kashi` and `Special Puja` do not have a 1:1 category/service table equivalent for their landing hero.
  2. Hero configuration is **page/section-level** (desktop image, mobile image, focal point, overlay theme/opacity, text visibility toggles, CTA configuration, active status), whereas category/service rows are **catalogue-item-level**.

---

## 5. Image Storage / Upload Findings

The project already has a complete, production-ready image upload pipeline:

- **Backend Routes (`backend/src/routes/upload.routes.js`):**
  - Protected by `router.use(authenticate, authorizeAdmin)`.
  - `POST /api/admin/uploads/images`
  - `DELETE /api/admin/uploads/images`
- **Backend Controller (`backend/src/controllers/upload.controller.js`):**
  - `uploadImagesHandler` delegates to `storageService.uploadImage(file, { folder, baseUrl })` (Cloudinary or local `/uploads` static serving configured in `backend/src/app.js`) and returns `{ success: true, data: { url, publicId, width, height, format, bytes } }` (or an array for multi-file uploads).
- **Admin Upload Service (`admin-veda-structure/src/services/mediaUploadService.ts`):**
  - Enforces `MAX_IMAGE_SIZE_MB = 10` and `ALLOWED_IMAGE_TYPES` (`jpeg`, `jpg`, `png`, `webp`).
  - Exposes `UploadedImage` type (`url`, `publicId`, `width?`, `height?`, `format?`, `bytes?`) and `resolveMediaUrl`.

---

## 6. Current Limitations and Missing Functionality

1. **Zero runtime configurability:** Changing any hero image, headline, subtitle, CTA label, or overlay requires a code edit and frontend redeployment.
2. **No image-only / banner-only mode:** All 7 heroes assume hardcoded text + overlays are always rendered; admins cannot upload a pre-designed promotional/festive banner image and hide overlapping text.
3. **No separate mobile hero image support:** All 7 sections reuse a single desktop asset on mobile viewports, relying solely on CSS `bg-[position:...]` or `object-[...]`.
4. **No fallback/revert mechanism:** Without a DB-backed model with `isActive` / nullable fields, admins cannot toggle a seasonal banner off to restore default evergreen hero copy/assets.
5. **Inconsistent component structure:** `SpecialPujaLanding.jsx` inlines its hero markup while the other 6 sections extract components across two different directory locations (`features/yagyaPuja/components/` vs `features/puja/components/`).

---

## 7. Recommended Database and API Design

### Database Table: `hero_banners` (`HeroBanner` Sequelize Model)

Create a single dedicated table keyed by `sectionKey` (one row per Yagya & Puja section):

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` (PK) | Default `UUIDV4` |
| `sectionKey` | `ENUM` / `STRING(50)` (UNIQUE, NOT NULL) | `'puja'`, `'yagya'`, `'japa'`, `'path'`, `'homa'`, `'kashi'`, `'special-puja'` |
| `sectionLabel` | `STRING(100)` | Human-readable label (`"Puja"`, `"Japa / Chanting"`, etc.) |
| `layoutMode` | `ENUM('full-bleed', 'split')` | Preserves existing design family per section |
| `desktopImageUrl` | `TEXT` (nullable) | Uploaded URL (falls back to static asset if null/inactive) |
| `desktopImagePublicId` | `STRING` (nullable) | For cleanup via `storageService` on replace/delete |
| `mobileImageUrl` | `TEXT` (nullable) | Optional mobile-specific banner image |
| `mobileImagePublicId` | `STRING` (nullable) | For cleanup on replace/delete |
| `eyebrow` | `STRING(150)` (nullable) | Eyebrow badge text |
| `title` | `STRING(255)` (nullable) | Main `<h1>` heading |
| `subtitle` | `STRING(255)` (nullable) | Optional secondary heading |
| `description` | `TEXT` (nullable) | Supporting paragraph |
| `showTextContent` | `BOOLEAN` (default `true`) | Allows image-only banner mode |
| `overlayTheme` | `ENUM('light', 'dark', 'none')` | Matches cream (`#fffaf0`/`#fbf6ec`) vs dark (`#170e06`/`#1C120C`) scrims |
| `overlayIntensity` | `INTEGER` (default `85`) | `0–100` opacity control for scrim readability |
| `imageFocalPoint` | `STRING(50)` (default `'center'`) | e.g., `'center'`, `'right'`, `'68% center'` |
| `primaryCtaLabel` | `STRING(80)` (nullable) | Optional CTA label override |
| `primaryCtaHref` | `STRING(255)` (nullable) | Optional route or `#anchor` |
| `secondaryCtaLabel` | `STRING(80)` (nullable) | Optional secondary CTA label |
| `secondaryCtaHref` | `STRING(255)` (nullable) | Optional secondary CTA route |
| `isActive` | `BOOLEAN` (default `true`) | When `false`, public page falls back to built-in default |
| `updatedBy` | `UUID` (nullable) | Admin user ID for auditability |
| `createdAt` / `updatedAt` | `DATE` | Standard timestamps |

### REST API Endpoints

- **Public Endpoints:**
  - `GET /api/hero-banners/:sectionKey` — Returns active hero config for a section (or `null` / `{ data: null }` if inactive/unconfigured so the frontend cleanly uses its static default).
  - `GET /api/hero-banners` — Optional batch fetch for all active section banners.
- **Admin Endpoints (`authenticate, authorizeAdmin`):**
  - `GET /api/admin/hero-banners` — Lists all 7 sections (auto-seeding or returning defaults for any unconfigured `sectionKey`).
  - `GET /api/admin/hero-banners/:sectionKey` — Fetches a single section's full configuration.
  - `PUT /api/admin/hero-banners/:sectionKey` — Upserts banner fields and cleans up replaced `publicId` assets if changed.
  - `POST /api/admin/hero-banners/:sectionKey/reset` — Resets a section back to `isActive: false` / default static fallback.

---

## 8. Recommended Admin UI Design (`admin-veda-structure`)

- **Navigation Placement:** Add a `"Hero Banners"` entry in `Sidebar.tsx` under the **Yagya & Puja** group (path: `/admin/hero-banners`).
- **List / Overview Page (`/admin/hero-banners`):**
  - 7-card grid representing `Puja`, `Yagya`, `Japa / Chanting`, `Path / Recitation`, `Homa / Havan`, `Puja in Kashi`, and `Special Puja`.
  - Each card displays section name, current thumbnail preview (custom uploaded image or "Using Default Static Hero" badge), `Active` / `Default Fallback` status pill, and an `"Edit Banner"` action.
- **Edit Page (`/admin/hero-banners/:sectionKey`):**
  - **Media Upload Panel:** Separate uploaders for Desktop Image (recommended `1920x700` or `1600x800`) and optional Mobile Image (recommended `800x900`), powered by `mediaUploadService.ts` + `/api/admin/uploads/images`.
  - **Content & CTA Panel:** Inputs for `eyebrow`, `title`, `subtitle`, `description`, `primaryCtaLabel/Href`, `secondaryCtaLabel/Href`.
  - **Display & Overlay Controls:** Toggle `showTextContent` (for image-only banners), `overlayTheme` (`light` / `dark` / `none`), `overlayIntensity` slider (`0–100`), `imageFocalPoint` selector, and `isActive` switch.
  - **Live Preview:** Real-time desktop/mobile preview pane simulating the scrim and text placement before saving, plus a `"Reset to Default"` button with `ConfirmDialog`.

---

## 9. Recommended Public Frontend Implementation (`frontend-user1`)

1. **Create a shared `useHeroBanner(sectionKey, defaultConfig)` hook** (plus a public API service `heroBannerService.js`) that fetches `GET /api/hero-banners/:sectionKey` with graceful fallback to each section's existing static `defaultConfig` on loading, error, or `isActive === false`.
2. **Preserve existing layout & interactive features per section:**
   - **Full-Bleed Heroes** (`PujaServiceListingHero`, `JapaHero`, `HomaListingHero`, `PujaListingHero`, `SpecialPujaLanding` extracted into `SpecialPujaHero.jsx`): Keep each section's typography, spacing, breadcrumbs, trust badges, and `JapaHero`'s live search `<form>` intact while binding `desktopImageUrl` / `mobileImageUrl` (`<picture>` or responsive CSS), `overlayTheme` / `overlayIntensity`, `showTextContent`, and text/CTA overrides.
   - **Split Heroes** (`YagyaServiceListingHero`, `PathListingHero`): Allow overriding the artwork image (`yagya_hero.png` / scripture card image) and editorial copy/CTAs while keeping the 2-column layout structure intact (or optionally switching to full-bleed if `layoutMode` is explicitly changed).
3. **Zero layout shift (CLS) & instant first paint:** Initialize state with the existing static defaults so the hero renders immediately without a blank flash while the API check resolves (or cache responses in session/React state).

---

## 10. Exact Files Likely to Require Modification

### Backend (`backend/`)
- **New:** `backend/src/models/heroBannerModel.js`
- **New:** `backend/src/controllers/heroBanner.controller.js`
- **New:** `backend/src/routes/heroBanner.routes.js`
- **New:** `backend/src/routes/heroBannerAdmin.routes.js`
- **New (optional seed/migration):** `backend/src/seeders/heroBannerSeed.js` (or migration file if using Sequelize CLI)
- **Modify:** `backend/src/models/index.js` (register `HeroBanner`)
- **Modify:** `backend/src/app.js` (mount `/api/hero-banners` and `/api/admin/hero-banners`)

### Admin Frontend (`admin-veda-structure/`)
- **New:** `admin-veda-structure/src/services/heroBannerService.ts`
- **New:** `admin-veda-structure/src/pages/HeroBanners.tsx` (7-section overview)
- **New:** `admin-veda-structure/src/pages/HeroBannerForm.tsx` (editor + live preview)
- **Modify:** `admin-veda-structure/src/App.tsx` (add `/admin/hero-banners` and `/admin/hero-banners/:sectionKey` routes)
- **Modify:** `admin-veda-structure/src/components/Sidebar.tsx` (add `"Hero Banners"` link under Yagya & Puja)

### Public Frontend (`frontend-user1/`)
- **New:** `frontend-user1/src/services/heroBannerService.js`
- **New:** `frontend-user1/src/hooks/useHeroBanner.js`
- **New (recommended refactor):** `frontend-user1/src/features/yagyaPuja/components/SpecialPujaHero.jsx` (extracted from `SpecialPujaLanding.jsx`)
- **Modify:** `frontend-user1/src/features/yagyaPuja/components/PujaServiceListingHero.jsx`
- **Modify:** `frontend-user1/src/features/yagyaPuja/components/YagyaServiceListingHero.jsx`
- **Modify:** `frontend-user1/src/features/yagyaPuja/components/japa/JapaHero.jsx`
- **Modify:** `frontend-user1/src/features/yagyaPuja/components/PathListingHero.jsx`
- **Modify:** `frontend-user1/src/features/yagyaPuja/components/HomaListingHero.jsx`
- **Modify:** `frontend-user1/src/features/puja/components/PujaListingHero.jsx`
- **Modify:** `frontend-user1/src/features/yagyaPuja/pages/SpecialPujaLanding.jsx`

---

## 11. Implementation Phases and Dependencies

1. **Phase 1 — Backend Schema & APIs (Foundation):**
   - Create `HeroBanner` model, register in `backend/src/models/index.js`, seed default metadata for the 7 `sectionKey` values, and expose public + admin CRUD/reset endpoints reusing `storageService` for image cleanup.
   - *Dependency:* None.
2. **Phase 2 — Admin Panel UI:**
   - Build `heroBannerService.ts`, `HeroBanners.tsx`, and `HeroBannerForm.tsx` using existing `mediaUploadService.ts` (`/api/admin/uploads/images`), and wire routes into `App.tsx` and `Sidebar.tsx`.
   - *Dependency:* Phase 1 APIs.
3. **Phase 3 — Public Frontend Integration:**
   - Add `heroBannerService.js` and `useHeroBanner.js`, extract `SpecialPujaHero.jsx`, and connect all 7 Hero components to fetch dynamic overrides while falling back cleanly to existing static assets and copy.
   - *Dependency:* Phase 1 public `GET /api/hero-banners/:sectionKey` endpoint.
4. **Phase 4 — Verification:**
   - Verify upload, desktop/mobile image switching, text-hide mode, overlay contrast, and `"Reset to Default"` fallback across all 7 routes in `frontend-user1` and `admin-veda-structure`.
   - *Dependency:* Phases 1–3 complete.
