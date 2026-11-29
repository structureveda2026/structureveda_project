# Veda Structure Admin: Puja Service Save Stuck on "Saving..." Fix Report

**Date:** 2026-11-29  
**Affected Route:** `/admin/puja-services/32e55389-15d9-4611-8920-e23fbdcc38f5/edit` (and all Puja services with structured `whyPerform` / `procedureSteps` objects)

---

## 1. Confirmed Root Cause

Live reproduction in headless Chrome on `/admin/puja-services/32e55389-15d9-4611-8920-e23fbdcc38f5/edit` revealed that **no `PUT` API request was ever sent** when clicking Save. Instead, `handleSubmit` threw an uncaught synchronous/promise exception:

```text
TypeError: s.trim is not a function
    at handleSubmit (src/pages/PujaServiceForm.tsx)
```

Two bugs combined to produce the stuck `"Saving..."` state:

1. **Object Items Passed to `.trim()`:**
   - Seeded Puja services (including `Sacred Rudrabhishek Puja`, `32e55389-15d9-4611-8920-e23fbdcc38f5`) store `whyPerform` (`{ icon, title, description }[]`) and `procedureSteps` (`{ step, title, description }[]`) as **arrays of objects**, not arrays of strings.
   - `PujaServiceForm.tsx` called `.map((s) => s.trim()).filter(Boolean)` on `whatsIncluded`, `whyPerform`, `significance`, and `procedureSteps`, crashing with `TypeError: s.trim is not a function` when encountering the object entries.
2. **Payload Construction Outside `try { ... } finally { setSubmitting(false); }`:**
   - `setSubmitting(true)` ran **before** `const payload = { ... }`, while `try { ... } finally { setSubmitting(false); }` started **after** `const payload = { ... }`.
   - When `.map((s) => s.trim())` threw before entering `try`, `finally` never executed—leaving `submitting === true` (`"Saving..."`) indefinitely with no error toast and no network request.

---

## 2. Failed / Observed API Request Details

- **Before Fix:** `0` `PUT` requests were dispatched to `http://localhost:5000/api/admin/puja-services/32e55389-15d9-4611-8920-e23fbdcc38f5` due to the client-side `TypeError` in `handleSubmit`.
- **After Fix:** `PUT http://localhost:5000/api/admin/puja-services/32e55389-15d9-4611-8920-e23fbdcc38f5` executed cleanly with `"Shiva"` in the payload and returned **HTTP `200 OK`**.

---

## 3. Exact Files Modified

1. **`admin-veda-structure/src/pages/PujaServiceForm.tsx`**
   - Added duplicate-submission guard (`if (submitting) return;`) and optional event parameter (`e?: React.FormEvent`).
   - Moved `const payload` construction **inside** `try { ... } catch { ... } finally { setSubmitting(false); }` so `submitting` is always reset on any error or success.
   - Added `sanitizeListField(items)` helper that trims string entries while preserving structured object entries (`{ icon, title, description }`, `{ step, title, description }`) intact.
2. **`admin-veda-structure/src/components/CompactListManager.tsx`**
   - Guarded collapsed preview `<span>` rendering (`typeof item === "string" ? item : item?.title`) so object items cannot trigger an `Objects are not valid as a React child` error when `items.length > 4`.

---

## 4. Before / After Behavior

- **Before:** Clicking Save Changes on `/admin/puja-services/32e55389-15d9-4611-8920-e23fbdcc38f5/edit` threw `TypeError: s.trim is not a function`, sent no `PUT` request, showed no error toast, and left the button stuck on `"Saving..."`.
- **After:** Clicking Save Changes dispatches `PUT /api/admin/puja-services/:id`, receives HTTP `200`, resets `submitting` in `finally`, displays `"Puja service updated successfully."`, and redirects to `/admin/puja-services`.

---

## 5. Database Persistence & Browser Verification Results

Verified end-to-end in headless Chrome (`http://localhost:5176`) against the local backend (`http://localhost:5000`) and PostgreSQL:

1. **Edit & Save:** Appended `<p>Dedicated to <strong>Shiva</strong>.</p>` in `CompactRichTextEditor` on `/admin/puja-services/32e55389-15d9-4611-8920-e23fbdcc38f5/edit` and clicked `Save Changes`.
2. **API & Loading State:** `PUT /api/admin/puja-services/32e55389-15d9-4611-8920-e23fbdcc38f5` returned HTTP `200`; loading state ended, toast `"Puja service updated successfully."` appeared, and browser navigated to `/admin/puja-services`.
3. **Reload Persistence:** Reloaded `/admin/puja-services/32e55389-15d9-4611-8920-e23fbdcc38f5/edit`; editor retained `<p>...existing text...</p><p>Dedicated to <strong>Shiva</strong>.</p>` with formatting intact.
4. **PostgreSQL Verification:** Queried `puja_services` directly: `full_description` contained `<strong>Shiva</strong>`, and `why_perform` / `procedure_steps` remained preserved as object arrays. (Original `full_description` was restored cleanly after verification.)
5. **Admin Build (`npm --prefix admin-veda-structure run build`):** Passed (`✓ built in 16.21s`).
6. **Public Page:** Previously verified (`Rudrabhishek Puja` renders `.veda-rich-text` cleanly with `RitualRichTextDescription`).

---

## 6. Remaining Limitations

- `CompactListManager.tsx` still binds `<input value={item} />` when expanded for object-typed items (`whyPerform`, `procedureSteps`), which displays `[object Object]` visually if those sections are expanded (though untouched items are now preserved safely on save). Supporting full structured object editing in `CompactListManager` was kept out of scope to avoid UI redesign.
