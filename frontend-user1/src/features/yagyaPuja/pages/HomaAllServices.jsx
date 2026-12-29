import DirectoryHero from "../components/homa/DirectoryHero";
import DirectoryServices from "../components/homa/DirectoryServices";
import HomaCategories from "../components/homa/HomaCategories";
import HomaFaq from "../components/homa/HomaFaq";
import HomaFinalCta from "../components/homa/HomaFinalCta";
import CatalogueStatus from "../components/homa/CatalogueStatus";
import useHomaCatalogue from "../hooks/useHomaCatalogue";
export default function HomaAllServices() {
  const { services, matching, available, loading, error, onRetry } =
    useHomaCatalogue("All Homa Services");
  const status = loading ? (
    <CatalogueStatus error={error} onRetry={onRetry} />
  ) : null;
  return (
    <main className="bg-white text-veda-text">
      <DirectoryHero />
      <DirectoryServices
        services={services}
        available={available}
        status={status}
      />
      <HomaCategories matching={matching} status={status} directory />
      <HomaFaq />
      <HomaFinalCta directory />
    </main>
  );
}
