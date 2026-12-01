# VEDA STRUCTURE: UPCOMING PUJA SINGLE-PAGE BOOKING REPORT

> **Scope:** Public Frontend (`frontend-user1`) Upcoming Puja dedicated booking page (`/yagya-puja/puja/upcoming/:slug/book?packageId=<id>`). No backend, database, Admin Panel, Cashfree/payment integration, regular Puja booking pages, Yagya/Homa/Japa/Path, Hero Banner Management, or Library files were modified.

---

## 1. Files Changed

| File | Summary of Changes |
|---|---|
| `frontend-user1/src/features/puja/components/SankalpForm.jsx` | Replaced the 4-stage booking wizard and stepper with a single-page two-column booking form (`lg:grid-cols-12`): left column (`lg:col-span-8`) with **1. Primary Devotee** (`Full Name *`, `WhatsApp / Mobile Number *`, `Email (Optional)`, `Gotra (Optional)`), conditional **2. Additional Devotees** (shown only when `maxDevotees > 1`, minimal `Full Name *` and `Gotra (Optional)` with add/remove up to `maxDevotees`), and **Location & Sankalp** (`City / Town *`, `Country`, `Sankalp Intention (Optional)`); right column (`lg:col-span-4 lg:sticky lg:top-24`) with sticky Booking Summary card (puja image, ceremony name, selected package + `Change` action, date, location, devotee count, actual API package inclusions, total payable amount, and prominent **Confirm Booking** button). Preserved duplicate-submission lock, closed-ceremony guard, and honest `"Sankalp Booking Recorded"` (`Payment Status: Pending`) confirmation screen. |
| `frontend-user1/src/features/puja/pages/PujaBookingPage.jsx` | Removed `stage` / `onStageChange` wizard state and passed `puja`, `selectedPackage`, `pujaTitle`, and `onChangePackage` directly to the single-page `SankalpForm`. |

---

## 2. Verification Results

| Check | Result | Details |
|---|---|---|
| **ESLint** (`SankalpForm.jsx`, `PujaBookingPage.jsx`) | **PASS** | 0 errors, 0 warnings |
| **Vite Production Build** (`npx --prefix frontend-user1 vite build frontend-user1`) | **PASS** | `✓ 2302 modules transformed`, built in `4.45s`, exit code `0` |
| **Headless Chrome E2E QA** (`1440×900` Desktop & `390×844` Mobile) | **PASS** | `SINGLE_PAGE_BOOKING_QA_PASSED` with `0` console errors. Verified: (1) Individual package (`Individual Devotee Sankalp`, `maxDevotees = 1`, `₹1,100`) hides Additional Devotees, shows no wizard stepper, and preserves selection after page refresh; (2) Family package (`Family`, `maxDevotees = 4`, `₹2,100`) displays Additional Devotees with add/remove and minimal `Full Name *` + `Gotra (Optional)`; (3) inline required field validation triggers `"Primary devotee full name is required."` on empty submit; (4) sticky right summary renders actual API price and inclusions; (5) mobile `390×844` renders cleanly with `0` horizontal overflow |

---

## 3. Captured Verification Screenshots

- `qa_single_individual_desktop.png` — Desktop single-page two-column booking form for Individual package (`₹1,100`).
- `qa_single_family_desktop.png` — Desktop single-page two-column booking form for Family package (`₹2,100`) with Additional Devotee row and inline validation.
- `qa_single_mobile.png` — Mobile (`390×844`) responsive layout.
