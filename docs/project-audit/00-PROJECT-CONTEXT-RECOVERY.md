# 00 — Project Context Recovery

> **Audit Scope:** Full read-only technical audit of `structureveda2026/structureveda_project` (branch `feature-fix-server-issues` at `31e3371` + pending CI/CD deployment fixes). No application files were modified.

---

## 1. Repository Structure & Applications

```text
structureveda_project/
├── .github/workflows/
│   ├── backend-pr-validation.yml     # PR syntax check for backend/src and backend/migrations
│   └── deploy-backend.yml            # SSH deploy workflow for backend on push to main
├── admin-veda-structure/             # Admin Portal (React 18 + TypeScript + Vite 5 + Tailwind 3)
│   ├── src/
│   │   ├── components/               # AdminLayout, Sidebar, Header, RichText, Bulk modals, SEOSection, TrashTableView
│   │   ├── context/                  # AuthContext, ToastContext
│   │   ├── data/                     # Static admin helpers / presets
│   │   ├── modules/                  # library/ and yagyaPuja/ modular admin views & tests
│   │   ├── pages/                    # Ritual CRUD pages (Puja, Yagya, Japa, Path, Homa), HeroBanners, Bookings, UpcomingPujas
│   │   ├── services/                 # Axios API clients (api.ts, pujaServiceCatalogueService.ts, heroBannerService.ts, etc.)
│   │   ├── types/                    # Shared TypeScript interfaces
│   │   └── utils/                    # Media/slug utilities
│   ├── vercel.json
│   └── package.json
├── backend/                          # REST API Server (Node.js ESM + Express 5 + Sequelize 6 + PostgreSQL)
│   ├── migrations/                   # 48 Sequelize CLI .cjs migrations (Aug 2026 – Dec 2026)
│   ├── src/
│   │   ├── config/                   # database.js, config.cjs, cloudinary.config.js
│   │   ├── controllers/              # Public & Admin Express controllers (Puja, Yagya, Japa, Path, Homa, Bookings, Wishlist, SEO, Sitemap, HeroBanners)
│   │   ├── data/                     # specialPujaWishlistRegistry.js, mantraStotraSeedData.js
│   │   ├── middleware/               # auth.middleware.js (JWT), upload.middleware.js (Multer)
│   │   ├── models/                   # Sequelize models & index.js associations
│   │   ├── modules/library/          # Modularized Library domain (Blogs, Vedas, Mantras, Puranas, Upanishads, Sections, Branches)
│   │   ├── routes/                   # Express routers mounted in src/app.js
│   │   ├── scripts/                  # Seeders & API verification scripts
│   │   ├── serializers/              # Public & Admin response serializers
│   │   ├── services/                 # cashfree.service.js, bookingResolver.service.js, ritualPricing.service.js, ritualDelete.service.js, seo.service.js, storage/
│   │   ├── utils/                    # jwt.js, slotConcurrency.js
│   │   ├── app.js                    # Express app setup, CORS, JSON rawBody capture, route mounting
│   │   └── server.js                 # dotenv + DB connection + HTTP listener (PORT || 5000)
│   └── package.json
├── docs/                             # Audit and implementation reports (including docs/audits/)
├── frontend-user1/                   # Public User Website (React 19 + Vite 8 + Tailwind CSS v4 + Redux Toolkit)
│   ├── public/                       # Static assets, robots.txt, sitemap.xml
│   ├── scripts/generate-sitemap.js   # Build-time sitemap generator (writes public/sitemap.xml)
│   ├── src/
│   │   ├── assets/                   # Images & hero video assets
│   │   ├── components/               # layout/ (MainLayout, Navbar, Footer, VishalNavbar, VishalFooter), common/ (PublicSEO), ui/ (Toast)
│   │   ├── features/                 # Domain slices: auth, astrologers, community, consultation, home, puja (Upcoming/Kashi), wishlist, yagya (legacy), yagyaPuja
│   │   ├── hooks/                    # useHeroBanner.js
│   │   ├── layouts/                  # YagyaPujaLayout.jsx, VishalLayout.jsx, AuthLayout.jsx
│   │   ├── library/                  # Sacred Library UI, context, data, pages
│   │   ├── pages/                    # Static/legal/contact/NotFound pages
│   │   ├── routes/AppRoutes.jsx      # Central React Router v7 configuration
│   │   ├── services/                 # Axios clients (api.js, pujaCatalogueService.js, ritualBookingService.js, heroBannerService.js, etc.)
│   │   ├── store/index.js            # Redux store (auth, consultation, wishlist)
│   │   ├── App.jsx                   # User/wishlist bootstrap, 401 session expiry listener, LibraryLanguageProvider
│   │   └── index.css                 # Tailwind v4 @theme inline tokens, custom utilities, .veda-rich-text styles
│   ├── vercel.json
│   └── package.json
└── scripts/
    └── deploy-backend.sh             # VPS deployment, PM2 restart, health check & automatic rollback script
```

---

## 2. Application Responsibilities & Entry Points

### A. Public Website (`frontend-user1/`)
- **Stack:** React `19.2.8`, React Router `7.18.2`, Redux Toolkit `2.12.0`, Axios `1.19.0`, Tailwind CSS `4.3.3` (`@tailwindcss/vite`), `dompurify` `3.5.0`, `@cashfreepayments/cashfree-js` `1.0.7`, `lucide-react`, Vite `8.2.0`.
- **Entry points:** `src/main.jsx` -> `src/App.jsx` -> `src/routes/AppRoutes.jsx`.
- **State management:** Redux store (`src/store/index.js`) manages `auth`, `consultation`, and `wishlist`. Ritual catalogues and details are fetched per-page via service modules (`pujaCatalogueService.js`, `yagyaCatalogueService.js`, etc.) with local `useState`/`useEffect` (plus module-level caching in `getPujaCategories` and `useHeroBanner`).
- **Routing layouts (`src/routes/AppRoutes.jsx`):**
  - `<YagyaPujaLayout />` (`YagyaPujaNavBar` + `Footer`): Umbrella `/yagya-puja`, Regular Puja (`/yagya-puja/puja*`), Upcoming & Kashi Puja (`/yagya-puja/puja/upcoming*`, `/yagya-puja/kashi`), Yagya, Japa, Path, Homa, Special Puja (`/yagya-puja/special-puja/*`), Wishlist (`/yagya-puja/wishlist`), and unified `RitualBookingWizard` routes.
  - `<MainLayout />` (`Navbar` + `Footer`): Home (`/`), Library (`/library*`, `/veda-library*`), Community (`/community*`), Astrologer directory (`/astrologers`), Legacy Yagya (`/yagya*`), Wishlist (`/wishlist`, `/favorites`), Auth (`/login`, `/signup` via `<AuthLayout />`), and legal/contact pages.
  - `<VishalLayout />` (`VishalNavbar` + `VishalFooter`): Dedicated Astrologer landing & consultation booking pages (`/astrologers/vishal-bhardwaj`, `/astrologers/acharya-anurag-bhardwaj`, `/astrologers/:slug/book-consultation`, `/astrologers/:slug/booking-status`).

### B. Backend API (`backend/`)
- **Stack:** Node.js ESM (`"type": "module"`), Express `5.2.1`, Sequelize `6.37.8`, PostgreSQL (`pg` `8.22.0`), JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `cloudinary`, `cashfree-pg` `6.0.5`.
- **Entry points:** `src/server.js` -> `src/app.js`.
- **Authentication & Authorization (`src/middleware/auth.middleware.js`):**
  - `authenticate`: Verifies `Bearer <JWT>` using `process.env.JWT_SECRET` (with hardcoded fallback `"your_super_secret_jwt_key_here_min_32_chars"`), loads `User` via `User.findByPk(decoded.id)`, enforces `user.isActive`. Allows synthetic admin object in memory if DB user missing and `decoded.role === "admin"`.
  - `authorizeAdmin`: Enforces `req.user.role === "admin"`.
  - `optionalAuthenticate`: Attaches `req.user` if valid token is present; allows guest checkout.
- **Payment Integration (`src/services/cashfree.service.js`, `src/services/bookingResolver.service.js`, `src/routes/payment.routes.js`):**
  - Cashfree PG SDK (`CASHFREE_API_VERSION = "2023-08-01"`), defaults to `CFEnvironment.SANDBOX` unless `CASHFREE_ENVIRONMENT === "PRODUCTION"`.
  - `app.js` preserves `req.rawBody` for Cashfree webhook HMAC verification.
  - `bookingResolver.service.js` maps unified `VEDA-*` references (`RitualBooking`) and updates `bookingStatus: "Confirmed"` / `paymentStatus: "Paid"` upon verified payment.
- **Upload & Storage (`src/routes/upload.routes.js`, `src/services/storage/`):**
  - Multer memory storage (`max 10 MB`, `max 10 files`, `.jpg/.jpeg/.png/.webp`).
  - Uses `CloudinaryStorageProvider` when Cloudinary env vars are set and `STORAGE_PROVIDER !== "local"`; otherwise `LocalStorageProvider` writes to `backend/uploads/` (served statically at `/uploads`).
- **SEO & Sitemap (`src/controllers/sitemap.controller.js`, `src/routes/seoPreview.routes.js`, `src/services/seo.service.js`):**
  - Dynamic XML sitemap with 15-minute in-memory cache (`CACHE_TTL_MS`), plus `/api/seo` preview endpoints.

### C. Admin Panel (`admin-veda-structure/`)
- **Stack:** React `18.3.1`, TypeScript `5.5.3`, Vite `5.4.2`, Tailwind CSS `3.4.1`, `recharts`, `@supabase/supabase-js` (dependency present; API client uses Axios).
- **Entry points:** `src/main.tsx` -> `src/App.tsx` (protected by `AuthContext` + `AdminLayout`).
- **Responsibilities:** Full CRUD + soft-delete Trash/Restore/Permanent-delete for 5 ritual disciplines (`Puja`, `Yagya`, `Japa`, `Path`, `Homa`) and their categories, `UpcomingPujas`, `HeroBanners`, `Bookings` (unified + legacy), `Astrologers`, and the Sacred Library (`Vedas`, `Mantras`, `Mantra-Stotras`, `Puranas`, `Upanishads`, `Blogs`, `Sections`, `Branches`).

### D. Deployment & Environment State (Observed at Audit Time)
- **Workflow & Script:** `.github/workflows/deploy-backend.yml` triggers on `push` to `main` (`backend/**`, `scripts/deploy-backend.sh`, `.github/workflows/deploy-backend.yml`) and `workflow_dispatch`, SSHing into `/var/www/veda-structure` on the Hostinger VPS and executing `scripts/deploy-backend.sh` via PM2 (`veda-backend`).
- **Pending uncommitted fixes on `feature-fix-server-issues`:** `.github/workflows/deploy-backend.yml` and `scripts/deploy-backend.sh` currently hold uncommitted fixes addressing the `refs/deploy/veda-backend-current` bootstrap deadlock that previously prevented PR #27 and PR #31 backend code from deploying to production.
- **Live Production Verification (`2026-12-08`):** `https://api.vedastructure.com/api/health` returns `200 OK`, while `POST /api/wishlist` (PR #31) and `GET /api/hero-banners/puja` (PR #27) return `404 Cannot POST /api/wishlist` and `404 Cannot GET /api/hero-banners/puja`, confirming the live VPS PM2 process is still running pre-PR #27 backend code.
