import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import yagyaCatalogueService from "../../../services/yagyaCatalogueService";
import YagyaServiceListingHero from "../components/YagyaServiceListingHero";
import YagyaAboutSection from "../components/YagyaAboutSection";
import YagyaConceptSection from "../components/YagyaConceptSection";
import YagyaPurposeSection from "../components/YagyaPurposeSection";
import YagyaCategoryDiscovery from "../components/YagyaCategoryDiscovery";
import YagyaFeaturedSection from "../components/YagyaFeaturedSection";
import YagyaRitualComparisonSection from "../components/YagyaRitualComparisonSection";
import YagyaServiceCard from "../components/YagyaServiceCard";
import YagyaDurationSection from "../components/YagyaDurationSection";
import YagyaDailyTimelineSection from "../components/YagyaDailyTimelineSection";
import YagyaPerformanceSection from "../components/YagyaPerformanceSection";
import YagyaPanditTeamSection from "../components/YagyaPanditTeamSection";
import YagyaSamagriSection from "../components/YagyaSamagriSection";
import YagyaConfigurationPreview from "../components/YagyaConfigurationPreview";
import YagyaWorkflowSection from "../components/YagyaWorkflowSection";
import YagyaKashiSection from "../components/YagyaKashiSection";
import YagyaWhyChooseKashiSection from "../components/YagyaWhyChooseKashiSection";
import YagyaKashiMultiDayPlanning from "../components/YagyaKashiMultiDayPlanning";
import YagyaArrangementModes from "../components/YagyaArrangementModes";
import YagyaOnlineParticipationSection from "../components/YagyaOnlineParticipationSection";
import YagyaWhyVedaStructure from "../components/YagyaWhyVedaStructure";
import YagyaFaqSection from "../components/YagyaFaqSection";
import YagyaFinalCta from "../components/YagyaFinalCta";
import {
  Search,
  SlidersHorizontal,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FolderX,
} from "lucide-react";
import PujaKashiSection from "../components/PujaKashiSection";

const DURATION_FILTER_OPTIONS = [
  { label: "All Durations", value: "All" },
  { label: "3 Days", value: 3 },
  { label: "5 Days", value: 5 },
  { label: "7 Days", value: 7 },
  { label: "9 Days", value: 9 },
  { label: "11 Days", value: 11 },
];

const SORT_FILTER_OPTIONS = [
  { label: "Featured First", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
];

const PAGE_SIZE = 6;

const YagyaCatalogueListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categorySlug } = useParams();

  // Set SEO Title
  useEffect(() => {
    document.title =
      "Vedic Yagya Services in Kashi | Multi-Day Yagya | Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Filter & Pagination state synchronized with URL search params
  const currentCategory = categorySlug || searchParams.get("category") || "All";
  const currentPurpose = searchParams.get("purpose") || "All Purposes";
  const currentDuration = searchParams.get("duration") || "All";
  const currentMode = searchParams.get("mode") || "All";
  const currentSearch = searchParams.get("search") || "";
  const currentSort = searchParams.get("sortBy") || "featured";
  const currentPage = parseInt(searchParams.get("page"), 10) || 1;

  // Local Search Input state for responsive typing
  const [searchInput, setSearchInput] = useState(currentSearch);

  // Data states
  const [services, setServices] = useState([]);
  const [totalServices, setTotalServices] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTrigger, setRetryTrigger] = useState(0);

  // Auxiliary data: Categories
  const [categories, setCategories] = useState([]);

  // Load Categories for filter pills
  useEffect(() => {
    let isMounted = true;
    yagyaCatalogueService
      .getYagyaCategories()
      .then((catData) => {
        if (isMounted && Array.isArray(catData)) {
          setCategories(catData);
        }
      })
      .catch((err) => {
        console.error("Failed to load category filter pills:", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Helper to update query params
  const updateParams = useCallback(
    (newParams) => {
      setLoading(true);
      const merged = new URLSearchParams(searchParams);
      Object.entries(newParams).forEach(([k, v]) => {
        if (
          v === null ||
          v === undefined ||
          v === "" ||
          v === "All" ||
          v === "All Purposes" ||
          (k === "page" && v === 1) ||
          (k === "sortBy" && v === "featured")
        ) {
          merged.delete(k);
        } else {
          merged.set(k, String(v));
        }
      });
      setSearchParams(merged, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  // Fetch Services from API based on active query params
  useEffect(() => {
    let isMounted = true;

    const filterObj = {
      page: currentPage,
      limit: PAGE_SIZE,
      sortBy: currentSort,
    };

    if (currentSearch.trim()) filterObj.search = currentSearch.trim();
    if (
      currentCategory &&
      currentCategory !== "All" &&
      currentCategory !== "All Categories"
    ) {
      filterObj.category = currentCategory;
    }
    if (currentPurpose && currentPurpose !== "All Purposes") {
      filterObj.purpose = currentPurpose;
    }
    if (currentDuration && currentDuration !== "All") {
      filterObj.duration = currentDuration;
    }
    if (currentMode && currentMode !== "All") {
      filterObj.mode = currentMode;
    }

    yagyaCatalogueService
      .getYagyaServices(filterObj)
      .then((res) => {
        if (!isMounted) return;
        setServices(res.services || []);
        setTotalServices(res.total || 0);
        setTotalPages(res.totalPages || 1);
        setLoading(false);
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Yagya API catalogue fetch error:", err);
        setError(
          "Unable to load Vedic Yagya ceremonies. Please check your connection and try again.",
        );
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [
    currentPage,
    currentSearch,
    currentCategory,
    currentPurpose,
    currentDuration,
    currentMode,
    currentSort,
    retryTrigger,
  ]);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (currentCategory !== "All" && currentCategory !== "All Categories")
      count++;
    if (currentPurpose !== "All Purposes") count++;
    if (currentDuration !== "All") count++;
    if (currentMode !== "All") count++;
    if (currentSearch.trim() !== "") count++;
    return count;
  }, [
    currentCategory,
    currentPurpose,
    currentDuration,
    currentMode,
    currentSearch,
  ]);

  const handleResetFilters = () => {
    setLoading(true);
    setSearchInput("");
    const cleared = new URLSearchParams();
    setSearchParams(cleared, { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim(), page: 1 });
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    updateParams({ page: newPage });
    const el = document.getElementById("yagya-catalogue");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-veda-background text-veda-text">
      {/* 1. HERO SECTION */}
      <YagyaServiceListingHero />

      {/* 2. ABOUT YAGYA */}
      <YagyaAboutSection />

      {/* 3. DYNAMIC CATEGORY DISCOVERY SECTION */}
      <YagyaCategoryDiscovery limit={6} showViewAll={true} />

      {/* 4. WHAT IS A YAGYA? */}
      <YagyaConceptSection />

      {/* 5. FEATURED YAGYA OFFERINGS */}
      <YagyaFeaturedSection />

      {/* 6. WHY CHOOSE A MULTI-DAY YAGYA? (PURPOSE CARDS) */}
      <YagyaPurposeSection
        selectedPurpose={currentPurpose}
        onSelectPurpose={(purposeTitle) => {
          updateParams({ purpose: purposeTitle, page: 1 });
          const el = document.getElementById("yagya-catalogue");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* 7. DAILY TIMELINE */}
      {/* <YagyaDailyTimelineSection /> */}

      {/* 8. HOW A YAGYA IS PERFORMED */}
      <YagyaPerformanceSection />

      {/* 12. KASHI SECTION */}
      {/* <YagyaKashiSection /> */}

      {/* 13. WHY CHOOSE YAGYA IN KASHI */}
      <YagyaWhyChooseKashiSection />

      {/* 9. ARRANGEMENT MODES */}
      <YagyaArrangementModes />

      {/* 14. ONLINE YAGYA PARTICIPATION */}
      <YagyaOnlineParticipationSection />

      {/* 15. WHY VEDA STRUCTURE */}
      {/* <YagyaWhyVedaStructure /> */}

      {/* 16. YAGYA VS PUJA VS JAPA VS PATH */}
      {/* <YagyaRitualComparisonSection /> */}
      <PujaKashiSection />

      {/* 17. FAQ */}
      <YagyaFaqSection />

      {/* 18. FINAL CTA */}
      <YagyaFinalCta isLandingPage />
    </div>
  );
};

export default YagyaCatalogueListing;
