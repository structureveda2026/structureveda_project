# Veda Structure: Complete Puja Section Color System Code Audit

**Audit Date:** 2026-11-29  
**Scope:** Strictly read-only source-code audit of `frontend-user1` Puja pages, Puja components, shared Yagya & Puja shell (`YagyaPujaLayout`, `YagyaPujaNavBar`, `Footer`, `RitualRichTextDescription`, `RitualBookingConfirmation`), and `src/index.css`.  
**Files Audited:** 26 source files (`0` source files modified).

---

## 1. Executive Summary

The Puja section of `frontend-user1` implements a **Warm Ivory, Deep Espresso Brown, and Antique/Saffron Gold** palette, but it is **entirely hardcoded via Tailwind arbitrary hex values** (`bg-[#...]`, `text-[#...]`, `border-[#...]`) rather than shared CSS variables or Tailwind theme tokens.

Key findings:
- **189 unique HEX values**, **60 unique `rgb()`/`rgba()` values**, and **45 named Tailwind color utilities** (`bg-white`, `text-white`, `red-*`, `amber-*`, `emerald-*`, `black/*`, `white/*`) are used across the 26 audited files.
- **Zero `:root` CSS variables** from `index.css` (`--veda-primary: #FCA312`, `--veda-background: #ffff`, `--veda-secondary: #FDC05D`, `--veda-text: #171717`, `--veda-muted: #6f665b`) are referenced by any Puja component—every Puja page uses an independent `#FFFAF0` / `#2B241D` / `#C77722` / `#EAB12C` palette.
- **Severe fragmentation / near-duplicate drift:** There are **15+ near-identical cream/ivory background hexes** (`#FFFAF0`, `#FFFDF9`, `#FFFDFA`, `#FFFCF7`, `#FFFCF6`, `#FFFBF7`, `#FFFBF2`, `#FFFAF5`, `#FFFAF2`, `#FFF9ED`, `#FFF5E5`, `#FBF5E8`, `#FBF4E8`, `#FAF4E8`, `#FAF4E6`, `#FCF8F0`), **8+ dark brown text hexes** (`#2B241D`, `#29231B`, `#30251C`, `#241C15`, `#241A12`, `#1C1308`, `#1A120B`, `#140C06`), **10+ gold/saffron hexes** (`#C77722`, `#B36C1E`, `#B36A18`, `#B77920`, `#B7791F`, `#EAB12C`, `#D99A20`, `#D4872B`, `#DDA018`, `#F5CE6F`), and **10+ border tan hexes** (`#EAD8B8`, `#EAD8BC`, `#EBDCC4`, `#EBDCC2`, `#E8D9BC`, `#E0CEAF`, `#F0E4D2`, `#D8C3A1`, `#D6B8A0`, `#D2BAA0`).
- **Two distinct sub-palettes coexist:**
  1. **Landing / Catalogue / Detail Pages** (`#FFFAF0`, `#2B241D`, `#C77722`, `#B36C1E`, `#EAB12C` → `#DDA018` with `#1C1308` dark button text).
  2. **Booking Flow (`PujaSinglePageBooking.jsx`)** (`#FFFDF9`, `#29231B`, `#766D60`, `#D99A20`, `#B7791F`, `#FFF5E5`, `#F0E4D2`, `#F5F1EB`), which uses slightly cooler neutral browns and darker gold (`#B7791F`) with white button text.
- **WCAG Contrast Risks:** Primary dark brown text on ivory passes WCAG AAA (`14.57:1`–`14.7:1`), but **gold/saffron text accents (`#C77722`, `#B77920`, `#B36C1E`) and muted browns (`#8A7C6B`, `#8C7B69`, `#8A7258`) on ivory/cream fail WCAG AA (`4.5:1`) for normal body text** (`3.31:1`–`4.18:1`), and white text on `#D4872B` fails even AA Large (`2.88:1`).

---

## 2. Total Unique Colors Found

| Category | Count | Notes |
| :--- | :---: | :--- |
| Unique HEX colors (`#RRGGBB`) | **189** | Extracted from JSX/CSS across all 26 Puja-related files |
| Unique `rgba()` / `rgb()` colors | **60** | Used for shadows, dark image scrims, and translucent badges |
| Tailwind named color utilities | **45** | `white`, `black/*`, `red-*`, `amber-*`, `emerald-*`, `transparent` |
| `:root` CSS variables in `index.css` | **5** | Defined in `index.css` lines 5–11; unused in Puja components |

---

## 3. Complete Color Palette with HEX and RGB (Core & High-Frequency Tokens)

### A. Core Brand & Surface HEX Colors (Top 35 by Frequency + Key Semantic Tokens)

| HEX | RGB | Frequency | Primary Files | Role / Purpose |
| :--- | :--- | :---: | :--- | :--- |
| `#C77722` | `rgb(199, 119, 34)` | 151 | `YagyaPujaNavBar`, `PujaServiceDetails`, `Puja*` | Primary saffron-gold icon, border, hover & accent |
| `#2B241D` | `rgb(43, 36, 29)` | 115 | `index.css`, `YagyaPujaLayout`, `Puja*` | Primary dark espresso heading & body text |
| `#B36C1E` | `rgb(179, 108, 30)` | 107 | `index.css`, `PujaServiceDetails`, `Puja*` | Deep antique gold eyebrow labels & text links |
| `#EAB12C` | `rgb(234, 177, 44)` | 88 | `PujaServiceListingHero`, `PujaServiceDetails`, `Puja*` | Bright gold primary CTA background & active dot |
| `#EAD8B8` | `rgb(234, 216, 184)` | 80 | `PujaServiceDetails`, `PujaWhyVedaStructure`, `Puja*` | Primary card & pill border |
| `#29231B` | `rgb(41, 35, 27)` | 70 | `PujaSinglePageBooking` | Booking flow primary text & headings |
| `#EBDCC4` | `rgb(235, 220, 196)` | 62 | `PujaServiceListingHero`, `PujaCategoryDiscovery`, `Puja*` | Secondary warm border & divider |
| `#FFFAF0` | `rgb(255, 250, 240)` | 52 | `YagyaPujaLayout`, `PujaCatalogueListing`, `Puja*` | Primary page background (Warm Ivory) |
| `#D99A20` | `rgb(217, 154, 32)` | 40 | `PujaSinglePageBooking` | Booking flow warm gold highlight & active border |
| `#FFFDFA` | `rgb(255, 253, 250)` | 37 | `index.css`, `PujaAllCatalogueListing`, `Puja*` | Elevated card & modal surface background |
| `#1C1308` | `rgb(28, 19, 8)` | 35 | `PujaServiceListingHero`, `PujaServiceDetails`, `Puja*` | Dark text on `#EAB12C` gold buttons & dark hero scrim |
| `#766D60` | `rgb(118, 109, 96)` | 32 | `PujaSinglePageBooking` | Booking flow secondary / muted label text |
| `#685C4F` | `rgb(104, 92, 79)` | 29 | `PujaServiceDetails`, `PujaDurationSection`, `Puja*` | Secondary body copy |
| `#B7791F` | `rgb(183, 121, 31)` | 24 | `PujaSinglePageBooking` | Booking flow antique gold CTA/badge/focus color |
| `#8A7C6B` | `rgb(138, 124, 107)` | 22 | `YagyaPujaNavBar`, `PujaServiceDetails`, `PujaServiceFilters` | Muted metadata, captions & placeholder text |
| `#F5CE6F` | `rgb(245, 206, 111)` | 22 | `PujaServiceDetails`, `PujaInclusionsSection`, `Puja*` | Light gold text/accent on dark backgrounds |
| `#FFF5E5` | `rgb(255, 245, 229)` | 21 | `PujaSinglePageBooking` | Booking flow active/selected option tint |
| `#F8EDD8` | `rgb(248, 237, 216)` | 19 | `PujaServiceDetails`, `PujaDurationSection`, `PujaServiceCard` | Icon container & badge cream background |
| `#D4872B` | `rgb(212, 135, 43)` | 18 | `index.css`, `PujaServiceDetails`, `PujaFinalCta` | Decorative divider bar & blockquote border |
| `#75695C` | `rgb(117, 105, 92)` | 18 | `YagyaPujaNavBar`, `PujaAllCatalogueListing`, `PujaServiceDetails` | Muted helper & empty-state text |
| `#140C06` | `rgb(20, 12, 6)` | 18 | `PujaInclusionsSection`, `PujaWorkflowSection`, `PujaKashiSection` | Dark section / image overlay base |
| `#B36A18` | `rgb(179, 106, 24)` | 17 | `YagyaPujaNavBar` | Navbar active pill text & hover accent |
| `#B77920` | `rgb(183, 121, 32)` | 15 | `YagyaPujaNavBar`, `Footer` | Footer & compact dropdown antique gold accent |
| `#5C4E3F` | `rgb(92, 78, 63)` | 15 | `YagyaPujaNavBar`, `PujaServiceDetails`, `Puja*` | Body copy & top strip text |
| `#DDA018` | `rgb(221, 160, 24)` | 13 | `PujaServiceListingHero`, `PujaServiceDetails`, `Puja*` | Hover state for `#EAB12C` primary gold buttons |
| `#874204` | `rgb(135, 66, 4)` | 11 | `Footer` | Footer warm bronze accent/border/icon |
| `#5E5143` | `rgb(94, 81, 67)` | 6 | `index.css`, `PujaServiceDetails`, `PujaKashiSection` | `.veda-rich-text` & ceremony overview body copy |
| `#FFFDF9` | `rgb(255, 253, 249)` | 6 | `YagyaPujaNavBar`, `PujaAllCatalogueListing`, `PujaCategoryListing` | Navbar header & mobile drawer surface |
| `#F8F1E6` | `rgb(248, 241, 230)` | 6 | `YagyaPujaNavBar`, `Footer` | Footer secondary band & dropdown hover tint |
| `#FFFCF6` | `rgb(255, 252, 246)` | 1 | `YagyaPujaNavBar`, `Footer` | Footer & compact dropdown main background |
| `#30251C` | `rgb(48, 37, 28)` | 3 | `YagyaPujaNavBar`, `Footer` | Footer & compact dropdown primary text |
| `#EAD8BC` | `rgb(234, 216, 188)` | 5 | `YagyaPujaNavBar`, `Footer` | Footer & compact dropdown border |
| `#2E7D32` | `rgb(46, 125, 50)` | 8 | `PujaInclusionsSection`, `RitualBookingConfirmation` | Verified / success green checkmark |
| `#4CAF50` | `rgb(76, 175, 80)` | 1 | `RitualBookingConfirmation` | Confirmation success badge icon |
| `#C74422` | `rgb(199, 68, 34)` | 3 | `PujaAllCatalogueListing`, `PujaCategoryListing` | Warm terracotta error/warning icon |

*(The remaining ~150 single-occurrence HEX values are minor 1–3% luminance variations of cream `#FBF*`/`#FAF*`/`#FDF*`, tan `#E*`/`#D*`, and dark brown `#1A*`/`#1C*` across individual landing sections.)*

### B. Unused `:root` CSS Variables (`frontend-user1/src/index.css`)

| Variable | Value | RGB | Used in Puja Section? |
| :--- | :--- | :--- | :---: |
| `--veda-primary` | `#FCA312` | `rgb(252, 163, 18)` | No (only `::selection`) |
| `--veda-background` | `#ffff` | `rgb(255, 255, 255)` | No |
| `--veda-secondary` | `#FDC05D` | `rgb(253, 192, 93)` | No |
| `--veda-text` | `#171717` | `rgb(23, 23, 23)` | No |
| `--veda-muted` | `#6f665b` | `rgb(111, 102, 91)` | No |

---

## 4. Component-Wise Color Mapping

| Component | Element | Background | Text | Border | Hover / Active |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **YagyaPujaLayout** | Page wrapper | `#FFFAF0` | `#2B241D` | — | — |
| **YagyaPujaNavBar** | Top trust strip | `#FBF5E8` | `#5C4E3F`, `#8A7258` | `#EBDCC2/60` | Hover `#B36A18` |
| **YagyaPujaNavBar** | Main nav header | `#FFFDF9/95` | `#241C15`, `#3C3125` | `#EBDCC2` | Hover `#FAF4E6` / `#B36A18`; Active gradient `#D99426/18`→`#C98218/12`, `#B36A18`, bottom `#C77722` |
| **Puja Mega-Menu** | Compact dropdown | `#FFFCF6` | `#30251C` | `#EAD8BC` | Hover `bg-[#F8F1E6]/85 text-[#B77920]`; Active `bg-[#F8F1E6] text-[#B77920]` |
| **PujaServiceListingHero** | Hero overlay & CTAs | `#1C1308` scrim, `#EAB12C` CTA | `white`, `#F5CE6F`, `#1C1308` | `#D5C3AA`, `#EBDCC4` | Hover `#DDA018` |
| **PujaCategoryDiscovery** | Section & cards | `#FFFAF0`, `#FFFCF7` | `#2B241D`, `#5C4E3F`, `#B36C1E` | `#E8D9BC`, `#EBDCC4` | Hover border `#C77722` / `#EAB12C` |
| **PujaServiceCard** | Catalogue card | `#FFFDF9`, `#F8EDD8` badge | `#2B241D`, `#6E6052`, `#8A561C` | `#F0E2CD`, `#EED7B6` | Hover shadow `rgba(234,177,44,0.30)` |
| **PujaServiceDetails** | Detail page & rich text | `#FFFAF0`, `#FFFDF9`, `#FAF5EB` | `#2B241D`, `#5E5143`, `#B36C1E` | `#EAD8B8`, `#E6CCA0` | CTA `#EAB12C` → `#DDA018` |
| **PujaSinglePageBooking** | Booking form & summary | `#FFFDF9`, `#FFF5E5`, `#F5F1EB` | `#29231B`, `#766D60`, `#B7791F` | `#F0E4D2`, `#D8C3A1`, `#D99A20` | Selected `bg-[#FFF5E5] border-[#D99A20]`; Errors `red-50/400/600` |
| **PujaFaqSection** | FAQ accordion | `#FCF8F0`, `#FFFDFA` | `#2B241D`, `#5C4E3F` | `#F2E6D5`, `#EAD8B8` | Hover border `#C77722` |
| **Footer** | 4-column footer | `#FFFCF6`, `#F8F1E6` | `#30251C`, `#8A7C6B`, `#B77920` | `#EAD8BC`, `#874204` | Hover `#B77920` / `#94580E` |

---

## 5. Button and CTA Color System

1. **Primary Landing / Detail CTA:** `bg-[#EAB12C]` + `text-[#1C1308]` (`hover:bg-[#DDA018]`) with `shadow-[0_10px_28px_rgba(234,177,44,0.25)]`.
2. **Navbar Active Pill:** `bg-gradient-to-r from-[#d99426]/18 to-[#c98218]/12 text-[#b36a18] shadow-[inset_0_-2px_0_#c77722]`.
3. **Booking Primary CTA (`PujaSinglePageBooking.jsx`):** `bg-[#B7791F]` / `bg-[#D99A20]` with `text-white` (inconsistent with `#EAB12C` + `#1C1308` used on listing/detail pages).
4. **Secondary Outline Buttons:** `bg-[#FFFDF9]` or `bg-[#FFFAF0]` with `border-[#EAD8B8]` / `border-[#EBDCC4]` and `text-[#2B241D]` (`hover:border-[#C77722] hover:text-[#C77722]`).

---

## 6. Typography Color System

- **Headings (`h1`–`h4`):** `#2B241D` (landing/detail), `#29231B` (booking), `#241C15` (navbar brand), `#30251C` (footer/dropdown).
- **Primary Body Copy:** `#5E5143` (`RitualRichTextDescription`, `PujaServiceDetails`), `#5C4E3F` (sections), `#685C4F` (cards/steps).
- **Muted / Helper / Caption Text:** `#75695C`, `#766D60`, `#8A7C6B`, `#8C7B69`, `#A89D91`.
- **Eyebrow / Highlighted Accent Text:** `#B36C1E`, `#B77920`, `#B7791F`, `#C77722`, `#9D5B12`.
- **Dark-Surface Text:** `#FFFFFF`, `#F5CE6F`, `#D99A20`.

---

## 7. Background and Surface Color System

- **Page Canvas:** `#FFFAF0` (standard) vs `#FFFDF9` (booking).
- **Card / Panel Surfaces:** `#FFFDF9`, `#FFFDFA`, `#FFFCF7`, `#FFFCF6`, `#FCF8F0`.
- **Secondary / Highlight Surfaces:** `#FBF5E8`, `#F8EDD8`, `#F8F1E6`, `#FAF4E8`, `#FFF5E5`, `#F5F1EB`.
- **Dark Scrims / CTA Banners:** `#1C1308`, `#140C06`, `#1A120B`, `#18110B`.

---

## 8. Hover, Active, and Focus Colors

- **Hover Backgrounds:** `#FAF4E6`, `#F8F1E6/85`, `#FAF2DF`, `#DDA018` (gold CTA).
- **Hover Text / Borders:** `#B36A18`, `#B77920`, `#C77722`, `#8A4B08`.
- **Active States:** `#B36A18` + `#C77722` underline (navbar), `#F8F1E6` + `#B77920` (dropdown), `#FFF5E5` + `#D99A20` border (booking selections).
- **Focus / Validation:** `focus-visible:ring-[#EAB12C]` or `#C77722/50`; validation errors use Tailwind `red-50`, `red-200`, `red-400`, `red-600`, `red-700`.

---

## 9. Gradients, Shadows, and Overlays

- **Gradients:**
  - Navbar active pill: `from-[#d99426]/18 to-[#c98218]/12`
  - Hero / image dark overlays: `from-[#140c06]`, `from-[#1c1308]/90 via-[#1c1308]/20 to-transparent`, `from-black/70`
  - Warm gold button/card glows: `rgba(234,177,44,0.25)`, `rgba(234,177,44,0.30)`, `rgba(234,177,44,0.48)`
- **Shadows:**
  - Navbar: `shadow-[0_2px_12px_rgba(50,35,15,0.04)]`
  - Dropdown: `shadow-[0_12px_32px_rgba(48,37,28,0.10)]`
  - Cards: `shadow-[0_8px_24px_rgba(80,55,20,0.05)]`, `shadow-[0_8px_24px_rgba(80,60,30,0.08)]`
  - Dark scrims: `rgba(20,12,5,0.18)` up to `rgba(20,12,5,0.93)`

---

## 10. Duplicate and Inconsistent Colors

| Role | Duplicate / Competing HEX Values Found | Impact |
| :--- | :--- | :--- |
| **Page / Card Ivory** | `#FFFAF0`, `#FFFDF9`, `#FFFDFA`, `#FFFCF7`, `#FFFCF6`, `#FFFBF7`, `#FFFAF5` | Subtle off-white shifts between navbar, landing, booking, and footer |
| **Primary Dark Brown** | `#2B241D`, `#29231B`, `#30251C`, `#241C15`, `#241A12` | 5 slightly different espresso browns for primary headings |
| **Gold Text Accent** | `#B36C1E`, `#B36A18`, `#B77920`, `#B7791F`, `#C77722`, `#9D5B12`, `#965511` | Inconsistent gold hue & contrast across eyebrows, links, and active pills |
| **Primary Gold Button** | `#EAB12C` (with `#1C1308` text) vs `#B7791F` / `#D99A20` (with `#FFFFFF` text) | Booking CTA uses white-on-gold while landing/detail CTAs use dark-on-gold |
| **Muted Gray-Brown** | `#75695C`, `#766D60`, `#756653`, `#8A7C6B`, `#8C7B69`, `#8A7258`, `#8A7A6A` | 7+ muted text shades with inconsistent contrast ratios |
| **Card Borders** | `#EAD8B8`, `#EAD8BC`, `#EBDCC4`, `#EBDCC2`, `#E8D9BC`, `#F0E2CD`, `#F0E4D2` | Slightly different border warmth per component |

---

## 11. Accessibility and Contrast Findings (WCAG 2.1)

| Foreground | Background | Ratio | WCAG 2.1 Normal (4.5:1) | Usage |
| :--- | :--- | :---: | :---: | :--- |
| `#2B241D` | `#FFFAF0` | **14.70:1** | **PASS AAA** | Primary headings & titles |
| `#30251C` | `#FFFCF6` | **14.57:1** | **PASS AAA** | Footer & compact dropdown links |
| `#EAB12C` (bg) | `#1C1308` (fg) | **9.44:1** | **PASS AAA** | Primary gold CTA buttons |
| `#5C4E3F` | `#FBF5E8` | **7.39:1** | **PASS AAA** | Top navbar trust strip |
| `#5E5143` | `#FFFAF0` | **7.38:1** | **PASS AAA** | Rich text & ceremony body copy |
| `#685C4F` | `#FFFDF9` | **6.39:1** | **PASS AA** | Secondary card body copy |
| `#75695C` | `#FFFDF9` | **5.26:1** | **PASS AA** | Muted helper text |
| `#766D60` | `#FFFDF9` | **5.01:1** | **PASS AA** | Booking form secondary labels |
| `#8A7258` | `#FBF5E8` | **4.18:1** | **FAIL AA** (Large only) | Navbar "Main Website" link |
| `#8C7B69` | `#FFFDF9` | **4.01:1** | **FAIL AA** (Large only) | Navbar chevron icons |
| `#B36C1E` | `#FFFAF0` | **3.97:1** | **FAIL AA** (Large only) | Eyebrow labels & rich-text links |
| `#8A7C6B` | `#FFFCF6` | **3.96:1** | **FAIL AA** (Large only) | Footer copyright & muted text |
| `#B7791F` | `#FFFFFF` | **3.64:1** | **FAIL AA** (Large only) | White text on booking gold button |
| `#B77920` | `#FFFCF6` | **3.55:1** | **FAIL AA** (Large only) | Footer gold headings & hover links |
| `#C77722` | `#FFFAF0` | **3.31:1** | **FAIL AA** (Large only) | Saffron gold text links/icons |
| `#D4872B` | `#FFFFFF` | **2.88:1** | **FAIL AA** | White text on `#D4872B` gradient start |

---

## 12. Source File References

- `frontend-user1/src/index.css`
- `frontend-user1/src/layouts/YagyaPujaLayout.jsx`
- `frontend-user1/src/features/yagyaPuja/components/YagyaPujaNavBar.jsx`
- `frontend-user1/src/components/layout/Footer.jsx`
- `frontend-user1/src/features/yagyaPuja/pages/PujaCatalogueListing.jsx`, `PujaAllCatalogueListing.jsx`, `PujaCategoryListing.jsx`, `PujaServiceDetails.jsx`
- `frontend-user1/src/features/yagyaPuja/components/PujaServiceListingHero.jsx`, `PujaCategoryDiscovery.jsx`, `PujaCategoryCard.jsx`, `PujaSankalpaProcess.jsx`, `PujaDurationSection.jsx`, `PujaInclusionsSection.jsx`, `PujaWorkflowSection.jsx`, `PujaArrangementModes.jsx`, `PujaKashiSection.jsx`, `PujaWhyVedaStructure.jsx`, `PujaBeforeYouBook.jsx`, `PujaFaqSection.jsx`, `PujaFinalCta.jsx`, `PujaServiceCard.jsx`, `PujaServiceFilters.jsx`, `RitualRichTextDescription.jsx`
- `frontend-user1/src/features/yagyaPuja/components/booking/PujaSinglePageBooking.jsx`, `RitualBookingConfirmation.jsx`

---

## 13. Recommended Centralized Color Token Structure *(Recommendations Only — Not Implemented)*

Consolidate the 189 ad-hoc hexes into semantic `@theme` / `:root` tokens in `src/index.css`:

```css
:root {
  /* Surfaces */
  --veda-bg-page: #FFFAF0;
  --veda-bg-surface: #FFFDF9;
  --veda-bg-subtle: #F8F1E6;
  --veda-bg-highlight: #FFF5E5;

  /* Typography */
  --veda-text-primary: #2B241D;
  --veda-text-body: #5E5143;
  --veda-text-muted: #685C4F;      /* >= 6.3:1 on ivory/surface (AA compliant) */

  /* Brand & Accents */
  --veda-gold-cta: #EAB12C;        /* Pair with --veda-text-on-gold (#1C1308) */
  --veda-gold-cta-hover: #DDA018;
  --veda-text-on-gold: #1C1308;
  --veda-gold-text: #945305;       /* >= 5.9:1 on #FFFAF0 (AA compliant for links/eyebrows) */
  --veda-gold-decorative: #C77722; /* Icons, borders, dividers only */

  /* Borders & Semantic */
  --veda-border-default: #EAD8B8;
  --veda-border-subtle: #EBDCC4;
  --veda-success: #2E7D32;
}
```
