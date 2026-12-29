import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import "../styles/astroReport.css";
import AstroReportHero from "../components/hero/AstroReportHero";
import AboutSection from "../components/sections/AboutSection";
import IncludedSection from "../components/sections/IncludedSection";
import AspectsSection from "../components/sections/AspectsSection";
import AudienceSection from "../components/sections/AudienceSection";
import HowItWorksSection from "../components/sections/HowItWorksSection";
import SamplePreviewSection from "../components/sections/SamplePreviewSection";
import PricingSection from "../components/sections/PricingSection";
import BookingModalProvider from "../components/booking/BookingModalProvider";
import useAstroReportFonts from "../hooks/useAstroReportFonts";
import { SECTION_IDS } from "../data/astroReportContent";
import { scrollToSection } from "../utils/scrollToSection";

const PAGE_TITLE = "Annual Astrology Report 2027 | Veda Structure";

/**
 * Annual Astrology Report 2027 landing page.
 * Rendered inside MainLayout, so the site navbar and footer wrap it.
 *
 * Phases 1–4: hero, About (`#report-details`), What's Included, Aspect-Wise
 * Predictions, Who Should Get This Report, How It Works, Sample Report Preview,
 * Pricing (`#book-report`). The Birth Details form is NOT part of the page: it
 * opens as a popup when a "Get your report" button is clicked (or when the URL is
 * `/astro-report#birth-details`). See components/booking/BookingModalProvider.jsx.
 */
const AnnualAstroReportPage = () => {
  useAstroReportFonts();
  const { hash } = useLocation();

  // Arriving with a hash should scroll to that section; SPA navigation doesn't do
  // this on its own. ("#birth-details" is the popup, handled by the provider.)
  useEffect(() => {
    if (!hash || hash === `#${SECTION_IDS.birthDetails}`) return undefined;
    const timer = setTimeout(() => scrollToSection(hash.slice(1)), 150);
    return () => clearTimeout(timer);
  }, [hash]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="ar-page overflow-x-clip">
      <BookingModalProvider>
        <AstroReportHero />
        <AboutSection />
        <IncludedSection />
        <AspectsSection />
        <AudienceSection />
        <HowItWorksSection />
        <PricingSection />
      </BookingModalProvider>
    </div>
  );
};

export default AnnualAstroReportPage;