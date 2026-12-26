import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MapPin,
  Clock,
  Calendar,
  Users,
  Hash,
  Package,
  Gift,
  Award,
  Globe,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { JAPA_CATALOGUE_LIST } from "../data/japaCatalogueData";
import japaCatalogueService, {
  mapApiJapaServiceDetailToUi,
  mapApiJapaServiceToUi,
  getJapaFallbackImage,
  getJapaServiceGallery,
} from "../../../services/japaCatalogueService";
import JapaServiceCard from "../components/JapaServiceCard";
import RitualRichTextDescription from "../components/RitualRichTextDescription";
import PublicSEO from "../../../components/common/PublicSEO";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";
import japaCtaBg from "../../../assets/images/japa-planner-banner.jpg";

const formatCount = (count) => {
  const num = Number(count) || 0;
  if (num >= 100000) return `${(num / 100000).toLocaleString("en-IN")} Lakh`;
  if (num >= 1000) return `${(num / 1000).toLocaleString("en-IN")}K`;
  return num.toLocaleString("en-IN");
};

const stripHtmlToPlainText = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
};

const selectPrioritizedRelatedServices = (
  allServices,
  currentSlug,
  categorySlug,
  maxCount = 3
) => {
  if (!Array.isArray(allServices)) return [];

  const normalizedCurrent = String(currentSlug || "").trim().toLowerCase();
  const normalizedCategory = String(categorySlug || "").trim().toLowerCase();

  const seenIds = new Set();
  const seenSlugs = new Set();
  const candidates = [];

  for (const item of allServices) {
    if (!item || !item.slug || !item.name) continue;
    const itemSlug = String(item.slug).trim().toLowerCase();
    if (itemSlug === normalizedCurrent) continue;
    if (item.active === false || item.isActive === false) continue;

    const idKey = item.id ? String(item.id) : null;
    if ((idKey && seenIds.has(idKey)) || seenSlugs.has(itemSlug)) continue;

    if (idKey) seenIds.add(idKey);
    seenSlugs.add(itemSlug);
    candidates.push(item);
  }

  const sameCategory = normalizedCategory
    ? candidates.filter(
        (item) =>
          String(item.category?.slug || "")
            .trim()
            .toLowerCase() === normalizedCategory
      )
    : [];

  const sameCategorySlugs = new Set(
    sameCategory.map((item) => String(item.slug).trim().toLowerCase())
  );

  const featuredFallback = candidates.filter(
    (item) =>
      !sameCategorySlugs.has(String(item.slug).trim().toLowerCase()) &&
      Boolean(item.isFeatured || item.featured)
  );

  const featuredSlugs = new Set(
    featuredFallback.map((item) => String(item.slug).trim().toLowerCase())
  );

  const remainingFallback = candidates.filter((item) => {
    const s = String(item.slug).trim().toLowerCase();
    return !sameCategorySlugs.has(s) && !featuredSlugs.has(s);
  });

  return [...sameCategory, ...featuredFallback, ...remainingFallback].slice(
    0,
    maxCount
  );
};

const JapaServiceDetailsContent = ({ slug }) => {
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailReloadKey, setDetailReloadKey] = useState(0);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [slideImageErrors, setSlideImageErrors] = useState({});
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const [relatedServices, setRelatedServices] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [relatedError, setRelatedError] = useState(null);
  const [relatedReloadKey, setRelatedReloadKey] = useState(0);

  // Sticky navigation layout measurements & scroll-spy
  const [headerHeight, setHeaderHeight] = useState(0);
  const [sectionNavHeight, setSectionNavHeight] = useState(52);
  const [activeSectionId, setActiveSectionId] = useState("japa-overview");

  const sectionNavWrapperRef = useRef(null);
  const navScrollRef = useRef(null);
  const navItemRefs = useRef({});
  const scrollLockRef = useRef({ locked: false, timer: null });

  // Scroll smoothly to top on slug navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  // Fetch service details from authoritative API with static fallback on failure
  useEffect(() => {
    let isMounted = true;

    async function loadService() {
      try {
        const data = await japaCatalogueService.getJapaServiceBySlug(slug);
        if (!isMounted) return;

        if (data) {
          setService(data);
          setLoading(false);
          return;
        }

        const fallback = JAPA_CATALOGUE_LIST.find((j) => j.slug === slug);
        if (fallback) {
          setService(mapApiJapaServiceDetailToUi(fallback));
          setLoading(false);
        } else {
          setService(null);
          setError("The requested Vedic Mantra Japa service could not be found.");
          setLoading(false);
        }
      } catch (err) {
        if (!isMounted) return;
        console.warn(
          `Japa service detail API error for ${slug}, checking fallback:`,
          err?.message || err
        );

        const fallback = JAPA_CATALOGUE_LIST.find((j) => j.slug === slug);
        if (fallback) {
          setService(mapApiJapaServiceDetailToUi(fallback));
          setLoading(false);
        } else {
          setService(null);
          setError(
            "Unable to load ceremony details. Please check your connection and try again."
          );
          setLoading(false);
        }
      }
    }

    loadService();

    return () => {
      isMounted = false;
    };
  }, [slug, detailReloadKey]);

  // Fetch related Japa services dynamically (prefer same category, then featured)
  useEffect(() => {
    let isMounted = true;

    japaCatalogueService
      .getJapaServices({ limit: 50, sortBy: "featured" })
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.services)) {
          const prioritized = selectPrioritizedRelatedServices(
            res.services,
            slug,
            service?.category?.slug,
            3
          );
          setRelatedServices(prioritized);
        } else {
          setRelatedServices([]);
        }
        setRelatedLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn(
          "Failed to load related Japa services, checking static fallback:",
          err?.message || err
        );
        const mappedFallback = JAPA_CATALOGUE_LIST.map(mapApiJapaServiceToUi);
        const prioritized = selectPrioritizedRelatedServices(
          mappedFallback,
          slug,
          service?.category?.slug,
          3
        );
        if (prioritized.length > 0) {
          setRelatedServices(prioritized);
          setRelatedError(null);
        } else {
          setRelatedServices([]);
          setRelatedError("Unable to load related Japa ceremonies right now.");
        }
        setRelatedLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug, service?.category?.slug, relatedReloadKey]);

  // Measure shared sticky site header & sticky nav heights safely
  useEffect(() => {
    const measureHeights = () => {
      const headerEl =
        document.querySelector("header[class*='sticky']") ||
        document.querySelector("header");
      if (headerEl) {
        const rect = headerEl.getBoundingClientRect();
        if (rect.height > 0) {
          setHeaderHeight(Math.round(rect.height));
        }
      }
      if (sectionNavWrapperRef.current) {
        const navRect = sectionNavWrapperRef.current.getBoundingClientRect();
        if (navRect.height > 0) {
          setSectionNavHeight(Math.round(navRect.height));
        }
      }
    };

    measureHeights();
    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureHeights);
      const headerEl =
        document.querySelector("header[class*='sticky']") ||
        document.querySelector("header");
      if (headerEl) observer.observe(headerEl);
      if (sectionNavWrapperRef.current) {
        observer.observe(sectionNavWrapperRef.current);
      }
    }
    window.addEventListener("resize", measureHeights, { passive: true });

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", measureHeights);
    };
  }, [service]);

  // Derived data availability for conditional sections & nav
  const variants = useMemo(() => {
    if (!service) return [];
    if (Array.isArray(service.variants) && service.variants.length > 0) {
      return service.variants;
    }
    if (Array.isArray(service.availableCounts) && service.availableCounts.length > 0) {
      return service.availableCounts.map((cnt) => ({
        count: Number(cnt),
        label: `${formatCount(cnt)} Japa`,
        startingPrice: service.startingPrice,
        estimatedDuration: service.completionWindow || "3–4 Days",
        minimumPandits: service.minimumPandits || 2,
        recommendedPandits: service.recommendedPandits || 3,
        dailyCapacity: service.dailyCapacityPerPandit || 0,
      }));
    }
    return [];
  }, [service]);

  const safeVariantIndex =
    selectedVariantIndex >= 0 && selectedVariantIndex < variants.length
      ? selectedVariantIndex
      : 0;

  const selectedVariant = variants[safeVariantIndex] || {
    count: service?.availableCounts?.[0] || 11000,
    label: `${formatCount(service?.availableCounts?.[0] || 11000)} Japa`,
    startingPrice: service?.startingPrice || 0,
    estimatedDuration: service?.completionWindow || "3–4 Days",
    minimumPandits: service?.minimumPandits || 2,
    recommendedPandits: service?.recommendedPandits || 3,
    dailyCapacity: service?.dailyCapacityPerPandit || 0,
  };

  const selectedPlanPrice = Number(
    selectedVariant?.startingPrice || service?.startingPrice || 0
  );

  const aboutRichHtml = useMemo(() => {
    if (!service) return "";
    return (service.description || service.fullDescription || "").trim();
  }, [service]);

  const plainFullDescription = useMemo(
    () => stripHtmlToPlainText(aboutRichHtml),
    [aboutRichHtml]
  );

  const heroSummary = useMemo(() => {
    if (!service) return "";
    const shortPlain = stripHtmlToPlainText(service.shortDescription);
    if (shortPlain) return shortPlain;
    return plainFullDescription;
  }, [service, plainFullDescription]);

  const hasAboutSection = Boolean(
    plainFullDescription ||
      service?.purpose ||
      service?.purposeDetails?.description
  );

  const hasPlansSection = variants.length > 0;

  const inclusionCards = useMemo(() => {
    if (!service) return [];
    const cards = [];

    if (Array.isArray(service.samagri) && service.samagri.length > 0) {
      cards.push({
        id: "samagri",
        Icon: Package,
        title: "Sacred Samagri",
        badge: `${service.samagri.length} Items Included`,
        items: service.samagri,
      });
    }

    if (service.prasad && String(service.prasad).trim()) {
      cards.push({
        id: "prasad",
        Icon: Gift,
        title: "Prasad Provision",
        badge: "Sacred Offerings",
        description: String(service.prasad).trim(),
      });
    }

    if (service.requiredSkills && String(service.requiredSkills).trim()) {
      cards.push({
        id: "skills",
        Icon: Award,
        title: "Purohit Qualifications",
        badge: "Trained Specialists",
        description: String(service.requiredSkills).trim(),
      });
    }

    if (service.dailyHours && String(service.dailyHours).trim()) {
      cards.push({
        id: "hours",
        Icon: Clock,
        title: "Daily Chanting Schedule",
        badge: service.completionWindow
          ? String(service.completionWindow).trim()
          : "Daily Cadence",
        description: `${String(service.dailyHours).trim()}${
          service.completionWindow
            ? ` across an estimated ${String(service.completionWindow).trim()} completion window.`
            : "."
        }`,
      });
    }

    if (service.isKashiAvailable || service.kashiAvailable) {
      cards.push({
        id: "kashi",
        Icon: MapPin,
        title: "Performed in Kashi",
        badge: "Sacred Location",
        description:
          "Available for in-person or designated Sankalp performance in Kashi (Varanasi).",
      });
    }

    if (service.isRemoteAvailable || service.remoteAvailable) {
      cards.push({
        id: "remote",
        Icon: Globe,
        title: "Remote Sankalpa Option",
        badge: "Global Participation",
        description:
          "Devotees living outside Kashi can participate remotely by submitting Name and Gotra details during booking.",
      });
    }

    return cards;
  }, [service]);

  const hasInclusionsSection = inclusionCards.length > 0;

  const faqItems = useMemo(() => {
    const raw = Array.isArray(service?.faq)
      ? service.faq
      : Array.isArray(service?.faqs)
      ? service.faqs
      : [];
    return raw
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const question = String(item.question || item.q || "").trim();
        const answer = String(item.answer || item.a || "").trim();
        return question && answer ? { question, answer } : null;
      })
      .filter(Boolean);
  }, [service]);

  const hasFaqsSection = faqItems.length > 0;
  const hasRelatedSection =
    relatedLoading || Boolean(relatedError) || relatedServices.length > 0;

  const navSections = useMemo(
    () =>
      [
        { id: "japa-overview", label: "Overview" },
        hasAboutSection && { id: "about-japa-service", label: "About This Japa" },
        hasPlansSection && { id: "japa-plans", label: "Japa Plans" },
        hasInclusionsSection && {
          id: "japa-inclusions",
          label: "Inclusions & Samagri",
        },
        hasFaqsSection && { id: "japa-faqs", label: "FAQs" },
        hasRelatedSection && { id: "related-japa", label: "Related Japa" },
      ].filter(Boolean),
    [
      hasAboutSection,
      hasPlansSection,
      hasInclusionsSection,
      hasFaqsSection,
      hasRelatedSection,
    ]
  );

  // Scroll-spy syncing active sticky tab
  useEffect(() => {
    if (!service || navSections.length === 0) return;

    const totalOffset = headerHeight + sectionNavHeight + 28;
    let rafId = null;

    const syncActiveSectionFromViewport = () => {
      if (scrollLockRef.current.locked) return;

      let currentId = navSections[0].id;
      for (const sec of navSections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= totalOffset) {
          currentId = sec.id;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        currentId = navSections[navSections.length - 1].id;
      }

      setActiveSectionId((prev) => (prev === currentId ? prev : currentId));
    };

    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncActiveSectionFromViewport();
      });
    };

    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(scheduleSync, {
        rootMargin: `-${totalOffset}px 0px -40% 0px`,
        threshold: [0, 0.1],
      });
      for (const sec of navSections) {
        const el = document.getElementById(sec.id);
        if (el) io.observe(el);
      }
    }

    window.addEventListener("scroll", scheduleSync, { passive: true });
    syncActiveSectionFromViewport();

    return () => {
      if (io) io.disconnect();
      window.removeEventListener("scroll", scheduleSync);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [service, navSections, headerHeight, sectionNavHeight]);

  // Keep active horizontal tab scrolled into view without vertical page jump
  useEffect(() => {
    const container = navScrollRef.current;
    const activeBtn = navItemRefs.current[activeSectionId];
    if (!container || !activeBtn) return;

    const targetLeft =
      activeBtn.offsetLeft -
      container.clientWidth / 2 +
      activeBtn.offsetWidth / 2;
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    const clampedLeft = Math.max(0, Math.min(targetLeft, maxScroll));

    if (Math.abs(container.scrollLeft - clampedLeft) > 4) {
      container.scrollTo({ left: clampedLeft, behavior: "smooth" });
    }
  }, [activeSectionId]);

  useEffect(() => {
    const scrollLock = scrollLockRef.current;
    return () => {
      if (scrollLock.timer) clearTimeout(scrollLock.timer);
    };
  }, []);

  const handleSelectSection = useCallback(
    (sectionId) => {
      const targetEl = document.getElementById(sectionId);
      if (!targetEl) return;

      setActiveSectionId(sectionId);
      scrollLockRef.current.locked = true;
      if (scrollLockRef.current.timer) {
        clearTimeout(scrollLockRef.current.timer);
      }
      scrollLockRef.current.timer = setTimeout(() => {
        scrollLockRef.current.locked = false;
      }, 700);

      const offset = headerHeight + sectionNavHeight + 12;
      const top = Math.max(
        0,
        targetEl.getBoundingClientRect().top + window.scrollY - offset
      );
      window.scrollTo({ top, behavior: "smooth" });
    },
    [headerHeight, sectionNavHeight]
  );

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-veda-background p-6 text-center">
        <div className="h-11 w-11 animate-spin rounded-full border-3 border-veda-primary border-t-transparent" />
        <p className="mt-4 font-serif text-[17px] text-veda-muted">
          Loading Sacred Mantra Japa Service...
        </p>
      </div>
    );
  }

  // Error / 404 state
  if (error || !service) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-veda-background p-6 text-center">
        <div className="max-w-[480px] rounded-2xl border border-veda-border bg-veda-surface p-8 shadow-xs">
          <Sparkles size={36} className="mx-auto text-veda-primary" />
          <h2 className="mt-3 font-serif text-[24px] font-bold text-veda-text">
            Mantra Japa Not Found
          </h2>
          <p className="mt-2 text-[14px] text-veda-muted">
            {error || "The requested Japa service could not be located."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setLoading(true);
                setDetailReloadKey((k) => k + 1);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-veda-border bg-veda-surface-tint px-5 py-2.5 text-[13px] font-bold text-veda-text transition-colors hover:border-veda-primary"
            >
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
            <Link
              to="/yagya-puja/japa/all"
              className="rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text transition-all hover:bg-veda-primary-hover"
            >
              Browse All Japa
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fallbackBaseImg = getJapaFallbackImage(service.slug);

  const galleryImages =
    Array.isArray(service.gallery) && service.gallery.length > 0
      ? service.gallery
      : getJapaServiceGallery(service.slug, service.image);

  const safeSlideIndex =
    currentSlide >= 0 && currentSlide < galleryImages.length ? currentSlide : 0;

  const handleSlideError = (idx) => {
    setSlideImageErrors((prev) => ({ ...prev, [idx]: true }));
  };

  const currentSlideSrc = slideImageErrors[safeSlideIndex]
    ? fallbackBaseImg
    : galleryImages[safeSlideIndex] || fallbackBaseImg;

  const kashiSupported = Boolean(service.isKashiAvailable || service.kashiAvailable);
  const remoteSupported = Boolean(
    service.isRemoteAvailable || service.remoteAvailable
  );

  const heroLocationLabel =
    kashiSupported && remoteSupported
      ? "Kashi Kshetra & Remote Sankalpa"
      : kashiSupported
      ? "Performed in Kashi (Varanasi)"
      : remoteSupported
      ? "Remote Sankalpa Available"
      : null;

  const stickyScrollMargin = headerHeight + sectionNavHeight + 16;

  // Dynamic alternating backgrounds ensuring no two adjacent visible sections share a background
  const postHeroSections = [
    hasAboutSection && "about",
    hasPlansSection && "plans",
    hasInclusionsSection && "inclusions",
    hasFaqsSection && "faqs",
    hasRelatedSection && "related",
    "finalCta",
  ].filter(Boolean);

  const sectionBg = Object.fromEntries(
    postHeroSections.map((key, idx) => [
      key,
      idx % 2 === 0 ? "bg-veda-surface-tint" : "bg-veda-background",
    ])
  );

  const bookingUrl = selectedVariant?.count
    ? `/yagya-puja/japa/${service.slug}/book?count=${selectedVariant.count}`
    : `/yagya-puja/japa/${service.slug}/book`;

  const bookingState = {
    service,
    selectedVariant,
  };

  const showAboutExpand = plainFullDescription.length > 320;
  const aboutFadeFromClass =
    sectionBg.about === "bg-veda-surface-tint"
      ? "from-veda-surface-tint via-veda-surface-tint/75 to-transparent"
      : "from-veda-background via-veda-background/75 to-transparent";

  return (
    <div className="veda-japa-scope min-h-screen bg-veda-background text-veda-text">
      <PublicSEO service={service} serviceType="japa" />

      {/* =========================================================
          1. BREADCRUMB NAVIGATION
      ========================================================== */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-veda-border bg-veda-surface px-4 py-3.5 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-veda-muted">
          <Link to="/" className="transition-colors hover:text-veda-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to="/yagya-puja"
            className="transition-colors hover:text-veda-primary"
          >
            Yagya &amp; Puja
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to="/yagya-puja/japa"
            className="transition-colors hover:text-veda-primary"
          >
            Japa
          </Link>
          {service.category?.slug && service.category?.name && (
            <>
              <span aria-hidden="true">/</span>
              <Link
                to={`/yagya-puja/japa/category/${service.category.slug}`}
                className="transition-colors hover:text-veda-primary"
              >
                {service.category.name}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-veda-text">{service.name}</span>
        </div>
      </nav>

      {/* =========================================================
          2. HERO / SERVICE OVERVIEW
      ========================================================== */}
      <section
        id="japa-overview"
        style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
        className="relative border-b border-veda-border bg-gradient-to-b from-veda-surface-tint/45 via-veda-background to-veda-background px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="grid items-start gap-8 md:grid-cols-12 md:gap-9 lg:gap-12">
            {/* Left Column: Image Gallery */}
            <div className="md:col-span-6">
              <div className="group relative overflow-hidden rounded-[26px] border border-veda-border bg-veda-surface p-2 shadow-[0_14px_40px_rgba(80,60,30,0.08)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[#1f160f]">
                  <img
                    src={currentSlideSrc}
                    alt={`${service.name} - view ${safeSlideIndex + 1}`}
                    onError={() => handleSlideError(safeSlideIndex)}
                    className="h-full w-full object-cover object-center transition-all duration-500"
                    loading="eager"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b120a]/65 via-transparent to-black/15" />

                  {/* Featured Japa Badge */}
                  {(service.isFeatured || service.featured) && (
                    <div className="absolute left-3.5 top-3.5 z-10 sm:left-4 sm:top-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#1c130b]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-md">
                        <Sparkles size={11} className="text-veda-primary" />
                        Featured Japa
                      </span>
                    </div>
                  )}

                  {/* Wishlist Heart */}
                  <div className="absolute right-3.5 top-3.5 z-10 sm:right-4 sm:top-4">
                    <WishlistHeartButton
                      itemType="japa"
                      itemId={service.id}
                      slug={service.slug}
                      name={service.name}
                    />
                  </div>

                  {/* Subtle Location / Participation Overlay */}
                  {heroLocationLabel && (
                    <div
                      className={`pointer-events-none absolute bottom-3.5 left-3.5 z-10 sm:bottom-4 sm:left-4 ${
                        galleryImages.length > 1
                          ? "max-w-[66%] sm:max-w-[70%]"
                          : "max-w-[85%]"
                      }`}
                    >
                      <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-[11.5px] font-medium text-[#f5e8d2] backdrop-blur-sm">
                        <MapPin
                          size={13}
                          className="shrink-0 text-veda-primary"
                        />
                        <span className="truncate">{heroLocationLabel}</span>
                      </span>
                    </div>
                  )}

                  {/* Previous / Next Controls & Pagination Dots */}
                  {galleryImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentSlide((prev) =>
                            prev === 0 ? galleryImages.length - 1 : prev - 1
                          )
                        }
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentSlide((prev) =>
                            prev === galleryImages.length - 1 ? 0 : prev + 1
                          )
                        }
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                      >
                        <ChevronRight size={18} />
                      </button>

                      <div className="absolute bottom-3.5 right-3.5 z-10 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1.5 backdrop-blur-sm sm:bottom-4 sm:right-4">
                        {galleryImages.map((imgSrc, idx) => (
                          <button
                            key={`dot-${imgSrc}-${idx}`}
                            type="button"
                            onClick={() => setCurrentSlide(idx)}
                            aria-label={`View image ${idx + 1}`}
                            aria-current={
                              idx === safeSlideIndex ? "true" : undefined
                            }
                            className={`h-1.5 cursor-pointer rounded-full transition-all focus:outline-none focus-visible:ring-1 focus-visible:ring-veda-focus ${
                              idx === safeSlideIndex
                                ? "w-4 bg-veda-primary"
                                : "w-1.5 bg-white/60 hover:bg-white"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip */}
                {galleryImages.length > 1 && (
                  <div className="veda-no-scrollbar mt-2 flex gap-2.5 overflow-x-auto px-1 pb-1">
                    {galleryImages.map((img, i) => {
                      const thumbSrc = slideImageErrors[i]
                        ? fallbackBaseImg
                        : img;
                      const isActiveThumb = safeSlideIndex === i;
                      return (
                        <button
                          key={`thumb-${img}-${i}`}
                          type="button"
                          onClick={() => setCurrentSlide(i)}
                          aria-label={`Select gallery image ${i + 1}`}
                          aria-pressed={isActiveThumb}
                          className={`relative h-16 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus ${
                            isActiveThumb
                              ? "border-veda-primary ring-2 ring-veda-primary/25 shadow-xs"
                              : "border-veda-border opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={thumbSrc}
                            alt=""
                            onError={() => handleSlideError(i)}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Service Information & Synchronized Plan CTA */}
            <div className="space-y-4 md:col-span-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary/35 bg-veda-surface-tint px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-veda-primary-hover">
                  <Sparkles size={11} className="shrink-0 text-veda-primary" />
                  <span>{service.category?.name || "VEDIC JAPA ANUSHTHAN"}</span>
                </span>
              </div>

              <h1 className="font-serif text-[28px] font-bold leading-[1.15] tracking-[-0.015em] text-veda-text md:text-[32px] lg:text-[38px] xl:text-[40px]">
                {service.name}
              </h1>

              {heroSummary && (
                <p className="line-clamp-3 text-[14.5px] leading-relaxed text-veda-muted sm:line-clamp-4">
                  {heroSummary}
                </p>
              )}

              {/* Concise Service Metadata Chips (real API fields only) */}
              {(service.category?.name ||
                service.dailyHours ||
                service.completionWindow ||
                selectedVariant?.recommendedPandits > 0 ||
                kashiSupported ||
                remoteSupported) && (
                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                  {service.category?.slug && service.category?.name ? (
                    <Link
                      to={`/yagya-puja/japa/category/${service.category.slug}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs transition-colors hover:border-veda-primary hover:bg-veda-surface-tint"
                    >
                      <Sparkles
                        size={14}
                        className="shrink-0 text-veda-primary"
                      />
                      <span>{service.category.name}</span>
                    </Link>
                  ) : null}

                  {service.dailyHours && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <Clock size={14} className="shrink-0 text-veda-primary" />
                      <span>{service.dailyHours}</span>
                    </div>
                  )}

                  {(selectedVariant?.estimatedDuration ||
                    service.completionWindow) && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <Calendar
                        size={14}
                        className="shrink-0 text-veda-primary"
                      />
                      <span>
                        {selectedVariant?.estimatedDuration ||
                          service.completionWindow}
                      </span>
                    </div>
                  )}

                  {selectedVariant?.recommendedPandits > 0 && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <Users size={14} className="shrink-0 text-veda-primary" />
                      <span>
                        {selectedVariant.minimumPandits &&
                        selectedVariant.minimumPandits <
                          selectedVariant.recommendedPandits
                          ? `${selectedVariant.minimumPandits}–${selectedVariant.recommendedPandits} Vedic Purohits`
                          : `${selectedVariant.recommendedPandits} Vedic Purohits`}
                      </span>
                    </div>
                  )}

                  {kashiSupported && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <MapPin
                        size={14}
                        className="shrink-0 text-veda-primary"
                      />
                      <span>Kashi Kshetra</span>
                    </div>
                  )}

                  {remoteSupported && (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
                      <Globe size={14} className="shrink-0 text-veda-primary" />
                      <span>Remote Sankalpa</span>
                    </div>
                  )}
                </div>
              )}

              {/* Sacred Mantra Callout */}
              {service.mantra && (
                <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-4 sm:p-5">
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-veda-primary-hover">
                    SACRED MANTRA TEXT
                  </span>
                  <p className="mt-1.5 font-serif text-[17px] font-semibold leading-relaxed text-veda-text sm:text-[18px]">
                    {service.mantra}
                  </p>
                  {service.mantraMeaning && (
                    <p className="mt-2 text-[13px] italic leading-relaxed text-veda-muted">
                      {service.mantraMeaning}
                    </p>
                  )}
                </div>
              )}

              {/* Synchronized Selected Plan Price & Primary CTA */}
              <div className="mt-2 flex flex-col items-stretch justify-between gap-4 border-t border-veda-border pt-5 sm:flex-row sm:flex-wrap sm:items-center">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-veda-muted">
                    {selectedVariant?.label
                      ? `${selectedVariant.label} Dakshina`
                      : "Starting Dakshina"}
                  </span>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                    <span className="font-serif text-[30px] font-bold leading-none text-veda-text sm:text-[34px]">
                      ₹{selectedPlanPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[12px] font-medium text-veda-muted">
                      Gotra Sankalp &amp; Designated Purohits
                    </span>
                  </div>
                </div>

                <Link
                  to={bookingUrl}
                  state={bookingState}
                  className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 text-[14.5px] font-bold text-veda-text shadow-[0_10px_24px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
                >
                  <span>Book Japa Anushthan</span>
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. STICKY HORIZONTAL SECTION NAVIGATION BAR
      ========================================================== */}
      {navSections.length > 0 && (
        <div
          ref={sectionNavWrapperRef}
          style={{ top: `${headerHeight}px` }}
          className="sticky z-40 border-b border-veda-border bg-veda-background/95 shadow-[0_2px_10px_rgba(43,36,29,0.04)] backdrop-blur-md"
        >
          <nav
            ref={navScrollRef}
            aria-label="Japa ceremony sections"
            className="veda-no-scrollbar mx-auto flex max-w-[1200px] flex-nowrap items-center gap-4 overflow-x-auto px-4 sm:gap-6 sm:px-6 lg:px-8"
          >
            {navSections.map((sec) => {
              const isActive = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  ref={(el) => {
                    if (el) navItemRefs.current[sec.id] = el;
                  }}
                  type="button"
                  onClick={() => handleSelectSection(sec.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative shrink-0 cursor-pointer whitespace-nowrap border-b-[2.5px] py-3.5 text-[13px] transition-colors focus:outline-none focus-visible:text-veda-primary-hover ${
                    isActive
                      ? "border-veda-primary font-bold text-veda-text"
                      : "border-transparent font-medium text-veda-muted hover:text-veda-text"
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* =========================================================
          4. ABOUT THIS JAPA CEREMONY
      ========================================================== */}
      {hasAboutSection && (
        <section
          id="about-japa-service"
          style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
          className={`border-b border-veda-border ${sectionBg.about} px-4 py-12 sm:px-6 sm:py-14 lg:px-8`}
        >
          <div className="mx-auto max-w-[1100px]">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-primary-hover">
                SACRED TRADITION
              </p>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[34px]">
                About This{" "}
                <span className="text-veda-primary">Japa Ceremony</span>
              </h2>
              <div className="mx-auto mt-4 h-[2px] w-14 rounded-full bg-veda-primary" />
            </div>

            <div className="mx-auto mt-8 max-w-[900px]">
              {aboutRichHtml && (
                <>
                  <div
                    id="about-japa-rich-content"
                    className={`relative overflow-hidden transition-all duration-300 ${
                      !showAboutExpand || isAboutExpanded
                        ? "max-h-none"
                        : "max-h-[190px]"
                    }`}
                  >
                    <RitualRichTextDescription content={aboutRichHtml} />

                    {showAboutExpand && !isAboutExpanded && (
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute bottom-0 left-0 h-12 w-full bg-gradient-to-t ${aboutFadeFromClass}`}
                      />
                    )}
                  </div>

                  {showAboutExpand && (
                    <div className="mt-3 text-center">
                      <button
                        type="button"
                        onClick={() => setIsAboutExpanded((prev) => !prev)}
                        aria-expanded={isAboutExpanded}
                        aria-controls="about-japa-rich-content"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-veda-primary-hover transition-colors hover:bg-veda-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                      >
                        <span>{isAboutExpanded ? "See Less" : "See More"}</span>
                        <ChevronDown
                          size={16}
                          className={`transition-transform duration-300 ${
                            isAboutExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </>
              )}

              {(service.purpose || service.purposeDetails?.description) && (
                <div className="mt-7 border-t border-veda-border/70 pt-6">
                  <div className="flex items-start gap-3 text-[14.5px] leading-relaxed text-veda-muted">
                    <Sparkles
                      size={17}
                      className="mt-1 shrink-0 text-veda-primary"
                    />
                    <div className="space-y-1.5">
                      {service.purpose && (
                        <p>
                          <strong className="font-semibold text-veda-text">
                            Traditional Sankalpa Purpose:
                          </strong>{" "}
                          {service.purpose}
                        </p>
                      )}
                      {service.purposeDetails?.description && (
                        <p>{service.purposeDetails.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          5. PRESCRIBED JAPA COUNTS & ANUSHTHAN PLANS
      ========================================================== */}
      {hasPlansSection && (
        <section
          id="japa-plans"
          style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
          className={`border-b border-veda-border ${sectionBg.plans} px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="mx-auto max-w-[700px] text-center">
              <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-primary-hover">
                SERVICE SPECIFIC RECITATIONS
              </span>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                Prescribed Counts for{" "}
                <span className="text-veda-primary">{service.name}</span>
              </h2>
              <p className="mx-auto mt-2.5 text-[14.5px] leading-relaxed text-veda-muted">
                Select a recitation plan below to update your pricing and launch
                booking with that configuration preselected.
              </p>
              <div className="mx-auto mt-4 h-[2px] w-14 rounded-full bg-veda-primary" />
            </div>

            {/* Balanced Grid Supporting 1, 2, 3 or 4 Variants */}
            <div
              className={`mt-10 grid gap-5 ${
                variants.length === 1
                  ? "mx-auto max-w-md grid-cols-1"
                  : variants.length === 2
                  ? "mx-auto max-w-3xl grid-cols-1 sm:grid-cols-2"
                  : variants.length === 3
                  ? "grid-cols-1 md:grid-cols-3"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
              }`}
            >
              {variants.map((v, idx) => {
                const isSelected = safeVariantIndex === idx;
                const dailyCapacity = Number(
                  v.dailyCapacity || service.dailyCapacityPerPandit || 0
                );
                const planPrice = Number(
                  v.startingPrice || service.startingPrice || 0
                );

                return (
                  <button
                    key={v.count || idx}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedVariantIndex(idx)}
                    className={`relative flex cursor-pointer flex-col justify-between rounded-[22px] border p-6 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus ${
                      isSelected
                        ? "border-veda-primary bg-veda-surface shadow-[0_12px_30px_rgba(252,163,18,0.16)] ring-2 ring-veda-primary/35"
                        : "border-veda-border bg-veda-surface hover:-translate-y-0.5 hover:border-veda-primary/70 hover:shadow-[0_8px_22px_rgba(43,36,29,0.06)]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-veda-primary-hover">
                          <Hash size={12} className="text-veda-primary" />
                          Plan {idx + 1}
                        </span>
                        {isSelected && (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-veda-primary text-veda-text">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-serif text-[23px] font-bold text-veda-text">
                        {v.label || `${formatCount(v.count)} Japa`}
                      </h3>

                      <div className="mt-4 space-y-2.5 border-t border-veda-border pt-3.5 text-[13px] text-veda-muted">
                        {v.estimatedDuration && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5">
                              <Calendar
                                size={13}
                                className="shrink-0 text-veda-primary"
                              />
                              <span>Duration</span>
                            </span>
                            <span className="font-semibold text-veda-text">
                              {v.estimatedDuration}
                            </span>
                          </div>
                        )}

                        {v.recommendedPandits > 0 && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5">
                              <Users
                                size={13}
                                className="shrink-0 text-veda-primary"
                              />
                              <span>Purohits</span>
                            </span>
                            <span className="font-semibold text-veda-text">
                              {v.minimumPandits &&
                              v.minimumPandits < v.recommendedPandits
                                ? `${v.minimumPandits}–${v.recommendedPandits} Priests`
                                : `${v.recommendedPandits} Priests`}
                            </span>
                          </div>
                        )}

                        {dailyCapacity > 0 && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5">
                              <Clock
                                size={13}
                                className="shrink-0 text-veda-primary"
                              />
                              <span>Daily Pace</span>
                            </span>
                            <span className="font-semibold text-veda-text">
                              {dailyCapacity.toLocaleString("en-IN")} / Priest
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between border-t border-veda-border/60 pt-2.5">
                          <span className="font-semibold text-veda-text">
                            Dakshina
                          </span>
                          <span className="font-serif text-[20px] font-bold text-veda-primary-hover">
                            ₹{planPrice.toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-veda-border pt-3 text-center">
                      <span
                        className={`text-[12px] font-bold ${
                          isSelected
                            ? "text-veda-primary-hover"
                            : "text-veda-muted"
                        }`}
                      >
                        {isSelected ? "Selected Plan" : "Select This Plan"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Plan Summary Banner */}
            <div className="mx-auto mt-10 max-w-[840px] rounded-[24px] border border-veda-primary/40 bg-veda-surface-tint p-6 shadow-xs">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="inline-block rounded-full border border-veda-primary/30 bg-veda-surface px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-veda-primary-hover">
                    Selected Anushthan Plan
                  </span>
                  <h3 className="mt-1.5 font-serif text-[22px] font-bold text-veda-text">
                    {selectedVariant.label ||
                      `${formatCount(selectedVariant.count)} Japa`}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-veda-muted">
                    {selectedVariant.estimatedDuration ||
                      service.completionWindow ||
                      "Traditional Schedule"}
                    {selectedVariant.recommendedPandits > 0
                      ? ` • ${
                          selectedVariant.minimumPandits &&
                          selectedVariant.minimumPandits <
                            selectedVariant.recommendedPandits
                            ? `${selectedVariant.minimumPandits}–${selectedVariant.recommendedPandits}`
                            : selectedVariant.recommendedPandits
                        } Vedic Priests`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="sm:text-right">
                    <span className="block text-[10.5px] font-bold uppercase tracking-wider text-veda-muted">
                      Plan Dakshina
                    </span>
                    <span className="font-serif text-[26px] font-bold leading-none text-veda-text">
                      ₹{selectedPlanPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <Link
                    to={bookingUrl}
                    state={bookingState}
                    className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-6 py-3 text-[13.5px] font-bold text-veda-text shadow-[0_6px_18px_rgba(252,163,18,0.28)] transition-all hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    <span>Book Selected Plan</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          6. RITUAL INCLUSIONS, SAMAGRI & ARRANGEMENTS
      ========================================================== */}
      {hasInclusionsSection && (
        <section
          id="japa-inclusions"
          style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
          className={`border-b border-veda-border ${sectionBg.inclusions} px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="mx-auto mb-10 max-w-[700px] text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-primary-hover">
                SERVICE ARRANGEMENTS
              </p>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                Inclusions, Samagri &amp;{" "}
                <span className="text-veda-primary">Arrangements</span>
              </h2>
              <p className="mx-auto mt-2.5 text-[14.5px] leading-relaxed text-veda-muted">
                Verified materials, Purohit arrangements, and participation
                details prescribed for {service.name}.
              </p>
              <div className="mx-auto mt-4 h-[2px] w-14 rounded-full bg-veda-primary" />
            </div>

            <div
              className={`grid items-stretch gap-5 ${
                inclusionCards.length === 1
                  ? "mx-auto max-w-xl grid-cols-1"
                  : inclusionCards.length === 2
                  ? "mx-auto max-w-4xl grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {inclusionCards.map((card) => {
                const CardIcon = card.Icon || CheckCircle2;
                return (
                  <article
                    key={card.id}
                    className="group relative flex h-full items-start gap-4 overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface p-5 shadow-[0_5px_20px_rgba(43,36,29,0.045)] transition-all duration-300 hover:-translate-y-0.5 hover:border-veda-primary/65 hover:shadow-[0_12px_28px_rgba(252,163,18,0.12)] sm:p-6"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-veda-primary/25 bg-veda-surface-tint text-veda-primary-hover transition-colors group-hover:border-veda-primary/50 group-hover:bg-veda-primary/10">
                      <CardIcon size={21} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-[18px] font-semibold leading-snug text-veda-text">
                        {card.title}
                      </h3>

                      {Array.isArray(card.items) && card.items.length > 0 ? (
                        <ul className="mt-2.5 flex flex-wrap gap-1.5">
                          {card.items.map((item) => (
                            <li
                              key={item}
                              className="inline-flex items-center gap-1 rounded-lg border border-veda-border bg-veda-surface-tint px-2.5 py-1 text-[12px] font-medium text-veda-text"
                            >
                              <CheckCircle2
                                size={12}
                                className="shrink-0 text-veda-primary"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : card.description ? (
                        <p className="mt-2 text-[13.5px] leading-relaxed text-veda-muted">
                          {card.description}
                        </p>
                      ) : null}

                      {card.badge && (
                        <div className="mt-3">
                          <span className="inline-flex items-center rounded-full border border-veda-primary/25 bg-veda-surface-tint px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-veda-primary-hover">
                            {card.badge}
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          7. CEREMONY FAQS (FROM API service.faq)
      ========================================================== */}
      {hasFaqsSection && (
        <section
          id="japa-faqs"
          style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
          className={`border-b border-veda-border ${sectionBg.faqs} px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}
        >
          <div className="mx-auto max-w-[1100px]">
            <div className="mx-auto mb-10 max-w-[680px] text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-primary-hover">
                COMMON QUESTIONS
              </p>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                Frequently Asked{" "}
                <span className="text-veda-primary">Questions</span>
              </h2>
              <div className="mx-auto mt-4 h-[2px] w-14 rounded-full bg-veda-primary" />
            </div>

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
              {faqItems.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                const panelId = `japa-faq-panel-${idx}`;
                const buttonId = `japa-faq-button-${idx}`;

                return (
                  <div
                    key={`${faq.question}-${idx}`}
                    className={`overflow-hidden rounded-[20px] border bg-veda-surface transition-all duration-200 ${
                      isOpen
                        ? "border-veda-primary shadow-[0_10px_26px_rgba(252,163,18,0.12)]"
                        : "border-veda-border shadow-[0_4px_14px_rgba(43,36,29,0.04)] hover:border-veda-primary/60"
                    }`}
                  >
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-veda-surface-tint/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:px-6 sm:py-5"
                    >
                      <span className="font-serif text-[16.5px] font-bold leading-snug text-veda-text sm:text-[17.5px]">
                        {faq.question}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-primary-hover">
                        <ChevronDown
                          size={16}
                          className={`transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    {isOpen && faq.answer && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className="veda-faq-answer border-t border-veda-border/70 bg-veda-surface-tint/35 px-5 py-4 text-[14px] leading-relaxed text-veda-muted sm:px-6 sm:py-5"
                      >
                        <RitualRichTextDescription content={faq.answer} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          8. RELATED JAPA CEREMONIES
      ========================================================== */}
      {hasRelatedSection && (
        <section
          id="related-japa"
          style={{ scrollMarginTop: `${stickyScrollMargin}px` }}
          className={`border-b border-veda-border ${
            sectionBg.related || "bg-veda-surface-tint"
          } px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="mx-auto mb-10 max-w-[700px] text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-primary-hover">
                CONTINUE YOUR PRACTICE
              </p>
              <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px]">
                Explore Other{" "}
                <span className="text-veda-primary">Mantra Japa</span>
              </h2>
              <p className="mx-auto mt-2.5 text-[14.5px] leading-relaxed text-veda-muted">
                Traditional Vedic mantra recitations tailored to deity traditions
                and personal Sankalpa.
              </p>
              <div className="mx-auto mt-4 h-[2px] w-14 rounded-full bg-veda-primary" />
            </div>

            {relatedLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-xs animate-pulse"
                  >
                    <div className="aspect-[16/10] w-full bg-veda-border/60" />
                    <div className="space-y-3 p-5">
                      <div className="h-5 w-3/4 rounded bg-veda-border/75" />
                      <div className="h-3.5 w-full rounded bg-veda-border/45" />
                      <div className="h-3.5 w-2/3 rounded bg-veda-border/45" />
                    </div>
                  </div>
                ))}
              </div>
            ) : relatedError ? (
              <div
                role="alert"
                className="mx-auto max-w-lg rounded-[20px] border border-veda-border bg-veda-surface p-8 text-center"
              >
                <p className="text-[14px] text-veda-muted">{relatedError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setRelatedError(null);
                    setRelatedLoading(true);
                    setRelatedReloadKey((k) => k + 1);
                  }}
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-5 py-2 text-[13px] font-bold text-veda-text hover:bg-veda-primary-hover"
                >
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </button>
              </div>
            ) : relatedServices.length > 0 ? (
              <>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedServices.map((rel) => (
                    <JapaServiceCard key={rel.id || rel.slug} service={rel} />
                  ))}
                </div>

                <div className="mt-10 text-center">
                  <Link
                    to="/yagya-puja/japa/all"
                    className="group inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-surface px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-2xs transition-all hover:bg-veda-primary hover:shadow-[0_6px_18px_rgba(252,163,18,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    <span>Explore All Japa</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </>
            ) : null}
          </div>
        </section>
      )}

      {/* =========================================================
          9. FINAL BOOKING CTA BANNER
      ========================================================== */}
      <section
        className={`${sectionBg.finalCta} px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}
      >
        <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[24px] border border-veda-primary/35 shadow-[0_18px_48px_rgba(43,36,29,0.1)] sm:rounded-[28px]">
          <img
            src={japaCtaBg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FFFDF8]/80 via-[#FFF8EB]/85 to-[#FFF3DC]/90"
          />

          <div className="relative mx-auto max-w-[760px] px-6 py-12 text-center sm:px-10 sm:py-16 lg:py-20">
            <h2 className="font-serif text-[30px] font-bold leading-[1.15] tracking-[-0.015em] text-veda-text sm:text-[38px] lg:text-[42px]">
              Begin Your Sacred{" "}
              <span className="text-veda-primary">Japa Sankalp</span>
            </h2>

            <p className="mx-auto mt-3.5 max-w-[580px] text-[15px] leading-relaxed text-veda-text/85 sm:text-[16px]">
              Book {service.name} ({selectedVariant.label || "Selected Plan"})
              with traditional recitation, Gotra Sankalpa, and dedicated Vedic
              Purohits.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                to={bookingUrl}
                state={bookingState}
                className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14.5px] font-bold text-veda-text shadow-[0_10px_24px_rgba(252,163,18,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
              >
                <span>Book Japa Anushthan</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>

              <Link
                to="/yagya-puja/japa/all"
                className="inline-flex w-full items-center justify-center rounded-full border border-veda-border bg-veda-surface/90 px-7 py-3.5 text-[14px] font-bold text-veda-text shadow-sm backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-veda-primary hover:bg-veda-surface sm:w-auto"
              >
                Explore All Japa
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const JapaServiceDetails = () => {
  const { slug } = useParams();
  return <JapaServiceDetailsContent key={slug} slug={slug} />;
};

export default JapaServiceDetails;
