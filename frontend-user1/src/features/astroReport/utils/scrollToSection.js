/**
 * Smoothly scrolls to an element by id.
 * Respects the user's reduced-motion preference.
 * Returns false when the target does not exist (yet), so callers can fall back.
 *
 * Offset for the sticky site header is handled by `scroll-mt-*` on the
 * target element, so no manual offset math is needed here.
 */
export function scrollToSection(sectionId) {
  if (typeof document === "undefined") return false;

  const target = document.getElementById(sectionId);
  if (!target) return false;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  target.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start",
  });
  return true;
}