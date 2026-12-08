# 03 — Shared Component Dependencies & Cross-Module Impact Matrix

> **Purpose:** Map every shared layout, navigation, styling, rich-text, booking, card, and admin component across Regular Puja, Upcoming Community Puja, Yagya, Japa, Path, Homa, Special Puja, Kashi Puja, Library, and Astrologers to prevent unintended cross-module regressions during future changes.

---

## 1. Shared Frontend Dependency Matrix (`frontend-user1/src/`)

| Shared File / Component | Consuming Pages & Modules | Regression Risk | Notes on Coupling & Impact |
|---|---|---|---|
| `src/index.css` (`:root`, `@theme inline`, `.veda-rich-text`, `.veda-*-scope`, `.veda-legacy-puja-booking`) | Loaded globally in `src/main.jsx` across **all routes** (`Home`, `Library`, `Community`, `Astrologers`, `Wishlist`, `Auth`, `Regular Puja`, `Upcoming Puja`, `Kashi`, `Yagya`, `Japa`, `Path`, `Homa`, `Special Puja`) | **CRITICAL** | Any change to `--veda-*` semantic tokens or `.veda-rich-text` rules impacts every page and ritual scope simultaneously. Use `.veda-puja-scope` for Puja-specific overrides. |
| `src/components/layout/Footer.jsx` | `MainLayout.jsx` & `YagyaPujaLayout.jsx` (all routes except `VishalLayout`) | **HIGH** | Shared across main site and all `/yagya-puja/*` ritual routes. |
| `src/components/layout/Navbar.jsx` | `MainLayout.jsx` (Home, Library, Community, Legacy Yagya, Astrologer Directory, Wishlist, Legal/Support, Auth) | **HIGH** | Houses main nav, auth account menu, wishlist badge, and `/yagya-puja` navigation. |
| `src/features/yagyaPuja/components/YagyaPujaNavBar.jsx` | `YagyaPujaLayout.jsx` (Umbrella `/yagya-puja`, Regular Puja, Upcoming Puja, Kashi, Yagya, Japa, Path, Homa, Special Puja, Ritual Booking Wizard, Wishlist) | **HIGH** | Dynamically preloads categories from all 5 ritual catalogue services (`puja`, `yagya`, `japa`, `path`, `homa`) + static `SPECIAL_PUJA_CATEGORIES`. |
| `src/components/ui/Toast.jsx` & `toastContext.js` | `main.jsx`, `App.jsx`, `Navbar`, `YagyaPujaNavBar`, `WishlistHeartButton`, `WishlistPage`, Auth forms, `Consultation`, `AstrologerDetails`, `VishalBooking` | **HIGH** | App-wide notification context. |
| `src/store/index.js` (`authSlice`, `consultationSlice`, `wishlistSlice`) | `main.jsx`, `App.jsx`, `Navbar`, `YagyaPujaNavBar`, `ProtectedRoute`, `RitualBookingContext`, `WishlistHeartButton`, `WishlistPage`, Auth, `Consultation`, `VishalBooking` | **HIGH** | Global auth state, session expiration handling (`veda:auth-expired`), and wishlist sync. |
| `src/hooks/useHeroBanner.js`, `src/services/heroBannerService.js`, `src/features/yagyaPuja/components/heroBannerUtils.jsx` | `PujaServiceListingHero` (`"puja"`), `YagyaServiceListingHero` (`"yagya"`), `JapaHero` (`"japa"`), `PathListingHero` (`"path"`), `HomaListingHero` (`"homa"`), `PujaListingHero` (`"kashi"`), `SpecialPujaLanding` (`"special-puja"`) | **HIGH** | Shared by all 7 dynamic ritual heroes. Note: `YagyaServiceListingHero` & `PathListingHero` do not call `buildDynamicOverlayStyle`. |
| `src/features/yagyaPuja/components/RitualRichTextDescription.jsx` | `PujaServiceDetails.jsx` (also `stripHtmlToPlainText`), `YagyaServiceDetails.jsx`, `JapaServiceDetails.jsx`, `PathServiceDetails.jsx`, `HomaServiceDetails.jsx` | **MEDIUM-HIGH** | DOMPurify allowlist & plain-text paragraph splitter shared across all 5 ritual catalogue detail pages. (Not used by Upcoming Puja `PujaAbout.jsx` or Special Puja.) |
| `src/components/common/PublicSEO.jsx` & `seoUtils.js` | `PujaServiceDetails.jsx`, `YagyaServiceDetails.jsx`, `JapaServiceDetails.jsx`, `PathServiceDetails.jsx`, `HomaServiceDetails.jsx` | **MEDIUM** | Mutates/cleans up `<title>`, `<meta>`, `<link rel="canonical">`, OG/Twitter tags across all 5 ritual detail pages. |
| `src/features/yagyaPuja/context/RitualBookingContext.jsx` | `RitualBookingWizard`, `RitualBookingConfirmation`, `PujaSinglePageBooking`, `YagyaSinglePageBooking`, `JapaSinglePageBooking`, `PathSinglePageBooking`, `HomaSinglePageBooking`, legacy `Step*.jsx` | **CRITICAL** | Central pricing (`calculate-price`), validation, booking creation, localStorage recovery, and Cashfree checkout for Puja, Yagya, Japa, Path, Homa, and Special Puja Samskars. |
| `src/features/yagyaPuja/pages/RitualBookingWizard.jsx` & `src/features/yagyaPuja/components/booking/RitualBookingConfirmation.jsx` | `AppRoutes.jsx` (6 routes: Regular Puja, Yagya, Japa, Path, Homa, Special Puja Samskar) | **CRITICAL** | Shared booking shell and receipt screen across all 5 catalogue disciplines + Samskars. |
| `src/features/wishlist/components/WishlistHeartButton.jsx` | `PujaServiceCard`, `YagyaServiceCard`, `JapaServiceCard`, `PathServiceCard`, `HomaServiceCard`, `PujaPopularSection`, `SpecialPujaLanding`, `SpecialPujaCategoryPage` | **MEDIUM-HIGH** | Embedded inside `<Link>` cards across all ritual catalogues; relies on `e.preventDefault()`/`stopPropagation()` and `/api/wishlist`. |
| `src/features/yagyaPuja/components/PujaServiceCard.jsx` | `PujaAllCatalogueListing`, `PujaCategoryListing`, `PujaServiceDetails` | **MEDIUM** | Scoped to Regular Puja listings & related cards. |
| `src/features/yagyaPuja/components/PujaCategoryCard.jsx` | `PujaCategoryDiscovery`, `PujaAllCatalogueListing` | **MEDIUM** | Scoped to Regular Puja category grids. |
| `src/features/puja/components/SankalpForm.jsx` & `UpcomingPujaCard.jsx` | Upcoming / Community Puja (`PujaListing`, `UpcomingPujaAll`, `PujaBookingPage`, `/yagya-puja/kashi`) | **LOW-MEDIUM** | Isolated from Regular Puja (`PujaServiceDetails` / `RitualBookingWizard`). |
| `src/features/yagya/components/YagyaCard.jsx` | Legacy static Yagya (`/yagya`, `/yagyas`, `/vedic-yagyas`, `/yagya/:slug`) | **LOW** | Legacy static Yagya routes only. |
| `src/layouts/VishalLayout.jsx`, `VishalNavbar.jsx`, `VishalFooter.jsx` | `/astrologers/vishal-bhardwaj`, `/astrologers/acharya-anurag-bhardwaj`, `/astrologers/:slug/book-consultation`, `/astrologers/:slug/booking-status` | **LOW** | Isolated to Astrologer consultation sub-experience. |

---

## 2. Shared Admin Components (`admin-veda-structure/src/`)

| Shared Component | Consuming Admin Modules | Regression Risk |
|---|---|---|
| `components/AdminLayout.tsx`, `Sidebar.tsx`, `Header.tsx` | All `/admin/*` pages via `App.tsx` | **HIGH** |
| `components/CompactRichTextEditor.tsx` | `PujaServiceForm.tsx` (`fullDescription` & inline FAQs) and `BulkFaqModal.tsx` (used in `PujaServiceForm`, `YagyaServiceForm`, `JapaServiceForm`, `PathServiceForm`, `HomaServiceForm`, `AstrologerForm`) | **MEDIUM-HIGH** |
| `components/BulkFaqModal.tsx`, `BulkStringListModal.tsx`, `CompactListManager.tsx`, `SEOSection.tsx` | Shared across `PujaServiceForm`, `YagyaServiceForm`, `JapaServiceForm`, `PathServiceForm`, `HomaServiceForm` (plus `UpcomingPujaForm` / `AstrologerForm` for modals) | **MEDIUM-HIGH** |
| `components/TrashTableView.tsx`, `PageHeader.tsx`, `ConfirmDialog.tsx`, `SearchBar.tsx`, `FilterDropdown.tsx`, `Pagination.tsx`, `StatusBadge.tsx`, `EmptyState.tsx` | Shared across all ritual CRUD pages, HeroBanners, Bookings, Library pages | **HIGH** |
| `modules/library/components/RichTextEditor.tsx` | Library `BlogFormPage.tsx` (separate from `CompactRichTextEditor.tsx`) | **LOW-MEDIUM** |
| `src/index.css` & `tailwind.config.js` | Global admin theme (`cream-*`, `saffron-*`, `gold-*`, `purple-*`, `.card`, `.btn-*`, `.input-field`) | **CRITICAL (Admin)** |

---

## 3. Cross-Module Boundary Rules for Future Puja UI Work

1. **Safe local changes (Regular Puja only):**
   - `PujaServiceDetails.jsx`, `PujaCatalogueListing.jsx`, `PujaAllCatalogueListing.jsx`, `PujaCategoryListing.jsx`, `PujaServiceCard.jsx`, `PujaCategoryCard.jsx`, `PujaFinalCta.jsx`, `pujaCatalogueService.js`.
   - Any CSS customization scoped exclusively under `.veda-puja-scope` in `src/index.css`.
2. **High-impact shared changes (require cross-module testing across Yagya, Japa, Path, Homa, Special Puja, Upcoming Puja):**
   - `RitualRichTextDescription.jsx` (or `.veda-rich-text` base CSS) — impacts all 5 ritual detail pages.
   - `RitualBookingContext.jsx`, `RitualBookingWizard.jsx`, `RitualBookingConfirmation.jsx` — impacts all 6 ritual checkout flows.
   - `YagyaPujaNavBar.jsx`, `Footer.jsx`, `:root` / `@theme inline` tokens in `src/index.css`.
3. **Untouched boundaries:**
   - Do **not** modify `src/library/`, `backend/src/modules/library/`, `admin-veda-structure/src/modules/library/`, `src/features/puja/` (Upcoming/Kashi), or `src/features/astrologers/` when redesigning the Regular Puja Service Details Page.
