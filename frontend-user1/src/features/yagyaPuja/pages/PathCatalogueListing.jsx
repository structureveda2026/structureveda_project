import { useEffect } from "react";
import PathServiceDiscovery from "../components/PathServiceDiscovery";
import { PageFade } from "../components/motion/PathMotion";
import PathListingHero from "../components/PathListingHero";
import PathCategoryDiscovery from "../components/PathCategoryDiscovery";
import PathAboutSection from "../components/PathAboutSection";
import PathSignificanceSection from "../components/PathSignificanceSection";
import PathStepsSection from "../components/PathStepsSection";
import PathParticipateSection from "../components/PathParticipateSection";
import PathWhyVedaStructure from "../components/PathWhyVedaStructure";
import PathComparisonSection from "../components/PathComparisonSection";
import PathFaqSection from "../components/PathFaqSection";
import PathFinalCta from "../components/PathFinalCta";
import PujaKashiSection from "../components/PujaKashiSection";

const PathCatalogueListing = () => {
  useEffect(() => {
    document.title = "Path & Sacred Recitations in Kashi | Veda Structure";
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, []);

  const scrollToCatalogue = () => {
    const el = document.getElementById("path-catalogue-heading");
    if (el)
      el.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };

  const scrollToHowItWorks = () => {
    const el = document.getElementById("how-path-is-performed");
    if (el)
      el.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };

  return (
    <PageFade className="veda-path-scope min-h-screen bg-veda-background text-veda-text">
      {/* 1. HERO */}
      <PathListingHero
        onExploreClick={scrollToCatalogue}
        onHowItWorksClick={scrollToHowItWorks}
      />

      {/* 2. ABOUT PATH & RECITATION */}
      <PathAboutSection />

      {/* 3. EXPLORE PATH BY CATEGORY */}
      <PathCategoryDiscovery limit={6} />

      <PathServiceDiscovery />
      <PathSignificanceSection />
      <PathStepsSection />
      <PathParticipateSection />
      <PathWhyVedaStructure onProcessClick={scrollToHowItWorks} />
      <PujaKashiSection />

      <PathFaqSection landing />
      <PathFinalCta landing onExploreClick={scrollToCatalogue} />
    </PageFade>
  );
};

export default PathCatalogueListing;
