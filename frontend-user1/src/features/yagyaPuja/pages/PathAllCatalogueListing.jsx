import PathDirectoryHero from "../components/PathDirectoryHero";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import pathCatalogueService, {
  mapApiPathServiceToUi,
} from "../services/pathCatalogueService";
import {
  PATH_CATEGORIES_DATA,
  PATH_CATALOGUE_LIST,
} from "../data/pathCatalogueData";
import PathCategoryCard from "../components/PathCategoryCard";
import PathServiceCard from "../components/PathServiceCard";
import PathFaqSection from "../components/PathFaqSection";
import PathFinalCta from "../components/PathFinalCta";
import {
  PageFade,
  Stagger,
  StaggerItem,
} from "../components/motion/PathMotion";
import { RefreshCw, ArrowRight } from "lucide-react";

const ALL_CATEGORIES_FAQS = [
  {
    q: "What is a sacred Path recitation?",
    a: "A Path is the systematic, unbroken recitation of sacred Vedic and Puranic scriptures—such as Sundarkand, Durga Saptashati, Bhagavad Gita, or Shri Rudram—chanted with classical Swara and devotion by trained Vedic scholars.",
  },
  {
    q: "Can a Path be performed remotely on my behalf?",
    a: "Yes. Your name, Gotra, and Sankalpa are consecrated in Kashi, allowing you to participate from anywhere without travelling.",
  },
  {
    q: "How long does each Path recitation take?",
    a: "A single-session Path like Aditya Hridaya or Sundarkand takes 1.5 to 4 hours. Multi-day Parayans such as Durga Saptashati or Ramcharitmanas Navah span 3 to 9 days.",
  },
  {
    q: "Are Puja Samagri and Pothi arrangements included?",
    a: "Yes. Essential recitation items including the sacred Granth, ghee lamp, sandalwood, akshat, and flowers are arranged as part of the Path.",
  },
];

const PathAllCatalogueListing = () => {
  const [categories, setCategories] = useState(PATH_CATEGORIES_DATA);
  const [loading, setLoading] = useState(true);

  const [recommendedServices, setRecommendedServices] = useState(() =>
    PATH_CATALOGUE_LIST.slice(0, 6).map(mapApiPathServiceToUi),
  );
  const [loadingRecommended, setLoadingRecommended] = useState(true);

  useEffect(() => {
    document.title = "All Path Categories in Kashi | Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    let isMounted = true;
    pathCatalogueService
      .getPathCategories()
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data) && data.length > 0) {
          const sorted = [...data].sort(
            (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
          );
          setCategories(sorted);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setCategories(PATH_CATEGORIES_DATA);
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    pathCatalogueService
      .getPathServices({ limit: 6, sortBy: "featured" })
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.services) && res.services.length > 0) {
          setRecommendedServices(res.services.slice(0, 6));
        }
        setLoadingRecommended(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setRecommendedServices(
          PATH_CATALOGUE_LIST.slice(0, 6).map(mapApiPathServiceToUi),
        );
        setLoadingRecommended(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <PageFade
      id="all-path-categories"
      className="veda-path-scope min-h-screen bg-white text-[#2B241D]"
    >
      <PathDirectoryHero categories />
      <section
        id="categories-grid"
        className="scroll-mt-40 border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mx-auto max-w-[680px] text-center">
            <h2 className="font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
              Path <span className="text-veda-primary">Categories</span>
            </h2>
          </div>

          <div className="mt-8">
            {loading ? (
              <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#F1E4CC] bg-white">
                <RefreshCw size={24} className="animate-spin text-[#B45309]" />
              </div>
            ) : (
              <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <StaggerItem key={cat.id || cat.slug} className="min-w-0">
                    <PathCategoryCard preview category={cat} />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </div>
        </div>
      </section>

      {/* Recommended Path Recitations (max 6 cards + View all) */}
      <section className="border-b border-[#F1E4CC] bg-white px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-[1280px]">
          <h2 className="text-center font-serif text-[28px] font-semibold leading-tight lg:text-[40px]">
            Recommended{" "}
            <span className="text-veda-primary">Path Recitations</span>
          </h2>
          <div className="mt-8">
            {loadingRecommended ? (
              <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB]">
                <RefreshCw size={24} className="animate-spin text-[#B45309]" />
              </div>
            ) : (
              <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                {recommendedServices.slice(0, 6).map((service) => (
                  <StaggerItem key={service.id || service.slug}>
                    <PathServiceCard showcase service={service} />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/yagya-puja/path/all-services"
              className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-sm font-bold text-veda-text shadow-md hover:bg-veda-secondary"
            >
              View All Path Services <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      {/* 4 FAQs */}
      <PathFaqSection faqs={ALL_CATEGORIES_FAQS} landing />

      {/* Final CTA */}
      <PathFinalCta />
    </PageFade>
  );
};

export default PathAllCatalogueListing;
