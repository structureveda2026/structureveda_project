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
import BookingFormSection from "../components/sections/BookingFormSection";
import useAstroReportFonts from "../hooks/useAstroReportFonts";
import { scrollToSection } from "../utils/scrollToSection";

const PAGE_TITLE = "Annual Astrology Report 2027 | Veda Structure";

/**
 * Annual Astrology Report 2027 landing page.
 * Rendered inside MainLayout, so the site navbar and footer wrap it.
 *
 * Phases 1–4: hero, About (`#report-details`), What's Included, Aspect-Wise
 * Predictions, Who Should Get This Report, How It Works, Sample Report Preview,
 * Pricing (`#book-report`) and the Birth Details form (`#birth-details`).
 * The form is UI + validation only; checkout is connected in Phase 5.
 */
const AnnualAstroReportPage = () => {
  useAstroReportFonts();
  const { hash } = useLocation();

  // Arriving with a hash (e.g. "Try again" from the payment status page) should
  // scroll to that section; SPA navigation doesn't do this on its own.
  useEffect(() => {
    if (!hash) return undefined;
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
      <AstroReportHero />
      <AboutSection />
      <IncludedSection />
      <AspectsSection />
      <AudienceSection />
      <HowItWorksSection />
      <SamplePreviewSection />
      <PricingSection />
      <BookingFormSection />
    </div>
  );
};

export default AnnualAstroReportPage;