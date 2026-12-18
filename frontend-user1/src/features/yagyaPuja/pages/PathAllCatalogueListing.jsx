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
  BlurText,
  Stagger,
  StaggerItem,
} from "../components/motion/PathMotion";
import { RefreshCw, ChevronRight, ArrowRight } from "lucide-react";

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
    PATH_CATALOGUE_LIST.slice(0, 4).map(mapApiPathServiceToUi)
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
            (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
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
      .getPathServices({ limit: 4, sortBy: "featured" })
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.services) && res.services.length > 0) {
          setRecommendedServices(res.services.slice(0, 4));
        }
        setLoadingRecommended(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setRecommendedServices(
          PATH_CATALOGUE_LIST.slice(0, 4).map(mapApiPathServiceToUi)
        );
        setLoadingRecommended(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <PageFade id="all-path-categories" className="veda-path-scope min-h-screen bg-white text-[#2B241D]">
      {/* Slim Header (no big image) */}
      <section className="border-b border-[#F1E4CC] bg-gradient-to-b from-[#FFF8EB] to-white px-5 pt-5 pb-8 sm:px-8 lg:px-12 lg:pt-7 lg:pb-10">
        <div className="mx-auto max-w-[1280px]">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-[14px] text-[#685C4F]"
          >
            <Link to="/" className="hover:text-[#2B241D]">
              Home
            </Link>
            <ChevronRight size={14} />
            <Link to="/yagya-puja/path" className="hover:text-[#2B241D]">
              Path
            </Link>
            <ChevronRight size={14} />
            <span className="font-semibold text-[#2B241D]">All Categories</span>
          </nav>

          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
            SCRIPTURE TRADITIONS
          </p>
          <h1 className="mt-2 font-serif text-[32px] font-semibold leading-[1.15] text-[#2B241D] lg:text-[42px]">
            <BlurText text="All Path & Recitation Categories" />
          </h1>
          <p className="mt-3 max-w-[680px] text-[16px] leading-relaxed text-[#685C4F]">
            Explore authentic Vedic scriptures, Stotras, and Puranic Parayans organized by tradition and performed by trained scholars in Kashi.
          </p>
        </div>
      </section>

      {/* Categories Grid: 4 per row on desktop (4 + 3 centred, no lone card) */}
      <section
        id="categories-grid"
        className="border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="max-w-[680px]">
            <h2 className="font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
              Path Categories
            </h2>
          </div>

          <div className="mt-8">
            {loading ? (
              <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-[#F1E4CC] bg-white">
                <RefreshCw size={24} className="animate-spin text-[#B45309]" />
              </div>
            ) : (
              <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:flex lg:flex-wrap lg:justify-center">
                {categories.map((cat) => (
                  <StaggerItem
                    key={cat.id || cat.slug}
                    className="lg:w-[calc(25%-18px)]"
                  >
                    <PathCategoryCard category={cat} />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </div>
        </div>
      </section>

      {/* Recommended Path Recitations (max 4 cards + View all) */}
      <section className="border-b border-[#F1E4CC] bg-white px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
                FEATURED RECITATIONS
              </p>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
                Recommended Path Recitations
              </h2>
            </div>
            <Link
              to="/yagya-puja/path#path-catalogue-heading"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#B45309] hover:text-[#2B241D]"
            >
              <span>View all</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-8">
            {loadingRecommended ? (
              <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB]">
                <RefreshCw size={24} className="animate-spin text-[#B45309]" />
              </div>
            ) : (
              <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {recommendedServices.slice(0, 4).map((service) => (
                  <StaggerItem key={service.id || service.slug}>
                    <PathServiceCard service={service} />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </div>
        </div>
      </section>

      {/* 4 FAQs */}
      <PathFaqSection faqs={ALL_CATEGORIES_FAQS} showCustomStrip={false} />

      {/* Final CTA */}
      <PathFinalCta />
    </PageFade>
  );
};

export default PathAllCatalogueListing;
