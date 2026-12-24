# Veda Structure: Homa & Path Landing Pages — Read-Only Content & Data Audit

**Audit Type:** Read-Only Content, Architecture & Catalogue Data Audit  
**Date:** 2026-12-23  
**Scope:** Homa/Havan and Path modules in `frontend-user1/src/features/yagyaPuja/` and `backend/src/`  
**Restrictions Observed:** No source files modified, no database mutations, no live browser testing, no real bookings or payments triggered.

---

## 1. Executive Summary

Both **Homa/Havan** and **Path** modules already have full backend Sequelize models, serializers, public/admin routes, seed scripts, and dedicated React landing pages. However, their landing page architectures differ significantly:

- **Homa (`/yagya-puja/homa`)** uses a **Category-First 8-section landing page** (`HomaCatalogueListing.jsx`) with 7 seeded categories and 8 mapped canonical Homa services. It is **Partially Ready** for content refinement — the core Agni/Homa structure, category discovery, Havan count guide, Samagri guide, workflow, FAQ, and CTA already exist, while a dedicated Homa vs Yagya comparison and deity/purpose discovery links are missing.
- **Path (`/yagya-puja/path`)** uses a **Catalogue/Filter-First landing page** (`PathCatalogueListing.jsx`) with 7 seeded categories and 8 mapped canonical Path services. It is **Partially Ready** — it already includes scripture search/filter, Deity Bento Grid, About/Significance, 5-step process, Participation options, Path vs Japa vs Puja vs Yagya comparison, FAQ, and CTA. Its main gap is that it falls back to local `PATH_CATALOGUE_LIST` if the API fails and lacks explicit verification of live streaming/recording availability in the service model.

---

## 2. Existing Frontend Architecture

### A. Homa Module (`/yagya-puja/homa`)
- **Landing page:** `frontend-user1/src/features/yagyaPuja/pages/HomaCatalogueListing.jsx`
- **Current 8-section order:**
  1. `HomaListingHero` — Hero with primary CTA scrolling to `#homa-categories-showcase`
  2. `HomaConceptSection` — Concept of Agni & Homa
  3. `HomaCategoryDiscovery` — Primary layer (`limit={6}`, `showViewAll={true}`) linking to `/yagya-puja/homa/category/:categorySlug`
  4. `HomaCountSection` — Havan Count Guide (1, 3, 5, 7, 11 benchmarks)
  5. `HomaSamagriSection` — Samagri & Inclusions Guide
  6. `HomaWorkflowSection` — How Booking Works / Ceremony Workflow
  7. `HomaFaqSection` — Frequently Asked Questions
  8. `HomaFinalCta` — Final CTA banner
- **Other Homa pages:** `HomaAllCatalogueListing.jsx`, `HomaCategoryListing.jsx`, `HomaServiceDetails.jsx`, `HomaBookingStatus.jsx`
- **Routes (`AppRoutes.jsx:136-141`):**
  - `/yagya-puja/homa`
  - `/yagya-puja/homa/all`
  - `/yagya-puja/homa/category/:categorySlug`
  - `/yagya-puja/homa/:slug`
  - `/yagya-puja/homa/:slug/book` (`RitualBookingWizard serviceType="HOMA"`)
  - `/yagya-puja/homa/:slug/booking-status`
- **Existing page title:** `"Vedic Homa & Havan in Kashi • Veda Structure"` (`HomaCatalogueListing.jsx:28`)
- **Existing unused/auxiliary components available in `components/`:** `HomaArrangementModes.jsx`, `HomaConfigurationPreview.jsx`, `HomaConfiguratorDemo.jsx`, `HomaCustomSection.jsx`, `HomaKashiSection.jsx`, `HomaPanditTeamSection.jsx`, `HomaPopularSection.jsx`, `HomaProcessTimeline.jsx`, `HomaPurposeSection.jsx`, `HomaWhyVedaStructure.jsx`.

### B. Path Module (`/yagya-puja/path`)
- **Landing page:** `frontend-user1/src/features/yagyaPuja/pages/PathCatalogueListing.jsx`
- **Current section order:**
  1. `PathListingHero` — Hero with Explore & How It Works CTAs
  2. Inline Scripture Catalogue (`#path-catalogue-heading`) — Search input + Purpose select + Format select + Mode pills (All Modes / Kashi / Remote) + `PathServiceCard` grid (with local fallback to `PATH_CATALOGUE_LIST`)
  3. `PathDeityBentoSection` — Explore Path by Deity (Bento Grid)
  4. `PathAboutSection` — About Path + Significance
  5. `PathStepsSection` — How Path Is Performed (5 Steps)
  6. `PathParticipateSection` — Participate in Path (3 Cards + Online line)
  7. `PathComparisonSection` — Path vs Japa vs Puja vs Yagya
  8. `PathFaqSection` — FAQs
  9. `PathFinalCta` — Final CTA
- **Other Path pages:** `PathAllCatalogueListing.jsx`, `PathCategoryListing.jsx`, `PathServiceDetails.jsx`, `PathBookingStatus.jsx`
- **Routes (`AppRoutes.jsx:130-135`):**
  - `/yagya-puja/path`
  - `/yagya-puja/path/all`
  - `/yagya-puja/path/category/:categorySlug`
  - `/yagya-puja/path/:slug`
  - `/yagya-puja/path/:slug/book` (`RitualBookingWizard serviceType="PATH"`)
  - `/yagya-puja/path/:slug/booking-status`
- **Existing page title:** `"Path & Sacred Recitations in Kashi | Veda Structure"` (`PathCatalogueListing.jsx:31`)

---

## 3. Homa Catalogue and Backend Data

### Verified Seeded Categories (`backend/src/scripts/seedHomaCategories.js`)
1. **Shiva & Rudra Homa** (`shiva-rudra-homa`) — Order 1
2. **Ganapati Homa** (`ganapati-homa`) — Order 2
3. **Durga & Chandi Homa** (`durga-chandi-homa`) — Order 3
4. **Lakshmi & Kubera Homa** (`lakshmi-kubera-homa`) — Order 4
5. **Navagraha Planetary Homa** (`navagraha-planetary-homa`) — Order 5
6. **Vastu & Griha Homa** (`vastu-griha-homa`) — Order 6
7. **Ayushya & Longevity Homa** (`ayushya-longevity-homa`) — Order 7

> **Note:** `HomaCategoryDiscovery` on `/yagya-puja/homa` is passed `limit={6}`, so the 7th category (`ayushya-longevity-homa`) is hidden on the landing page behind "View All".

### Verified Seeded Service-to-Category Mappings (8 Services)
- `maha-mrityunjaya-homa` → `shiva-rudra-homa`
- `rudra-homa` → `shiva-rudra-homa`
- `ganapati-homa` → `ganapati-homa`
- `durga-chandi-homa` → `durga-chandi-homa`
- `lakshmi-kubera-homa` → `lakshmi-kubera-homa`
- `navagraha-homa` → `navagraha-planetary-homa`
- `vastu-shanti-homa` → `vastu-griha-homa`
- `ayushya-homa` → `ayushya-longevity-homa`

### Key Model Fields (`backend/src/models/homaServiceModel.js`)
| Category | Fields Confirmed in Model |
| --- | --- |
| Identity | `id`, `slug`, `name`, `homaType` (default `"Vedic Homa"`) |
| Descriptions | `shortDescription`, `description` |
| Taxonomy | `purposeId`, `purposeSummary`, `purposeCategory`, `purposeCategories` (JSONB), `categoryId` |
| Fire Ritual Config | `availableHavanCounts` (JSONB), `availableDays` (JSONB), `dailyHours` (default `"3 – 4 Hours Daily"`), `havanCapacityPerPandit` |
| Pandits | `minimumPandits` (2), `recommendedPandits` (3), `maximumPandits` (11), `requiredSkills` |
| Materials & Prasad | `samagri` (JSONB), `prasad` (TEXT) |
| Participation | `sankalpaFields` (JSONB), `isKashiAvailable` (true), `isRemoteAvailable` (true), `availableLocations` (`["kashi","remote"]`) |
| Pricing | `startingPrice`, `basePrice` |

---

## 4. Path Catalogue and Backend Data

### Verified Seeded Categories (`backend/src/scripts/seedPathCategories.js`)
1. **Ramayana & Manas Parayan** (`ramayana-manas-path`) — Order 1
2. **Shiva & Rudri Path** (`shiva-rudri-path`) — Order 2
3. **Durga & Shakta Scriptures** (`durga-shakta-path`) — Order 3
4. **Bhagavad Gita & Vedanta** (`bhagavad-gita-scripture`) — Order 4
5. **Vishnu & Vedic Suktams** (`vishnu-suktam-path`) — Order 5
6. **Lakshmi & Kanakadhara Recitations** (`lakshmi-stotra-path`) — Order 6
7. **Surya & Solar Vedic Hymns** (`surya-solar-path`) — Order 7

### Verified Seeded Service-to-Category Mappings (8 Services)
- `sundarkand-path` → `ramayana-manas-path`
- `ramcharitmanas-navah-parayan` → `ramayana-manas-path`
- `shiva-mahimna-rudri-path` → `shiva-rudri-path`
- `durga-saptashati-path` → `durga-shakta-path`
- `shrimad-bhagavad-gita-recitation` → `bhagavad-gita-scripture`
- `vishnu-sahasranama-purusha-suktam-path` → `vishnu-suktam-path`
- `shri-suktam-kanakadhara-stotra-path` → `lakshmi-stotra-path`
- `aditya-hridaya-stotra-surya-path` → `surya-solar-path`

### Key Model Fields (`backend/src/models/pathServiceModel.js`)
| Category | Fields Confirmed in Model |
| --- | --- |
| Identity | `id`, `slug`, `name`, `pathType` (default `"Vedic Path"`), `scripture` |
| Descriptions | `shortDescription`, `description` |
| Taxonomy | `purposeId`, `purposeSummary`, `purposeCategory`, `purposeCategories` (JSONB), `categoryId` |
| Recitation Structure | `availableFormats` (JSONB), `availableDurations` (JSONB), `chapterStructure`, `totalChapters`, `totalSections`, `totalVerses`, `estimatedRecitationHours`, `dailyRecitationTarget` |
| Days & Pandits | `minimumDays`, `recommendedDays`, `maximumDays`, `minimumPandits`, `recommendedPandits`, `maximumPandits`, `requiredSkills`, `dailyHours` |

---

## 5. Recommended Homa Landing Page Structure

| # | Section | Purpose | Actual Data Source | Readiness |
| --- | --- | --- | --- | --- |
| 1 | Hero | Position sacred fire rituals (Agni, Ahuti, Homa Kund) | `HomaListingHero.jsx` | **Ready** |
| 2 | What Is Homa / Havan? | Educate users on fire oblations | `HomaConceptSection.jsx` | **Ready** |
| 3 | Explore Homa by Category / Deity | Primary discovery for all 7 active categories | `HomaCategoryDiscovery.jsx` (`limit` currently 6; consider 7 or View All) | **Ready** |
| 4 | Homa vs Yagya | Differentiate Homa from Yagya | Static editorial content (client sign-off recommended) | **Partially Ready** |
| 5 | Havan Count & Procedure Guide | Explain 1/3/5/7/11 benchmarks & duration | `HomaCountSection.jsx` + `availableHavanCounts`, `dailyHours` | **Ready** |
| 6 | Samagri & Ritual Arrangements | Explain Ghee, Samagri, Purnahuti | `HomaSamagriSection.jsx` + `samagri`, `prasad` | **Ready** |
| 7 | Individual / Family / Online Participation | Clarify Kashi vs Remote & Sankalp | `isKashiAvailable`, `isRemoteAvailable`, `sankalpaFields` | **Partially Ready** |
| 8 | How Booking Works | Step-by-step booking clarity | `HomaWorkflowSection.jsx` | **Ready** |
| 9 | Homa FAQs | Address common fire-ritual questions | `HomaFaqSection.jsx` | **Ready** |
| 10 | Final CTA | Drive category/service selection | `HomaFinalCta.jsx` | **Ready** |

---

## 6. Recommended Path Landing Page Structure

| # | Section | Purpose | Actual Data Source | Readiness |
| --- | --- | --- | --- | --- |
| 1 | Hero | Position sacred scripture recitations | `PathListingHero.jsx` | **Ready** |
| 2 | Explore Path by Scripture | Filterable catalogue of 8+ Path services | `PathCatalogueListing.jsx` + `/api/path-services` | **Ready** |
| 3 | Explore Path by Deity | Visual discovery by deity | `PathDeityBentoSection.jsx` | **Ready** |
| 4 | What Is Path & Significance | Explain Stotras, Suktas, Parayan, chapters | `PathAboutSection.jsx` + `scripture`, `totalChapters`, `totalVerses` | **Ready** |
| 5 | How Path Is Performed | 5-step recitation workflow | `PathStepsSection.jsx` | **Ready** |
| 6 | Participation & Online Options | Kashi vs Remote, Sankalp | `PathParticipateSection.jsx` | **Partially Ready** |
| 7 | Path vs Japa vs Puja vs Yagya | Clear differentiation | `PathComparisonSection.jsx` | **Ready** |
| 8 | Path FAQs | Recitation counts, days, scholars | `PathFaqSection.jsx` | **Ready** |
| 9 | Final CTA | Drive scripture selection | `PathFinalCta.jsx` | **Ready** |

---

## 7. Content Gap Analysis
- **Homa vs Yagya:** Homa currently lacks a dedicated comparison section distinguishing it from Yagya (unlike Path, which has `PathComparisonSection.jsx`).
- **7th Homa Category Hidden:** `HomaCategoryDiscovery limit={6}` hides `ayushya-longevity-homa` on the main Homa landing page.
- **Live Streaming / Recording Claims:** Neither `homaServiceModel.js` nor `pathServiceModel.js` defines explicit boolean fields for live streaming, video recording, or completion certificates in the inspected model columns — confirm with the client before making blanket claims on landing pages.
- **Unique Positioning:**
  - **Homa:** Emphasize Agni, Homa Kund, Ahuti, Ghee, Samagri, Purnahuti, and Havan count.
  - **Path:** Emphasize sacred scriptures, chapters/verses, Suktas/Stotras, recitation formats, and prescribed days.

---

## 8. SEO Recommendations
- **Homa (`/yagya-puja/homa`)**
  - Suggested H1: *Authentic Vedic Homa & Havan Rituals in Kashi*
  - Suggested SEO Title: `Vedic Homa & Havan in Kashi | Book Sacred Fire Rituals | Veda Structure`
  - Meta Description: *Book authentic Vedic Homa and Havan ceremonies in Kashi or remotely—including Ganapati, Rudra, Navagraha, Durga, Lakshmi Kubera, Vastu, and Ayushya Homa.*
  - Internal Links: Link to all 7 `/yagya-puja/homa/category/:categorySlug` pages and `/yagya-puja/yagya` for Homa vs Yagya comparison.
- **Path (`/yagya-puja/path`)**
  - Suggested H1: *Sacred Vedic Path & Scripture Recitations in Kashi*
  - Suggested SEO Title: `Path & Sacred Recitations in Kashi | Rudram, Saptashati, Gita & Sundarkand | Veda Structure`
  - Meta Description: *Participate in traditional Vedic Path and Parayan recitations in Kashi or online—Sundarkand, Ramcharitmanas, Durga Saptashati, Shri Rudram, Bhagavad Gita, and more.*
  - Internal Links: Link to all 7 `/yagya-puja/path/category/:categorySlug` pages, `/yagya-puja/japa`, `/yagya-puja/puja`, and `/yagya-puja/yagya`.

---

## 9. Client Information Required
1. Is live streaming, recorded video, or a completion certificate included by default for **Homa** or **Path** remote bookings, or only on select services?
2. Is Prasad shipping included for all remote Homa/Path offerings or only specific ceremonies?
3. Should all 7 Homa categories be shown on `/yagya-puja/homa` (changing `limit={6}`), or should `ayushya-longevity-homa` remain behind "View All"?
4. Are there any additional Homa or Path services in production beyond the 8 seeded canonical services per module?

---

## 10. Compliance Confirmation
- **No source files were modified** (only this new audit report was created).
- **No database mutations were performed.**
- **No live browser testing or real booking/payment was triggered.**
