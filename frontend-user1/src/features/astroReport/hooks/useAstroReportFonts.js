import { useEffect } from "react";

const FONT_LINK_ID = "veda-astro-report-fonts";

// Playfair Display (headings), Inter (body), Noto Sans Devanagari (rashi names),
// Source Serif 4 (running text of the report book).
const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500;1,600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap";

/**
 * Loads the Annual Astrology Report typefaces only when the page is visited,
 * so the rest of the site (Cormorant Garamond + Manrope) is not affected.
 * The stylesheet is added once and left in place so revisits stay cached.
 */
export default function useAstroReportFonts() {
  useEffect(() => {
    if (document.getElementById(FONT_LINK_ID)) return;

    const link = document.createElement("link");
    link.id = FONT_LINK_ID;
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }, []);
}