import HomaHero from "../components/homa/HomaHero";
import HomaAbout from "../components/homa/HomaAbout";
import HomaCategories from "../components/homa/HomaCategories";
import HomaPurpose from "../components/homa/HomaPurpose";
import HomaFeatured from "../components/homa/HomaFeatured";
import Significance from "../components/homa/Significance";
import Process from "../components/homa/Process";
import HomaSamagri from "../components/homa/HomaSamagri";
import HomaParticipation from "../components/homa/HomaParticipation";
import PujaKashiSection from "../components/PujaKashiSection";
import HomaFaq from "../components/homa/HomaFaq";
import HomaFinalCta from "../components/homa/HomaFinalCta";
import CatalogueStatus from "../components/homa/CatalogueStatus";
import useHomaCatalogue from "../hooks/useHomaCatalogue";
export default function HomaCatalogueListing() {
  const { services, matching, available, loading, error, onRetry } =
    useHomaCatalogue("Traditional Homa & Havan Ceremonies in Kashi");
  const status = loading ? (
    <CatalogueStatus error={error} onRetry={onRetry} />
  ) : null;
  return (
    <main className="bg-white text-veda-text">
      <HomaHero
        counts={
          loading ? null : [services.length, matching.length, available.length]
        }
      />
      <HomaAbout />
      <HomaCategories matching={matching} status={status} />
      <HomaPurpose services={services} />
      <HomaFeatured services={services} status={status} />
      <Significance />
      <Process />
      <HomaSamagri services={services} status={status} />
      <HomaParticipation remote={services.some((s) => s.isRemoteAvailable)} />
      <PujaKashiSection />
      <HomaFaq />
      <HomaFinalCta />
    </main>
  );
}
