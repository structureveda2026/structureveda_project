/**
 * Turns whatever you put in `data/astroReportImages.js` into a usable URL.
 *
 * Accepted values:
 *  - a public-folder path:   "/images/astro-report/about.jpg"
 *                            (file lives at  public/images/astro-report/about.jpg)
 *  - an imported asset:      import about from "../../../assets/images/astro-report/about.jpg"
 *                            (Vite gives back a URL string; also fine if it's a module object)
 *  - a full URL / data URI:  "https://cdn.example.com/about.jpg"
 *  - empty / null:           no image -> the built-in illustration is used
 *
 * Forgiving on purpose: a leading "public/" (a very common slip) is removed, and
 * if the site is served from a sub-path (Vite `base`), public paths get that prefix.
 */

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:)?\/\//i;
const INLINE = /^(?:data|blob):/i;

export const resolveAstroImage = (value, baseUrl = readBaseUrl()) => {
  let candidate = value;

  // Some bundlers hand back a module namespace: { default: "/assets/x.jpg" }
  if (candidate && typeof candidate === "object" && typeof candidate.default === "string") {
    candidate = candidate.default;
  }
  if (typeof candidate !== "string") return null;

  let src = candidate.trim();
  if (!src) return null;
  if (EXTERNAL.test(src) || INLINE.test(src)) return src;

  // "public/images/x.jpg" or "/public/images/x.jpg"  ->  "/images/x.jpg"
  src = src.replace(/^\/?public\//i, "/");

  const base = baseUrl && baseUrl !== "/" ? baseUrl.replace(/\/+$/, "") : "";
  if (src.startsWith("/")) {
    // Bundled imports already include the base; only plain public paths need it.
    return base && !src.startsWith(`${base}/`) ? `${base}${src}` : src;
  }
  return src;
};

function readBaseUrl() {
  return typeof import.meta !== "undefined" ? import.meta.env?.BASE_URL : "/";
}

export const isDevBuild = () =>
  typeof import.meta !== "undefined" && Boolean(import.meta.env?.DEV);