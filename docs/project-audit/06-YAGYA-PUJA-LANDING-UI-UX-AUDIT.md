# Veda Structure — Main Yagya & Puja Landing Page (`/yagya-puja`): Complete UI/UX & Visual Consistency Audit

**Audit Date:** December 21, 2026  
**Target Route:** `/yagya-puja`  
**Frontend Workspace:** `frontend-user1`  
**Audit Scope:** Read-only static source & architecture audit of the Main Yagya & Puja Umbrella Landing Page (`YagyaPujaLanding` and all `components/umbrella/*` sections, plus its interaction with `YagyaPujaLayout`, `YagyaPujaNavBar`, `Footer`, and `src/index.css`).

> **Scope Verification:** Zero source files, CSS files, Tailwind configs, routes, or backend files were modified. No live browser testing, Chrome launch, Playwright/Puppeteer automation, or deployment was executed. Visual judgments are derived strictly from source-code inspection of classes, layout geometry, color tokens, and media bindings; runtime pixel-rendering behaviors requiring future browser confirmation are explicitly marked.

---

## A. Executive Summary

The `/yagya-puja` umbrella landing page currently suffers from **fragmented visual identity, low section-to-section contrast, compressed multi-column card grids, micro-typography, and redundant content**, making the page feel visually flat and cramped compared with the modernized module landing pages (`PujaCatalogueListing`, `YagyaCatalogueListing`, `JapaCatalogueListing`).

Five structural root causes explain nearly all reported visual issues:

1. **Complete Bypass of Global `veda-*` Design Tokens:** Every component under `src/features/yagyaPuja/components/umbrella/` hardcodes legacy warm-amber hex values (`#fffaf0`, `#fffcf7`, `#fbf5e8`, `#eab12c`, `#c77722`, `#b36c1e`, `#ebdcc4`) instead of using the centralized tokens in `frontend-user1/src/index.css` (`--veda-primary: #FCA312`, `--veda-secondary: #FDC05D`, `--veda-background: #FFFFFF`, `--veda-surface-tint: #FFF8EB`, `--veda-text: #2B241D`, `--veda-muted: #685C4F`, `--veda-border: #EAD8B8`).
2. **Absence of True White vs. Cream Contrast Rhythm:** Eleven consecutive sections alternate between `#fffaf0` and `#fffcf7` (only ~2% RGB lightness difference), producing a monotonous cream/beige wash with **no pure `#FFFFFF` (`bg-veda-background`) sections** to frame cards or separate content bands.
3. **Over-Subdivided Grids (`lg:grid-cols-5` and `lg:grid-cols-6`) Inside a `1360px` Wrapper:** Five-column (`UmbrellaWhyVeda`) and six-column (`UmbrellaBookingProcess`) desktop grids activate at `1024px` (`lg:`), shrinking inner card content widths to **~121px** (`WhyVeda`) and **~108px** (`BookingProcess`) at `1024px`, and ~208px / ~167px even at `1360px`. Cards look thin, tall, and compressed.
4. **Hero Tailwind v4 Gradient Bug & Micro-Typography:** `UmbrellaHero.jsx` declares duplicate `via-*` color stops (`via-[#fffaf0]/84 via-[38%] via-[#fffaf0]/30 via-[58%]`) on the same element, causing CSS variable collision in Tailwind v4, while card metadata and body descriptions drop as low as `9.5px–12.5px`.
5. **Static/Asymmetric Catalogue Data, Redundant Sections, and Repeated Imagery:** `UmbrellaPopularServices` pairs `4` hardcoded static Pujas with `6` API-fetched Yagyas (unbalanced columns), `UmbrellaTrustStrip` and `UmbrellaWhyVeda` repeat the same 4 value pillars, 5 of 8 tiles in `UmbrellaPurposeDiscovery` link to the identical unfiltered `/yagya-puja/puja` URL, and `puja-kashi.webp.png` is reused across three separate sections on the same page.

---

## B. Current Implementation Architecture

### Route & Layout Hierarchy
- **Router Entry:** `frontend-user1/src/routes/AppRoutes.jsx` (lines 104–105) mounts `<Route path="/yagya-puja" element={<YagyaPujaLanding />} />` inside `<YagyaPujaLayout />`.
- **Layout Wrapper:** `frontend-user1/src/layouts/YagyaPujaLayout.jsx` (lines 12–27) renders:
  1. `<YagyaPujaNavBar />` (`sticky top-0 z-50`, two-row dedicated navigation + mega-menu)
  2. `<main className="min-h-[calc(100vh-160px)]"><Outlet /></main>` inside `div.min-h-screen.bg-[#fffaf0].text-[#2b241d]`
  3. `<Footer />` (`frontend-user1/src/components/layout/Footer.jsx`)

### Actual Section Render Order (`YagyaPujaLanding.jsx`)
Source: `frontend-user1/src/features/yagyaPuja/pages/YagyaPujaLanding.jsx` (lines 20–65)

| # | JSX Comment Label | Component | File Path |
|---|---|---|---|
| — | Page Wrapper | `YagyaPujaLanding` | `frontend-user1/src/features/yagyaPuja/pages/YagyaPujaLanding.jsx` |
| 1 | `HERO SECTION` | `UmbrellaHero` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaHero.jsx` |
| 2 | `SECTION 3: TRUST STRIP` | `UmbrellaTrustStrip` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaTrustStrip.jsx` |
| 3 | `SECTION 4: CHOOSE THE RITUAL...` | `UmbrellaRitualCategories` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaRitualCategories.jsx` |
| 4 | `SECTION 5: POPULAR PUJA + POPULAR YAGYA` | `UmbrellaPopularServices` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaPopularServices.jsx` |
| 5 | `SECTION 6: PURPOSE-BASED DISCOVERY` | `UmbrellaPurposeDiscovery` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaPurposeDiscovery.jsx` |
| 6 | `SECTION 7: WHY VEDA STRUCTURE` | `UmbrellaWhyVeda` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaWhyVeda.jsx` |
| 7 | `SECTION 8: FROM BOOKING TO SANKALP` | `UmbrellaBookingProcess` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaBookingProcess.jsx` |
| 8 | `SECTION 9: FEATURED KASHI RITUAL` | `UmbrellaFeaturedKashiRitual` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaFeaturedKashiRitual.jsx` |
| 9 | `SECTION 10: PERFORMED IN THE SACRED LAND OF KASHI` | `UmbrellaKashiStory` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaKashiStory.jsx` |
| 10 | `SECTION 11: RITUAL GALLERY` | `UmbrellaGallery` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaGallery.jsx` |
| 11 | `SECTION 13: FAQ` | `UmbrellaFaq` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaFaq.jsx` |
| 12 | `SECTION 14: FINAL CTA` | `UmbrellaFinalCta` | `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaFinalCta.jsx` |

**Dead / Orphaned File Found:**
- `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaTrustBar.jsx` ("SECTION 1: TOP TRUST BAR") exists in the directory but is **not imported anywhere** in `YagyaPujaLanding.jsx` or across `src/`. (Section numbers 1, 2, 12 in component comments reflect earlier removals/renumbering.)

---

## C. Global Design System Findings

### 1. Tailwind v4 vs. Legacy `tailwind.config.js` Conflict
- `frontend-user1/package.json` uses `"@tailwindcss/vite": "^4.3.3"` and `"tailwindcss": "^4.3.3"`, and `frontend-user1/src/index.css` (line 3) uses `@import "tailwindcss";` with `@theme inline` (lines 28–44).
- **Authoritative CSS Tokens (`src/index.css` lines 5–26):**
  - `--veda-primary: #FCA312` (orange-gold primary)
  - `--veda-secondary: #FDC05D` (soft gold secondary)
  - `--veda-background: #FFFFFF` (pure white canvas)
  - `--veda-surface: #FFFFFF` (card surface)
  - `--veda-surface-tint: #FFF8EB` (warm cream/ivory alternate surface)
  - `--veda-text: #2B241D` (deep warm espresso text)
  - `--veda-muted: #685C4F` (secondary readable brown-grey)
  - `--veda-border: #EAD8B8` (warm gold-beige border)
  - `--veda-primary-hover: #E9950B`
- **Stale File:** `frontend-user1/tailwind.config.js` (lines 10–15) still lists an obsolete v3 palette (`"veda-primary": "#ffb357"`, `"veda-background": "#fff2d5"`, `"veda-text": "#171717"`, `"veda-muted": "#6f665b"`), which conflicts with `src/index.css` in documentation/IDE hints.
- **Global `body` Override (`src/index.css` lines 265–273):** `body` hardcodes `background: #fffdfa; color: #241c15;` while the token-based declarations are commented out on lines 275–280.

### 2. Zero Adoption of `veda-*` Tokens Across `/yagya-puja`
Every single file for `/yagya-puja` (`YagyaPujaLayout`, `YagyaPujaLanding`, and all 12 `Umbrella*` components) ignores `bg-veda-background`, `bg-veda-surface-tint`, `text-veda-primary`, `text-veda-text`, `text-veda-muted`, and `border-veda-border`. Instead, components introduce **at least 22 hardcoded hex colors**, creating four incompatible sub-palettes on one page:

| Role | Established `index.css` Token | Hardcoded Values Used in `/yagya-puja` | Impact |
|---|---|---|---|
| **Primary CTA / Active Fill** | `--veda-primary: #FCA312` | `#eab12c` (gold-mustard) & `#dda018` (`UmbrellaHero`, `UmbrellaFeaturedKashiRitual`, `UmbrellaKashiStory`, `UmbrellaGallery`, `UmbrellaFaq`, `UmbrellaFinalCta`); `#D99426`–`#C98218` in `YagyaPujaNavBar` | Buttons look dull mustard/ochre compared with `#FCA312` buttons on Puja/Yagya/Japa pages. |
| **Heading / Eyebrow Accent** | `--veda-primary` (`#FCA312`) / `--veda-primary-hover` (`#E9950B`) | `#c77722` (burnt rust-orange) & `#b36c1e` / `#8e4f0d` (bronze-brown) | Headings use rust `#c77722` while buttons right next to them use mustard `#eab12c`, visually clashing. |
| **Page / Section Canvas** | `--veda-background: #FFFFFF` & `--veda-surface-tint: #FFF8EB` | `#fffaf0` (`YagyaPujaLayout`, `YagyaPujaLanding`, odd sections) & `#fffcf7` (even sections) | `#fffaf0` vs `#fffcf7` are nearly indistinguishable (`~2%` luminance difference); zero `#FFFFFF` contrast sections exist. |
| **Card Surfaces & Borders** | `--veda-surface: #FFFFFF` / `--veda-surface-tint: #FFF8EB` & `--veda-border: #EAD8B8` | `#fffcf7`, `#fffdfa`, `#fbf6eb`, `#fbf5e8`, `#f5ebd7`, `#f8edd8`; borders `#ebdcc4`, `#ead8b8`, `#f0e2cc`, `#f0e2cd`, `#dcc5a7` | Card surfaces (`#fbf6eb`) look muddy against `#fffaf0` / `#fffcf7` backgrounds instead of crisp `#FFFFFF` cards on `#FFF8EB` (or `#FFF8EB` cards on `#FFFFFF`). |
| **Body & Muted Text** | `--veda-text: #2B241D` & `--veda-muted: #685C4F` | `#45372a`, `#473a2e`, `#5c4e3f`, `#65584a`, `#685c4f`, `#827464` | `#827464` on `#fbf5e8` (`UmbrellaFeaturedKashiRitual:71`) drops contrast noticeably for `11px` uppercase text. |

### 3. Contrast & Color Accessibility Check
- Note on `--veda-primary` (`#FCA312`): On `#FFFFFF` or `#FFF8EB`, `#FCA312` has moderate contrast (~2.1:1) — it works well for **large serif display heading highlights (`30px–48px`)**, **button fills with dark `#2B241D` text** (excellent >8:1 contrast), borders, and icons, whereas **small `11px–13px` eyebrow labels and inline links** need a deeper accessible gold/amber (`#9A5804` / `#8A4B08` / `--veda-primary-hover` `#B4690E` or `#E9950B` with bold weight), matching how `Footer.jsx` (`#8A4B08`) and `UmbrellaHero` (`#8e4f0d`) handle small text safely.

---

## D. Section-by-Section Findings

### Header-to-Hero Transition (`YagyaPujaNavBar.jsx`)
- **Current Implementation:** `frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx` (lines 474–485) renders a sticky two-row bar (`bg-[#FFFCF7]/95 backdrop-blur-md border-b border-[#EBDCC2]`), height `76px`/`84px` (Row 1) + desktop category tab row. Container width is `max-w-[1536px]`, wider than the `1360px` body sections below it.
- **Observed Problem & Impact:** Header uses `#D99426`–`#C98218` gradients on its Search button and `#FFFCF7` backdrop, flowing into a hero with `#fffaf0` gradient edge (`#fffaf0` vs `#FFFCF7` seam) and mismatched `1536px` vs `1360px` alignment.
- **Recommended Improvement:** Do not modify `YagyaPujaNavBar.jsx` in the `/yagya-puja` redesign unless later approved globally; instead ensure the Hero top edge and alignment cleanly complement the sticky header height without cramped top padding.

---

### 1. Hero Section (`UmbrellaHero.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaHero.jsx` (lines 17–159)
- **Current Implementation:** Full-bleed background div (`min-h-[520px] sm:min-h-[540px] lg:min-h-[560px]`) using `puja-kashi.webp.png`, overlaid with a directional gradient (`line 39`), golden blur orb (`line 45`), left-aligned single editorial column (`max-w-[650px]`), `h1` (`36px–54px`), serif subheading, two pill CTAs (`Book Your Puja` + `Explore Puja & Yagya`), and a 4-item trust strip line.
- **Observed Problems & Root Causes:**
  1. **Broken Multi-Stop Gradient (`line 39`):** Class string contains `from-[#fffaf0]/94 via-[#fffaf0]/84 via-[38%] via-[#fffaf0]/30 via-[58%] to-transparent to-[78%]`. In Tailwind CSS v4, repeating `via-*` and `via-[*%]` overwrites `--tw-gradient-via` and `--tw-gradient-via-position` with the last utility (`via-[#fffaf0]/30` at `58%`), stripping out the `84%` mid-stop at `38%`! On desktop, text over the middle of the hero loses its intended protective scrim; on tablet/mobile (`max-lg`), the top-to-bottom overlay drops to `/40` over busy temple scenery. *(Requires browser inspection to verify exact pixel alpha transition.)*
  2. **Same Image Reused 3 Times (`line 10`):** Uses `puja-kashi.webp.png`, which reappears identically in `UmbrellaKashiStory` and `UmbrellaFinalCta`.
  3. **Font Mixing in Hero Lead (`line 76`):** Uses `font-serif` (`Cormorant Garamond`) for a 27-word descriptive paragraph at `16.5px`/`18px`. At small-medium body sizes with `font-medium`, Cormorant Garamond has high stroke contrast and thin hairlines over a translucent photographic backdrop, hurting readability compared to clean `Manrope` (`font-sans`).
  4. **Button Color & Primary Link Mismatch (`lines 85–95`):** Primary CTA uses mustard `#eab12c` instead of `#FCA312` (`bg-veda-primary`), and links directly to `/yagya-puja/puja` (bypassing Yagya/Japa/Path/Homa on an umbrella page!).
  5. **Background Position Shift (`line 32`):** `bg-[center_right_15%]` / `lg:bg-[center_right_10%]` are invalid Tailwind arbitrary `background-position` syntax with underscores (`center right 15%` isn't a valid CSS keyword pair in standard `bg-[...]` unless `right_10%_center`), potentially falling back to browser default positioning on non-standard engines.
- **UX Impact:** Weak, low-contrast first viewport with muddy ochre CTA and diluted value proposition that funnels umbrella visitors straight into only Regular Puja.
- **Recommended Improvement:** Replace the broken gradient with a clean 2/3-stop inline/CSS linear gradient over `#FFFFFF`/`#FFF8EB` (or adopt a split hero / high-contrast atmospheric composition matching modernized pages), switch paragraph to `font-sans` (`15.5px–17px` `text-veda-text`), unify CTA to `bg-veda-primary` (`#FCA312`), route primary CTA intentionally (e.g., scroll to Ritual Streams or primary booking hub), and use distinct Kashi hero artwork not duplicated below.

---

### 2. Trust Strip (`UmbrellaTrustStrip.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaTrustStrip.jsx` (lines 7–62)
- **Current Implementation:** Compact 4-column bar (`grid-cols-2 lg:grid-cols-4`, `py-6 sm:py-7`, `bg-[#fffcf7]`) with circular icon badges (`Kashi`, `Vedic Method`, `Acharyas`, `Updates`).
- **Observed Problems & Root Causes:**
  1. **Direct Duplication with `UmbrellaWhyVeda`:** All 4 items (`Kashi`, `Vedic Method`, `Acharyas`, `Updates`) are repeated verbatim in `UmbrellaWhyVeda` (`Kashi`, `Vedic Process`, `Experienced Acharyas`, `Proof`) three sections lower.
  2. **Tiny Typography (`lines 46–51`):** `h3` is `14px`/`15px` serif and subtitle is `11.5px`/`12px` muted `#65584a`, looking visually weak immediately beneath the Hero.
  3. **Minimal Surface Separation:** `#fffcf7` against Hero's `#fffaf0` makes it look like an unstyled continuation rather than a crisp band.
- **UX Impact:** Visitors see the same four generic claims thrice (Hero trust line -> Trust Strip -> Why Veda Structure).
- **Recommended Improvement:** Either elevate `UmbrellaTrustStrip` onto a crisp `#FFFFFF` surface with larger, scannable metrics/pillars and **differentiate** `UmbrellaWhyVeda` into concrete proof/standards (or merge/remove duplication so each section communicates distinct value).

---

### 3. Ritual Category Discovery (`UmbrellaRitualCategories.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaRitualCategories.jsx` (lines 12–217)
- **Current Implementation:** Centered header + `grid gap-6 sm:grid-cols-2 lg:grid-cols-4` displaying 4 cards: `Puja`, `Yagya`, `Homa / Havan`, and `Japa / Path`.
- **Observed Problems & Root Causes:**
  1. **Compressed Dual-Stream 4th Card (`lines 164–209`):** Because `lg:grid-cols-4` only allows 4 cards while Veda Structure has **5 core database ritual modules** (`Puja`, `Yagya`, `Homa`, `Japa`, `Path`) plus `Special Puja` / `Puja in Kashi`, Card 4 mashes `Japa` and `Path` into one card with two tiny `12.5px` split footer links separated by a dot (`Explore Japa • Explore Path`).
  2. **Only the Footer Link Is Clickable:** Unlike whole-card affordance (`Link` wrapper in `UmbrellaPurposeDiscovery`), the card wrapper (`line 44`) is a `<div className="group ...">` with `hover:-translate-y-1`, while ONLY the small `Explore Puja` `<Link>` in the footer is clickable! Clicking the image, title, or card body does nothing despite hover-lift animation!
  3. **Tiny Image & Heavy Internal Padding:** `h-44` (`176px`) image inside `p-5` (`20px` card padding) leaves `250px–270px` text below it, and at `1024px` (`lg:grid-cols-4`), cards narrow to `~206px` total width (`~166px` content width).
  4. **Duplicate Image Asset (`line 3`):** `pujaRudrabhishekImg` also appears in `UmbrellaPopularServices` and `UmbrellaFeaturedKashiRitual`.
- **UX Impact:** Misleading hover-lift on non-clickable card body; cramped 4-across layout; `Japa` and `Path` feel like second-class citizens bundled together.
- **Recommended Improvement:** Give each ritual its own first-class card (`Puja`, `Yagya`, `Japa`, `Path`, `Homa / Havan`, and optionally `Special Puja` as a clean **3-column x 2-row** `lg:grid-cols-3` grid matching the modernized `PujaKashiSection` 6-card 3x2 pattern!). Make each card fully clickable with a consistent `aspect-[16/10]` full-bleed edge image, crisp `bg-white` surface on `bg-veda-surface-tint`, and clear single CTA.

---

### 4. Popular Puja & Yagya Services (`UmbrellaPopularServices.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaPopularServices.jsx` (lines 1–211)
- **Current Implementation:** Two-column panel (`lg:grid-cols-2`), Left panel (`Popular Puja` from static `PUJA_CATALOGUE_LIST.slice(0, 4)`), Right panel (`Popular Yagya` initialized from `YAGYA_CATALOGUE_LIST.slice(0, 6)` and overwritten by `yagyaCatalogueService.getYagyaServices({ isFeatured: true, limit: 6 })`).
- **Observed Problems & Root Causes:**
  1. **Asymmetric 4 vs. 6 Column Height (`lines 14 & 18`):** Left panel always renders **4** Puja items while Right panel renders **6** Yagya items (note line 157 comment says `List of 4 Compact Yagya Items`, proving a partial edit caused mismatched column heights and large blank space under Popular Puja!).
  2. **Hardcoded Static Puja Data (`line 14`):** Puja prices/items come from static `PUJA_CATALOGUE_LIST` instead of `pujaCatalogueService.getPujaServices({ isFeatured: true, limit: ... })`, risking price/slug drift from live database records.
  3. **Squeezed Horizontal Row Geometry (`lines 89–129`):** Nested box-inside-box (`bg-[#fbf5e8]/60 p-6 sm:p-8` outer panel -> `rounded-2xl p-4` inner cards) leaves tight horizontal space. At `1024px–1280px`, `truncate` on `h4` (`line 111`) and `line-clamp-1` on `p` (`line 115`) clip ceremony titles and descriptions after just a few words, paired with a tiny `h-20 sm:w-24` (`80px x 96px`) thumbnail.
  4. **Ignored Ritual Streams (`Japa`, `Path`, `Homa`):** Only Puja and Yagya are showcased here.
  5. **Test Coupling Note:** `frontend-user1/src/features/yagyaPuja/tests/testYagyaCustomerPhase2A.cjs` (lines 64–96) asserts `slice(0, 6)` and `to="/yagya-puja/yagya"` + `"View All Yagya"` inside `UmbrellaPopularServices.jsx`.
- **UX Impact:** Lopsided two-column block, truncated ceremony names, stale static Puja data, and nested card clutter.
- **Recommended Improvement:** Replace the lopsided 2-panel nested box with balanced equal-count rows (`4` vs `4` or `6` vs `6` — or tabbed/split showcase reusing `PujaServiceCard` / `YagyaServiceCard`-grade clean portrait cards, minding `testYagyaCustomerPhase2A.cjs` assertions), fetch live featured Pujas via `pujaCatalogueService` alongside Yagya with loading skeleton/fallback, and stop truncating titles to 1 line.

---

### 5. Purpose-Based Discovery (`UmbrellaPurposeDiscovery.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaPurposeDiscovery.jsx` (lines 8–136)
- **Current Implementation:** `grid gap-5 sm:grid-cols-2 lg:grid-cols-4` displaying 8 life-intention tiles (`bg-[#fbf6eb]`, `p-5`).
- **Observed Problems & Root Causes:**
  1. **Dead/Non-Specific Routing (`lines 15–64`):** 5 of the 8 tiles (`Marriage & Relationships`, `Wealth & Prosperity`, `Protection & Peace`, `Education & Career`, `Family & Children`) link to the **exact same generic URL `/yagya-puja/puja`** with no `?purpose=` query parameter or category slug; the other 3 only point to `/yagya-puja/homa`, `/yagya-puja/yagya`, `/yagya-puja/japa`.
  2. **Small, Low-Contrast Micro-Copy (`lines 110–120`):** `10px` uppercase tagline, `18px` heading, `12.5px` body text on `#fbf6eb` background with `#f5ebd7` icon circle.
  3. **Dense 8-Tile Uniform Wall:** All 8 cards look identical (circular icon + tagline + title + 2 lines + `Explore Rituals ->`), creating visual fatigue right below two dense card sections.
- **UX Impact:** Selecting an explicit life problem drops the user onto a generic landing page without filtering or showing matching services.
- **Recommended Improvement:** Wire intention cards to filtered routes (e.g., `/yagya-puja/puja/all-services?purpose=...` or real category slugs where verified), switch section background to white (`bg-veda-background`) or cards to white (`bg-veda-surface`) on cream (`bg-veda-surface-tint`), increase body copy to `13.5px–14px`, and tighten copy density.

---

### 6. Why Choose Veda Structure (`UmbrellaWhyVeda.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaWhyVeda.jsx` (lines 7–113)
- **Current Implementation:** `grid gap-5 sm:grid-cols-2 lg:grid-cols-5` inside `max-w-[1360px]` (`bg-[#fffcf7]`), each card `bg-[#fbf6eb] p-6`.
- **Observed Problems & Root Causes:**
  1. **Severe Width Compression (`lg:grid-cols-5`):** At `1024px` (`lg`), 5 columns with `gap-5` (`4 * 20px = 80px`) and `px-12` (`96px`) leave `169.6px` per card; subtracting `p-6` (`48px` horizontal padding) leaves only **~121.6px** for text! Even at `1360px`, inner text width is only **~208px**. Words wrap every 2–3 words, inflating vertical card height.
  2. **Tablet Orphan Card (`sm:grid-cols-2`):** 5 cards across 2 columns produce 2 full rows + **1 lonely orphan card** spanning half width on row 3 (`640px–1023px`).
  3. **Content Overlap with Section 2:** Repeats the 4 items from `UmbrellaTrustStrip` (`Kashi`, `Vedic Process`, `Experienced Acharyas`, `Proof`), adding only `Transparency`.
  4. **Micro Typography (`lines 92–102`):** `9.5px` uppercase subtitle and `12.5px` description.
- **UX Impact:** Worst card compression on the page; narrow tall strips feel broken on laptop widths and redundant after the Trust Strip.
- **Recommended Improvement:** Consolidate to **4 balanced pillars (`sm:grid-cols-2 lg:grid-cols-4`)** OR **6 cards in `lg:grid-cols-3`**, OR an asymmetric **2-column editorial split (featured visual left + stacked pillar cards right)** matching Veda Structure's redesigned `PujaSignificanceSection` / `YagyaWhyChooseKashiSection` pattern, eliminating tablet orphans and tiny column widths.

---

### 7. Booking & Sankalp Workflow (`UmbrellaBookingProcess.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaBookingProcess.jsx` (lines 7–110)
- **Current Implementation:** `grid gap-4 sm:grid-cols-2 lg:grid-cols-6` rendering 6 step cards (`bg-[#fffcf7] p-5`).
- **Observed Problems & Root Causes:**
  1. **Extreme 6-Column Compression (`line 75`):** `lg:grid-cols-6` inside `max-w-[1360px]` yields **~207px card width (`~167px` inner text width)** at desktop `1360px+` and **~141px card width (`~101px` inner text width)** at `1024px`! A `16.5px` heading like `"Sankalp Preparation"` wraps awkwardly, and `12px` body text stretches into 5–6 tiny lines.
  2. **Disconnected Static Boxes:** Unlike `PujaWorkflowSection` (zig-zag connected SVG path) or `YagyaPerformanceSection` (3x2 grid with stage connectors), these 6 cards lack visual progression lines or step connectors—they look identical to the cards in Section 6 (`UmbrellaWhyVeda`) right above them!
- **UX Impact:** Repeating row of tiny rounded cream cards causes severe card monotony and cramped readability.
- **Recommended Improvement:** Switch from `lg:grid-cols-6` to a **3-column × 2-row (`md:grid-cols-2 lg:grid-cols-3`)** connected journey (or horizontal timeline strip with directional connectors at `xl` only), bumping body text to `13.5px–14px` and differentiating visual structure from the surrounding card grids.

---

### 8. Featured Kashi Ritual (`UmbrellaFeaturedKashiRitual.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaFeaturedKashiRitual.jsx` (lines 10–96)
- **Current Implementation:** Full-width banner card (`rounded-[24px] bg-[#fbf5e8]`) with `lg:grid-cols-12`: 5-col left image (`PUJA_CATALOGUE_LIST` `rudrabhishek-puja`), 7-col right copy + price + `Book Now` CTA.
- **Observed Problems & Root Causes:**
  1. **Hardcoded Seasonal Heading Mismatch (`line 45`):** Title is hardcoded `"Mahashivratri Special Rudrabhishek"` even though `featured` pulls `"rudrabhishek-puja"` (`"Sacred Rudrabhishek Puja"`), presenting a year-round catalog Puja as a festival-specific Mahashivratri event and duplicating `pujaRudrabhishekImg` for a 3rd time.
  2. **CTA Misalignment (`line 79–85`):** Button says `"Book Now"` while linking to the details page `/yagya-puja/puja/rudrabhishek-puja` (same target as card 1 in `UmbrellaPopularServices`), and uses `#eab12c`.
  3. **Low-Contrast Label (`line 71`):** `text-[#827464]` (`11px`) on `#fbf5e8` is faint.
- **UX Impact:** Seasonal discrepancy undermines trust; repeats the exact same Puja already shown in `UmbrellaPopularServices` and `UmbrellaRitualCategories`.
- **Recommended Improvement:** Pull live featured service data or showcase a genuinely distinct flagship offering (or Upcoming Special Puja / Kashi Maha Yagya) with `service.name`, honest label (`"View Ceremony Details"` or direct booking), `bg-veda-surface` (`#FFFFFF`) card contrast on `bg-veda-surface-tint`, and `bg-veda-primary` CTA.

---

### 9. Kashi Story (`UmbrellaKashiStory.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaKashiStory.jsx` (lines 9–96)
- **Current Implementation:** 2-column split (`lg:grid-cols-12`: 6-col image with dark caption overlay + 6-col copy with 3 bullets + `Explore Puja in Kashi` button -> `/yagya-puja/puja`).
- **Observed Problems & Root Causes:**
  1. **Duplicate Hero Image (`line 3`):** Reuses the exact `puja-kashi.webp.png` photo already featured in the Hero.
  2. **Button Destination Mismatch (`line 81`):** `"Explore Puja in Kashi"` links to `/yagya-puja/puja`, even though `/yagya-puja/kashi` exists as a registered route in `AppRoutes.jsx` (line 142) and `YagyaPujaNavBar.jsx` (line 82)!
  3. **Minor Copy Defect (`line 59`):** Contains a literal phrasing typo: `"within reachable reach of every devotee worldwide"`.
- **UX Impact:** Visual repetition of the hero banner photo; awkward prose; Kashi CTA ignores the dedicated `/yagya-puja/kashi` route.
- **Recommended Improvement:** Swap in a distinct Varanasi ghat/temple photograph, fix copy (`"within easy reach..."`), style CTA with `bg-veda-primary`, and review routing between `/yagya-puja/kashi` vs `/yagya-puja/puja`.

---

### 10. Ritual Gallery (`UmbrellaGallery.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaGallery.jsx` (lines 15–142)
- **Current Implementation:** Category filter pills (`All Moments`, `Puja Setup`, `Yagya & Havan`, `Acharyas`, `Sankalp`, `Prasadam`) filtering 6 static image tiles in `sm:grid-cols-2 lg:grid-cols-3`.
- **Observed Problems & Root Causes:**
  1. **Broken Filter Proportions (`lines 66–68, 110`):** Out of 6 items, `yagya`, `acharya`, `sankalp`, and `prasad` each contain **only 1 item**. Clicking any of those 4 tabs collapses a 3-column grid into **1 lone card on the left with 66% empty whitespace on the right**!
  2. **Hardcoded Assets & Accessibility:** Uses `key={idx}` (`line 113`) during filtered re-renders (risking stale image DOM transitions) and omits `aria-pressed` on filter buttons (`line 94`). Active tab uses `#eab12c`.
- **UX Impact:** Clicking 4 out of 5 specific filter tabs makes the gallery look broken/empty.
- **Recommended Improvement:** Either populate 3 images per filter category (or consolidate tabs to `All`, `Puja & Temples`, `Yagya & Agni`, `Sankalp & Prasad` with 2–3 images each, or dynamically adjust grid columns based on `filteredItems.length`), use `item.title` as React `key`, and add `aria-pressed`.

---

### 11. FAQ Section (`UmbrellaFaq.jsx`)
- **File:** `frontend-user1/src/features/yagyaPuja/components/umbrella/UmbrellaFaq.jsx` (lines 8–121)
- **Current Implementation:** Accordion of 8 Q&As inside `max-w-[1000px]`, `bg-[#fffaf0]`, items `bg-[#fffcf7]`.
- **Observed Problems & Root Causes:**
  1. **Low Contrast Between Page and Card (`line 55 vs line 88`):** `#fffcf7` accordion items on `#fffaf0` background nearly blend together.
  2. **Missing ARIA Accordion Attributes (`lines 90–111`):** `<button>` lacks `aria-expanded={isOpen}` and `aria-controls`; answer panel lacks `id` / `role="region"`.
  3. **Container Width Jump:** Uses `max-w-[1000px]` while every surrounding section uses `max-w-[1360px]`. (Appropriately narrower for reading width, though `1280px` page container + `max-w-[880px]`–`960px` inner reading measure should feel intentional.)
- **UX Impact:** Muted visual contrast and suboptimal screen-reader semantics.
- **Recommended Improvement:** Place `bg-white` (`bg-veda-surface`) FAQ cards on `bg-veda-surface-tint` (`#FFF8EB`) or bordered `#FFF8EB`/white cards on `bg-veda-background` (`#FFFFFF`), add proper `aria-expanded` / `aria-controls`, and style open chevron ring with `bg-veda-primary text-veda-text`.

---

### 12. Final CTA (`UmbrellaFinalCta.jsx`) & Footer Transition (`Footer.jsx`)
- **Files:** `UmbrellaFinalCta.jsx` (lines 9–63) & `Footer.jsx` (lines 180–185)
- **Current Implementation:** Full-width dark section (`bg-[#24170d]` + `#160d06` gradient + `puja-kashi.webp.png` at `opacity-30`) with `"Choose Your Ritual"`, `"Explore Rituals"` (`#eab12c` -> `/yagya-puja/puja`), and `"Talk to a Vedic Advisor"` (`-> /astrologers`), followed immediately by `<Footer className="border-t border-veda-border bg-veda-surface-tint ...">`.
- **Observed Problems & Root Causes:**
  1. **Visual Disconnect with Design Palette & Footer:** After 11 pale-cream sections, the dark brown `#24170d` block creates a heavy dark rectangle right before a light `#FFF8EB` (`bg-veda-surface-tint`) footer (`border-t border-veda-border`). (Note: `PujaFinalCta` uses a similar dark `#18110b` treatment, though `PujaServiceDetails` recently moved to a refined light ivory overlay banner—either pattern should consciously avoid feeling jarring or reusing the Hero image a 3rd time.)
  2. **Narrow Primary CTA Link (`line 43`):** `"Explore Rituals"` routes strictly to `/yagya-puja/puja` instead of linking back to `#ritual-categories` or an umbrella chooser, ignoring Yagya/Japa/Path/Homa visitors.
- **UX Impact:** Abrupt light-to-dark-to-light contrast cliff at the page bottom and a misleadingly narrow "Explore Rituals" link.
- **Recommended Improvement:** Use an atmospheric warm ivory or refined deep-warm banner with distinct imagery (not `puja-kashi.webp.png` again), align CTAs to `bg-veda-primary` (`#FCA312`), link `"Explore Rituals"` to `#ritual-categories` (or offer quick ritual links), and ensure a clean border/tonal transition into `Footer` (`bg-veda-surface-tint`).

---

## E. Card and Grid Findings

| Component | Current Grid (`lg:`) | Effective Max Inner Content Width (`@1024px` / `@1360px`) | Root Cause of Compression |
|---|---|---|---|
| `UmbrellaRitualCategories` | `lg:grid-cols-4` | `~166px` / `~260px` | 4-across with `p-5`; 4th card splits two CTAs (`Japa` + `Path`) horizontally inside a tight footer. |
| `UmbrellaPopularServices` | `lg:grid-cols-2` nested rows | Nested `p-8` + `p-4` + `w-24` img | Nested cards shrink title/desc column (`truncate` + `line-clamp-1`); 4 Pujas vs 6 Yagyas breaks row parity. |
| `UmbrellaPurposeDiscovery` | `lg:grid-cols-4` (8 cards) | `~170px` / `~265px` | Dense 4x2 grid of identical icon boxes with `10px`/`12.5px` copy. |
| `UmbrellaWhyVeda` | `lg:grid-cols-5` (5 cards) | **`~121px` / `~208px`** | **Critical:** 5 columns starting at `1024px` + `p-6` forces excessive wrapping; `sm:grid-cols-2` leaves 1 orphan card. |
| `UmbrellaBookingProcess` | `lg:grid-cols-6` (6 cards) | **`~101px` / `~167px`** | **Critical:** 6 columns starting at `1024px` + `p-5` turns step cards into narrow vertical strips. |
| `UmbrellaGallery` | `lg:grid-cols-3` | `~290px` / `~420px` | Grid breaks visually when single-item filter tabs render 1 card across 3 columns. |

*(Computed from container padding `px-12` (`96px` total), grid `gap-*`, and card `p-*` at `1024px` and `1360px` viewports; exact rendered widths should be confirmed in browser QA after redesign.)*

**Pattern Overuse Diagnosis:** Sections 3, 5, 6, and 7 **all** rely on uniform cream rounded-`[20px]` cards (`border-[#ead8b8]` + circle icon + tiny uppercase label + serif title + small text). Four consecutive card grids without varied editorial pacing (split layouts, clean horizontal strips, number anchors, pure white cards on tinted ground) cause visual monotony.

---

## F. Typography and Spacing Findings

### 1. Typography & Readability Issues

1. **Micro-Text Proliferation:**
   - `9.5px`: `UmbrellaWhyVeda` (`line 92`)
   - `10px`: `UmbrellaRitualCategories` (`lines 54, 94, 134, 174`), `UmbrellaPopularServices` (`lines 69, 140`), `UmbrellaPurposeDiscovery` (`line 110`), `UmbrellaKashiStory` (`line 32`), `UmbrellaFeaturedKashiRitual` (`line 30`)
   - `11px–12.5px`: Descriptions in `UmbrellaTrustStrip` (`11.5px–12px`), `UmbrellaBookingProcess` (`12px`), `UmbrellaWhyVeda` (`12.5px`), `UmbrellaPurposeDiscovery` (`12.5px`), `UmbrellaPopularServices` (`12.5px`).
2. **Hero Serif Paragraph:** `UmbrellaHero.jsx` (`line 76`) applies `font-serif` (`Cormorant Garamond`) to body copy while every other section uses `font-sans` (`Manrope`) for section leads and body paragraphs.
3. **Recommended Coherent Scale (Preserving `Cormorant Garamond` + `Manrope`):**
   - **Hero `h1`:** `text-[34px] sm:text-[44px] lg:text-[52px]` (`Cormorant Garamond`, `font-semibold`, `leading-[1.08]`)
   - **Section `h2`:** `text-[28px] sm:text-[34px] lg:text-[40px]` (`Cormorant Garamond`, `font-semibold`)
   - **Card `h3`:** `text-[19px] sm:text-[21px]` (`Cormorant Garamond`, `font-bold`)
   - **Eyebrows:** Minimum `11px–11.5px` (`font-sans font-bold uppercase tracking-[0.2em]`), deep bronze `#8A4B08` or `--veda-primary-hover` `#B4690E` for >4.5:1 contrast.
   - **Section Lead Copy:** `15px–16px` (`font-sans text-veda-muted leading-relaxed`, max-width `680px–720px`).
   - **Card Body Copy:** Minimum **`13.5px–14px`** (`font-sans text-veda-muted leading-relaxed`). Eliminate `< 12px` body descriptions.

---

### 2. Layout, Spacing and Visual Rhythm Audit

1. **Container Width Discrepancy:**
   - `YagyaPujaNavBar`: `max-w-[1536px]`
   - `YagyaPujaLanding` sections: `max-w-[1360px]` (except `UmbrellaFaq` at `max-w-[1000px]` and `UmbrellaFinalCta` at `max-w-[840px]`)
   - Modernized `PujaCatalogueListing` / `PujaAboutSection` / `PujaFinalCta`: standardized on **`max-w-[1280px]`** (`px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20 xl:px-12`).
   - Using `1280px` (or keeping `1280px` max content width with `880px–960px` for text-only FAQ) aligns `/yagya-puja` directly with all other redesigned module landing pages and prevents wide-screen horizontal sprawl.
2. **Broken Alternating Surface Rhythm:**
   - Currently: `#fffaf0` -> `#fffcf7` -> `#fffaf0` -> `#fffcf7` -> ... -> `#24170d` -> `#FFF8EB` (Footer).
   - Because `#fffaf0` and `#fffcf7` look almost identical, horizontal `border-b border-[#ebdcc4]` rules do all the work of separating 11 cream bands.
3. **Recommended Alternating Rhythm (`bg-veda-background` `#FFFFFF` vs. `bg-veda-surface-tint` `#FFF8EB`):**
   - Crisp alternation lets `#FFFFFF` sections showcase soft cream/bordered cards (`bg-veda-surface-tint`), and `#FFF8EB` sections showcase pure white elevated cards (`bg-veda-surface` / `#FFFFFF`), instantly doubling depth and legibility without dark shadows or heavy borders.

---

## G. Responsive Source Audit (Desktop / Tablet / Mobile Risks)

*Based strictly on Tailwind responsive breakpoint inspection (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`):*

| Viewport | Identified Source-Level Risk | File & Line Reference |
|---|---|---|
| **Laptop (`1024px–1279px`)** | `lg:grid-cols-5` and `lg:grid-cols-6` fire at `1024px`, compressing cards to ~`121px` / `101px` inner text widths. | `UmbrellaWhyVeda.jsx:74`, `UmbrellaBookingProcess.jsx:75` |
| **Laptop (`1024px–1279px`)** | `UmbrellaHero` invalid arbitrary background position `lg:bg-[center_right_10%]`; multi-stop `via-*` override breaks left-to-mid readability scrim. | `UmbrellaHero.jsx:32, 39` |
| **Tablet (`640px–1023px`)** | `sm:grid-cols-2` on 5-item `UmbrellaWhyVeda` creates 2 full rows + **1 awkward half-width orphan card** in row 3. | `UmbrellaWhyVeda.jsx:74` |
| **Tablet (`640px–1023px`)** | `UmbrellaRitualCategories` (`sm:grid-cols-2`) pairs single-link cards with dual-link Card 4 (`Explore Japa • Explore Path`), misaligning CTA footers if Card 4 wraps links. | `UmbrellaRitualCategories.jsx:192` |
| **Mobile (`< 640px`)** | `UmbrellaPopularServices` stacks `h-20 w-full` (`80px` tall landscape strip) above content for 10 vertical items (4 Pujas + 6 Yagyas), creating excessive scroll fatigue (~2,000px+ mobile height for one section!). | `UmbrellaPopularServices.jsx:88–202` |
| **Mobile (`< 640px`)** | `UmbrellaHero` `min-h-[520px]` with `max-lg:from-[#fffaf0]/96 max-lg:to-[#fffaf0]/40` washes out bottom photo behind 4 wrapped trust chips + 2 CTA buttons (`flex-wrap`). | `UmbrellaHero.jsx:27, 39` |
| **Mobile (`< 640px`)** | `UmbrellaGallery` filter pills + 6 vertical `h-64` cards stack tall; `sm:grid-cols-2` leaves 1 orphan when `All Moments` is not selected on single-category tabs. | `UmbrellaGallery.jsx:92, 110` |

*(All viewport layout dimensions are inferred from Tailwind grid/padding classes; actual rendered bounding boxes should be verified during a future browser QA phase.)*

---

## H. Priority Classification

### P0 — Critical Usability, Layout & Broken-Style Bugs
1. **Broken Hero Gradient Override (`UmbrellaHero.jsx:39`) & Invalid `bg-position` (`line 32`)** — Duplicate `via-*` / `via-[*%]` tokens cancel out intended multi-stop opacity ramp in Tailwind v4.
2. **Severe Card Compression at `lg:` (`1024px+`) in `UmbrellaWhyVeda` (`lg:grid-cols-5`) and `UmbrellaBookingProcess` (`lg:grid-cols-6`)** — Reduces readable inner width to ~`101px–121px`, plus tablet orphan card in `UmbrellaWhyVeda`.
3. **Asymmetric & Static Data in `UmbrellaPopularServices`** — 4 hardcoded static Pujas vs. 6 API-fetched Yagyas, truncated titles (`truncate`), and mismatched column heights.
4. **Non-Clickable Card Bodies with Hover-Lift (`UmbrellaRitualCategories.jsx`)** — Whole card elevates on hover while only the bottom `Explore` link navigates; Japa & Path are squeezed into one card.
5. **Broken Single-Card Empty States in `UmbrellaGallery`** — 4 of 5 filter tabs reduce the 3-column grid to 1 isolated card.

### P1 — Major Visual & UX Consistency Improvements
1. **Migrate `/yagya-puja` from hardcoded `#fffaf0`/`#fffcf7`/`#eab12c`/`#c77722` to centralized `veda-*` tokens** (`#FFFFFF`, `#FFF8EB`, `#FCA312`, `#FDC05D`, `#2B241D`, `#685C4F`, `#EAD8B8`).
2. **Establish Crisp Alternating White (`bg-veda-background`) and Cream (`bg-veda-surface-tint`) Section Rhythm.**
3. **Fix Non-Filtering Purpose Links (`UmbrellaPurposeDiscovery`)** — 5 of 8 tiles point identically to `/yagya-puja/puja`.
4. **Eliminate Redundant Trust Repetition** between Hero trust row, `UmbrellaTrustStrip`, and `UmbrellaWhyVeda`.
5. **Eliminate Duplicate Asset Reuse** (`puja-kashi.webp.png` in 3 sections; `puja-rudrabhishek.jpg` in 3 sections) and hardcoded `"Mahashivratri Special Rudrabhishek"` in `UmbrellaFeaturedKashiRitual`.

### P2 — Medium-Priority Consistency & Accessibility
1. **Enforce Readable Typography Floor (`>= 13.5px` card body copy, `>= 11px` eyebrows, `font-sans` hero lead paragraph).**
2. **Standardize Container Max-Width (`max-w-[1280px]`)** across `/yagya-puja` to align with `PujaCatalogueListing` and `YagyaCatalogueListing`.
3. **Fix Button Destinations & Copy** (`UmbrellaKashiStory` typo + `/yagya-puja/kashi` alignment; `UmbrellaFinalCta` umbrella-level `"Explore Rituals"` action + smooth transition into light `Footer`).
4. **Add Proper ARIA Attributes** (`aria-expanded` / `aria-controls` in `UmbrellaFaq`, `aria-pressed` in `UmbrellaGallery`).

### P3 — Minor Cleanup & Code Hygiene
1. Remove unused `UmbrellaTrustBar.jsx` dead file and redundant `bg-[#fffaf0]` wrapper in `YagyaPujaLanding.jsx` (after `YagyaPujaLayout` alignment check).
2. Clean up stale `tailwind.config.js` (deferring to global audit so shared modules aren't unintentionally impacted).

---

## I. Proposed Visual Design Direction

Preserve Veda Structure's established **Editorial Vedic Luxury** aesthetic already proven across the modernized Puja/Yagya pages:

- **Dominant Canvas & Alternation:** Alternate cleanly between **Pure White (`bg-veda-background` / `#FFFFFF`)** and **Warm Ivory (`bg-veda-surface-tint` / `#FFF8EB`)** across adjacent sections.
  - On `#FFFFFF` sections, cards use `bg-veda-surface-tint` (`#FFF8EB`) or crisp `#FFFFFF` with `border-veda-border` (`#EAD8B8`).
  - On `#FFF8EB` sections, cards use `bg-veda-surface` (`#FFFFFF`) with `border-veda-border` (`#EAD8B8`) and subtle warm elevation (`shadow-[0_4px_20px_rgba(43,36,29,0.04)]`).
- **Accents & CTAs:**
  - **Primary Buttons:** `bg-veda-primary` (`#FCA312`) -> `hover:bg-veda-primary-hover` (`#E9950B`) with high-contrast dark text `text-veda-text` (`#2B241D`).
  - **Heading Highlights:** `text-veda-primary` (`#FCA312`) on `Cormorant Garamond` large display text (`30px–52px`) for warm brand consistency.
  - **Small Eyebrows / Inline Links:** Accessible deep bronze/amber (`#8A4B08` / `#9A5804` / `#B4690E`), avoiding low-contrast gold on light cream for `11px–13px` text.
- **Restraint & Proportions:** Max `3` or `4` columns on desktop (`lg:grid-cols-3` / `lg:grid-cols-4`, never `5` or `6` tiny boxes), generous card padding, `aspect-[16/10]` / `aspect-[4/3]` imagery, and varied section compositions (split editorial layouts + timeline connectors + balanced grids) instead of stacked repetitive card rows.

---

## J. Recommended Improvement Roadmap

### Phase 1: Design Token Alignment, Layout Alternation & Container Standardization
- **Scope:** Standardize `max-w-[1280px]`, padding (`px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20`), `veda-*` tokens, and strict White / Cream alternating wrappers across `YagyaPujaLanding.jsx` and all `Umbrella*` components.
- **Files:** `YagyaPujaLanding.jsx`, `UmbrellaHero.jsx`, `UmbrellaTrustStrip.jsx`, `UmbrellaRitualCategories.jsx`, `UmbrellaPopularServices.jsx`, `UmbrellaPurposeDiscovery.jsx`, `UmbrellaWhyVeda.jsx`, `UmbrellaBookingProcess.jsx`, `UmbrellaFeaturedKashiRitual.jsx`, `UmbrellaKashiStory.jsx`, `UmbrellaGallery.jsx`, `UmbrellaFaq.jsx`, `UmbrellaFinalCta.jsx`.
- **Expected Improvement:** Eliminates beige wash, fixes muddy button/heading contrast, and visually unifies `/yagya-puja` with `/yagya-puja/puja` and `/yagya-puja/yagya`.
- **Regression Risks:** Low — isolated strictly inside `pages/YagyaPujaLanding.jsx` and `components/umbrella/*`. (Keep `YagyaPujaLayout.jsx` outer class check isolated or override locally in `YagyaPujaLanding` so other `/yagya-puja/*` routes aren't affected.)

### Phase 2: Hero Fix, Typography Upgrade & Redundancy Removal
- **Scope:** Fix Tailwind v4 `via-*` gradient collision and invalid `bg-position` in `UmbrellaHero`, switch Hero lead paragraph to `font-sans`, differentiate Hero/Kashi/CTA images, consolidate overlapping `UmbrellaTrustStrip` + `UmbrellaWhyVeda` messaging (`lg:grid-cols-4`), and fix `UmbrellaFinalCta` + `Footer` visual transition.
- **Files:** `UmbrellaHero.jsx`, `UmbrellaTrustStrip.jsx`, `UmbrellaWhyVeda.jsx`, `UmbrellaKashiStory.jsx`, `UmbrellaFinalCta.jsx` (and remove orphaned `UmbrellaTrustBar.jsx` if confirmed unused).
- **Expected Improvement:** Strong, readable first fold; eliminates duplicate Kashi photos and repetitive 4-pillar text; removes 5-col compression & tablet orphan cards.
- **Regression Risks:** Very low (isolated to `umbrella/`).

### Phase 3: Card Grids, Dynamic Data Parity & Interactive Affordances
- **Scope:**
  - Expand `UmbrellaRitualCategories` to clean **3×2 (`lg:grid-cols-3`)** clickable cards separating `Japa`, `Path`, `Puja`, `Yagya`, `Homa / Havan`, and `Special Puja` / `Puja in Kashi`.
  - Upgrade `UmbrellaBookingProcess` from `lg:grid-cols-6` to a connected `lg:grid-cols-3` (2-row) workflow with step connectors.
  - Balance `UmbrellaPopularServices` (equal Puja & Yagya card counts, live `pujaCatalogueService` + `yagyaCatalogueService` loading, untrimmed readable cards — **preserving `testYagyaCustomerPhase2A.cjs` invariants** or updating tests only in a coordinated test task).
  - Fix `UmbrellaPurposeDiscovery` destination URLs (e.g., query params or dedicated category mappings) and balance `UmbrellaGallery` filter categories (no 1-card rows) + ARIA attributes in `UmbrellaFaq` & `UmbrellaGallery`.
- **Files:** `UmbrellaRitualCategories.jsx`, `UmbrellaPopularServices.jsx`, `UmbrellaPurposeDiscovery.jsx`, `UmbrellaBookingProcess.jsx`, `UmbrellaFeaturedKashiRitual.jsx`, `UmbrellaGallery.jsx`, `UmbrellaFaq.jsx`.
- **Dependencies & Regression Risks:**
  - **Test dependency:** `frontend-user1/src/features/yagyaPuja/tests/testYagyaCustomerPhase2A.cjs` statically checks `UmbrellaPopularServices.jsx` for `slice(0, 6)`, `to="/yagya-puja/yagya"`, and `"View All Yagya"`. Either keep Yagya & Puja both at `6` (or `4`? Note `slice(0, 6)` is explicitly tested!) or update the test alongside the code when implementing.
  - **API dependency:** Switching `UmbrellaPopularServices` Pujas from static `PUJA_CATALOGUE_LIST` to `pujaCatalogueService` should retain a static fallback on error so offline/local UI never renders empty.

---

## K. Scope and Regression Risks (Shared Module Isolation)

- **Strictly Isolated Components:** All 12 active components in `frontend-user1/src/features/yagyaPuja/components/umbrella/` are imported **only** by `YagyaPujaLanding.jsx`. Modifying them poses **zero regression risk** to:
  - Regular Puja pages (`PujaCatalogueListing`, `PujaCategoryListing`, `PujaServiceDetails`)
  - Yagya pages (`YagyaCatalogueListing`, `YagyaCategoryListing`, `YagyaServiceDetails`)
  - Japa, Path, Homa, Special Puja, Astrologer, or Library pages
- **Shared Files to Leave Untouched During `/yagya-puja` Redesign:**
  - `frontend-user1/src/index.css` & `frontend-user1/tailwind.config.js` (used app-wide)
  - `frontend-user1/src/layouts/YagyaPujaLayout.jsx` (shared by all `/yagya-puja/*` routes — override page background directly on `YagyaPujaLanding.jsx` wrapper `bg-veda-background text-veda-text` instead of altering `YagyaPujaLayout.jsx`)
  - `frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx` & `frontend-user1/src/components/layout/Footer.jsx`
  - `frontend-user1/src/pages/FAQsPage.jsx` (merely mentions `UmbrellaFaq` in a JSDoc comment; maintains its own `FAQ_DATA` array)

---

## L. Audit Verification

- **No source files modified:** Confirmed — only the new markdown audit report (`docs/project-audit/06-YAGYA-PUJA-LANDING-UI-UX-AUDIT.md`) was created.
- **No live browser testing performed:** Confirmed — Chrome/Chromium was not opened and no browser subagent or automation tool was invoked.
- **No browser automation used:** Confirmed.
- **No deployment or Git push performed:** Confirmed.
