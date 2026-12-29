import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PublicSEO from "../../../components/common/PublicSEO";
import useHomaServiceDetails from "../hooks/useHomaServiceDetails";
import { Materials, Process } from "../components/HomaRitualSections";
import HomaDetailStatus from "../components/homa/details/HomaDetailStatus";
import HomaBreadcrumbs from "../components/homa/details/HomaBreadcrumbs";
import HomaGallery from "../components/homa/details/HomaGallery";
import HomaHeroSummary from "../components/homa/details/HomaHeroSummary";
import HomaSectionNav from "../components/homa/details/HomaSectionNav";
import HomaCeremonyAbout from "../components/homa/details/HomaCeremonyAbout";
import HomaPrasad from "../components/homa/details/HomaPrasad";
import HomaServiceFaq from "../components/homa/details/HomaServiceFaq";
import RelatedHomas from "../components/homa/details/RelatedHomas";
import MobileHomaBooking from "../components/homa/details/MobileHomaBooking";

export default function HomaServiceDetails() {
  const { slug } = useParams();
  return <HomaDetail key={slug} slug={slug} />;
}
function HomaDetail({ slug }) {
  const navigate = useNavigate();
  const { service, loading, error, relatedHomas } = useHomaServiceDetails(slug);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);
  if (!service) return <HomaDetailStatus loading={loading} error={error} />;
  const serviceFaqs =
    Array.isArray(service.faqs) && service.faqs.length > 0
      ? service.faqs
      : Array.isArray(service.faq) && service.faq.length > 0
        ? service.faq
        : [];

  const startingPrice = Number(service.startingPrice || service.basePrice || 0);
  const price = "\u20B9" + startingPrice.toLocaleString("en-IN");
  const handleBookNow = () => {
    navigate(`/yagya-puja/homa/${service.slug}/book`, {
      state: {
        service,
        configuration: {
          havanCount: service.availableHavanCounts?.[0] || 1,
          days: service.availableDays?.[0] || 1,
          location: service.kashiAvailable !== false ? "kashi" : "remote",
        },
      },
    });
  };
  return (
    <div className="veda-homa-scope min-h-screen bg-veda-background text-veda-text pb-24 lg:pb-16">
      <PublicSEO service={service} serviceType="homa" />
      <HomaBreadcrumbs service={service} />
      <section className="border-b border-veda-border bg-veda-background px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <HomaGallery service={service} />
            <HomaHeroSummary
              service={service}
              price={price}
              onBook={handleBookNow}
            />
          </div>
        </div>
      </section>
      <HomaSectionNav
        hasPrasad={Boolean(service.prasad)}
        hasFaqs={serviceFaqs.length > 0}
      />
      <HomaCeremonyAbout service={service} />
      <Materials service={service} />
      <Process />
      {service.prasad && <HomaPrasad prasad={service.prasad} />}
      {serviceFaqs.length > 0 && (
        <HomaServiceFaq name={service.name} serviceFaqs={serviceFaqs} />
      )}
      {relatedHomas.length > 0 && <RelatedHomas relatedHomas={relatedHomas} />}
      <MobileHomaBooking price={price} onBook={handleBookNow} />
    </div>
  );
}
