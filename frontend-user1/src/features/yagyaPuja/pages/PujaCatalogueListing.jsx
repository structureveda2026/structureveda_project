import { useEffect } from "react";
import PujaServiceListingHero from "../components/PujaServiceListingHero";
import PujaAboutSection from "../components/PujaAboutSection";
import PujaSankalpaProcess from "../components/PujaSankalpaProcess";
import PujaCategoryDiscovery from "../components/PujaCategoryDiscovery";
import PujaFeaturedSection from "../components/PujaFeaturedSection";
import PujaDurationSection from "../components/PujaDurationSection";
import PujaWorkflowSection from "../components/PujaWorkflowSection";
import PujaArrangementModes from "../components/PujaArrangementModes";
import PujaKashiSection from "../components/PujaKashiSection";
import PujaFaqSection from "../components/PujaFaqSection";
import PujaFinalCta from "../components/PujaFinalCta";

/**
 * PUJA CATEGORY LANDING PAGE (/yagya-puja/puja)
 * Category-first discovery architecture.
 * Displays a preview of maximum 6 active Puja Categories via PujaCategoryDiscovery.
 * Preview is strictly limited to 6 cards [slice(0, 6)].
 * Clicking a category navigates to /yagya-puja/puja/category/:categorySlug.
 * Clicking "View All Puja" navigates to /yagya-puja/puja/all.
 * Individual Puja services are NOT displayed on this page.
 */
const PujaCatalogueListing = () => {
  useEffect(() => {
    document.title = "Vedic Puja Categories in Kashi • Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen bg-veda-background text-veda-text">
      {/* 1. HERO SECTION */}
      <PujaServiceListingHero />

      {/* 2. ABOUT PUJA */}
      <PujaAboutSection />

      {/* 3. EXPLORE PUJA BY DEITY / CATEGORIES */}
      <PujaCategoryDiscovery limit={6} showViewAll={true} />

      {/* 5. FEATURED PUJA */}
      <PujaFeaturedSection />

      {/* 6. EVERY PUJA BEGINS WITH A SANKALPA */}
      <PujaSankalpaProcess surface="white" />

      {/* 7. PUJA DURATION */}
      <PujaDurationSection />

      {/* 8. HOW PUJA BOOKING WORKS */}
      <PujaWorkflowSection surface="white" />

      {/* 9. PERSONAL / FAMILY / REMOTE */}
      <PujaArrangementModes />

      {/* 10. PUJA IN KASHI */}
      <PujaKashiSection />

      {/* 11. FAQ ACCORDION */}
      <PujaFaqSection />

      {/* 12. FINAL CTA BANNER */}
      <PujaFinalCta />
    </div>
  );
};

export default PujaCatalogueListing;

