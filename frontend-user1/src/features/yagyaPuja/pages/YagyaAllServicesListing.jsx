import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import yagyaCatalogueService from "../../../services/yagyaCatalogueService";
import YagyaServiceCard from "../components/YagyaServiceCard";
import YagyaCategoryCard from "../components/YagyaCategoryCard";
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Users,
  CalendarDays,
  Package,
  HeartHandshake,
  Laptop,
  RefreshCw,
} from "lucide-react";

import heroBgImg from "../../../assets/images/yagya/yagya-fire-ritual.webp.png";
import ctaBgImg from "../../../assets/images/yagya/yagya-final-cta.webp.png";

const PAGE_LIMIT = 100;

const WHY_VEDA_PILLARS = [
  {
    number: "01",
    icon: BookOpen,
    title: "Defined Ritual Configuration",
    description:
      "Clear Shastric specifications detailing presiding deities, mantra commitments, and the traditional sequence of each ritual.",
  },
  {
    number: "02",
    icon: Users,
    title: "Pandit Coordination",
    description:
      "Dedicated coordination of Vedic Purohits with attention to traditional chanting, ritual procedures, and required expertise.",
  },
  {
    number: "03",
    icon: CalendarDays,
    title: "Multi-Day Scheduling",
    description:
      "Organized scheduling of daily ritual sessions across consecutive days, aligned with the selected Yagya configuration.",
  },
  {
    number: "04",
    icon: Package,
    title: "Samagri Management",
    description:
      "Planned coordination of sacred wood, herbal offerings, Samidha, and other ritual materials according to the requirements.",
  },
  {
    number: "05",
    icon: HeartHandshake,
    title: "Sankalpa Details",
    description:
      "Structured collection of family Gotra, Nakshatra, Rashi, and personal ritual intentions for the Sankalpa.",
  },
  {
    number: "06",
    icon: Laptop,
    title: "Digital Booking & Updates",
    description:
      "A convenient booking experience with organized coordination, ritual progress updates, and completion information.",
  },
];

const FAQ_ITEMS = [
  {
    q: "What is the difference between a Puja and a multi-day Yagya?",
    a: "While a Puja is typically a devotional ceremony performed over a few hours, a Yagya is an extensive Shastric sacrifice involving consecrated fire kunds, prescribed ahutis (oblations), Vedic recitations, and Vedic pandits chanting across consecutive days.",
  },
  {
    q: "Can I participate in a Yagya remotely?",
    a: "Yes. For devotees unable to travel to Kashi, selected ceremonies offer Remote Sankalpa participation where your name, gotra, family members, and intention are recited during the ritual according to the specific offering.",
  },
  {
    q: "How many Pandits perform each Yagya?",
    a: "Depending on the chosen ceremony and duration, Yagyas are conducted by trained Vedic Purohits according to the prescribed ritual requirements shown on the individual offering page.",
  },
  {
    q: "What samagri (ritual offerings) are used in the Yagya?",
    a: "Traditional offerings such as pure ghee, sacred kashtha wood (samidha), herbs, and prescribed botanical items are arranged according to each ceremony's ritual vidhi.",
  },
  {
    q: "Can I include my family members in the Sankalp?",
    a: "Yes. Wherever family or group participation is supported, you can submit family member names and gotra details during booking to include them in the sankalp.",
  },
  {
    q: "How do I choose the right Yagya duration for my intention?",
    a: "Available durations (such as 3, 5, 7, 9, or 11 days) vary by ceremony. Each Yagya service page outlines its purpose, duration options, and ritual structure, and you can also consult an astrologer if guidance is needed.",
  },
];

/**
 * Combines service arrays from multiple pages and removes duplicates by id or slug.
 */
function deduplicateServices(serviceLists) {
  const seenIds = new Set();
  const seenSlugs = new Set();
  const uniqueServices = [];

  for (const list of serviceLists) {
    if (!Array.isArray(list)) continue;

    for (const service of list) {
      if (!service || !service.slug) continue;

      const idKey = service.id ? String(service.id) : null;
      const slugKey = String(service.slug).trim().toLowerCase();

      if (
        (idKey && seenIds.has(idKey)) ||
        (slugKey && seenSlugs.has(slugKey))
      ) {
        continue;
      }

      if (idKey) seenIds.add(idKey);
      if (slugKey) seenSlugs.add(slugKey);
      uniqueServices.push(service);
    }
  }

  return uniqueServices;
}

/**
 * ALL YAGYA SERVICES LANDING PAGE (/yagya-puja/yagya/all-services)
 * Displays every active public Yagya service across all categories in one unified listing,
 * fetching all backend pages dynamically before rendering the combined catalog.
 */
const YagyaAllServicesListing = () => {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [servicesError, setServicesError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    document.title = "Explore All Yagya Offerings • Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Fetch all active Yagya services across every backend page without category, purpose, or featured filters
  useEffect(() => {
    let isMounted = true;

    const loadAllPages = async () => {
      setLoadingServices(true);
      setServicesError(null);

      try {
        const firstPage = await yagyaCatalogueService.getYagyaServices({
          page: 1,
          limit: PAGE_LIMIT,
          sortBy: "featured",
        });

        if (!isMounted) return;

        if (
          !firstPage ||
          firstPage.success === false ||
          !Array.isArray(firstPage.services)
        ) {
          throw new Error(
            firstPage?.message ||
              "Unable to load the complete Yagya offerings catalog.",
          );
        }

        const totalPages = Math.max(1, Number(firstPage.totalPages) || 1);
        const pageResults = [firstPage.services];

        if (totalPages > 1) {
          const remainingPagePromises = [];
          for (let page = 2; page <= totalPages; page += 1) {
            remainingPagePromises.push(
              yagyaCatalogueService.getYagyaServices({
                page,
                limit: PAGE_LIMIT,
                sortBy: "featured",
              }),
            );
          }

          const remainingResponses = await Promise.all(remainingPagePromises);
          if (!isMounted) return;

          for (const response of remainingResponses) {
            if (
              !response ||
              response.success === false ||
              !Array.isArray(response.services)
            ) {
              throw new Error(
                response?.message ||
                  "One or more Yagya catalog pages failed to load.",
              );
            }
            pageResults.push(response.services);
          }
        }

        const combinedServices = deduplicateServices(pageResults);
        setServices(combinedServices);
      } catch (err) {
        if (!isMounted) return;
        console.error("Error loading all Yagya services:", err);
        setServicesError(
          err?.message ||
            "We could not load all Yagya services right now. Please try again.",
        );
      } finally {
        if (isMounted) {
          setLoadingServices(false);
        }
      }
    };

    loadAllPages();

    return () => {
      isMounted = false;
    };
  }, [reloadTick]);

  // Fetch active categories for the supplementary discovery grid
  useEffect(() => {
    let isMounted = true;

    yagyaCatalogueService
      .getYagyaCategories()
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data)) {
          const sorted = [...data].sort(
            (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
          );
          setCategories(sorted);
        } else {
          setCategories([]);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Error loading Yagya categories:", err);
        setCategories([]);
      })
      .finally(() => {
        if (isMounted) {
          setLoadingCategories(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRetryServices = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  const scrollToServices = useCallback(() => {
    const el = document.getElementById("all-yagya-services");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="min-h-screen bg-veda-surface text-veda-text">
      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 1: HERO BANNER
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative isolate overflow-hidden bg-[#1D1208] text-white">
        {/* Background Image */}
        <div className="absolute inset-0 -z-20">
          <img
            src={heroBgImg}
            alt="Sacred Vedic Yagya havan ritual ceremony"
            className="h-full w-full object-cover object-center opacity-50"
          />
        </div>

        {/* Layered Background Overlay */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#160D06]/95 via-[#1D1208]/85 to-[#1D1208]/45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#160D06]/60 via-transparent to-[#160D06]/20" />

        {/* Subtle Accent Glow */}
        <div className="pointer-events-none absolute -left-32 top-1/2 -z-10 h-80 w-80 -translate-y-1/2 rounded-full bg-veda-primary/10 blur-[100px]" />

        <div className="relative mx-auto w-full max-w-[1280px] px-5 pb-16 pt-6 sm:px-8 sm:pb-20 sm:pt-8 lg:px-10 lg:pb-24 xl:px-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-12 flex flex-wrap items-center gap-2 text-[12px] font-medium text-white/65 sm:mb-14"
          >
            <Link to="/" className="transition-colors hover:text-veda-primary">
              Home
            </Link>
            <ChevronRight size={13} className="text-white/35" />

            <Link
              to="/yagya-puja"
              className="transition-colors hover:text-veda-primary"
            >
              Yagya &amp; Puja
            </Link>
            <ChevronRight size={13} className="text-white/35" />

            <Link
              to="/yagya-puja/yagya"
              className="transition-colors hover:text-veda-primary"
            >
              Yagya
            </Link>
            <ChevronRight size={13} className="text-white/35" />

            <span className="font-semibold text-veda-primary">
              All Yagya Services
            </span>
          </nav>

          {/* Hero Content */}
          <div className="max-w-[760px]">
            <h1 className="font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-white sm:text-[46px] lg:text-[58px]">
              Discover Sacred{" "}
              <span className="text-veda-primary">Yagya Offerings</span>
            </h1>

            {/* Decorative Divider */}
            <div className="mt-6 flex items-center gap-3">
              <span className="h-[2px] w-12 rounded-full bg-veda-primary" />
              <span className="text-sm text-veda-primary">✦</span>
              <span className="h-px w-10 bg-white/30" />
            </div>

            <p className="mt-5 max-w-[650px] text-[14px] leading-7 text-white/80 sm:text-[16px] sm:leading-8">
              Explore consecrated multi-day Vedic Yagyas performed with sacred
              Agni, prescribed mantras, and authentic Shastric Vidhi across all
              traditions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToServices}
                className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-veda-primary px-7 py-3.5 text-[13px] font-bold text-veda-text shadow-[0_6px_24px_rgba(252,163,18,0.25)] transition-all duration-300 hover:-translate-y-1 hover:bg-veda-primary-hover hover:shadow-[0_10px_30px_rgba(252,163,18,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[#1D1208]"
              >
                Explore All Yagyas
                <ArrowDown
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-y-1"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 2: ALL YAGYA SERVICES (UNIFIED CATALOG GRID)
      ═══════════════════════════════════════════════════════════════════════ */}
      <section
        id="all-yagya-services"
        className="bg-veda-surface py-10 sm:py-12 lg:py-14"
      >
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10 xl:px-12">
          {/* Section Header */}
          <div className="mb-10 pb-4 text-center">
            <div className="mx-auto max-w-2xl">
              <h2 className="font-serif text-2xl font-bold text-veda-text sm:text-3xl lg:text-[36px]">
                Discover Every{" "}
                <span className="text-veda-primary">Yagya</span>
              </h2>

              <p className="mt-2.5 text-[15px] leading-relaxed text-veda-muted">
                Explore our complete collection of multi-day Vedic Yagya
                ceremonies across different deities, purposes, and sacred
                traditions.
              </p>
            </div>
          </div>

          {/* Inline Retry Banner when preserved services exist and a retry fails */}
          {!loadingServices && servicesError && services.length > 0 && (
            <div
              role="alert"
              className="mb-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-veda-border bg-veda-surface-tint px-5 py-4 sm:flex-row"
            >
              <p className="text-[13.5px] text-veda-muted">{servicesError}</p>
              <button
                type="button"
                onClick={handleRetryServices}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-veda-primary bg-veda-primary px-5 py-2 text-[12.5px] font-bold text-veda-text transition-colors hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Loading State (initial load) */}
          {loadingServices && services.length === 0 && (
            <div
              aria-busy="true"
              aria-label="Loading all Yagya ceremonies"
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
            >
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-[24px] border border-veda-border bg-veda-surface-tint p-5"
                >
                  <div className="mb-4 h-[230px] w-full animate-pulse rounded-xl bg-veda-border/45" />
                  <div className="mb-2.5 h-5 w-3/4 animate-pulse rounded bg-veda-border/55" />
                  <div className="mb-4 h-4 w-full animate-pulse rounded bg-veda-border/40" />
                  <div className="h-10 w-full animate-pulse rounded-full bg-veda-border/45" />
                </div>
              ))}
            </div>
          )}

          {/* Error State with Retry (no cached services yet) */}
          {!loadingServices && servicesError && services.length === 0 && (
            <div
              role="alert"
              className="mx-auto max-w-xl rounded-[22px] border border-veda-border bg-veda-surface-tint px-6 py-10 text-center"
            >
              <h3 className="font-serif text-xl font-bold text-veda-text">
                Unable to Load Yagya Offerings
              </h3>

              <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
                {servicesError}
              </p>

              <button
                type="button"
                onClick={handleRetryServices}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-veda-primary bg-veda-primary px-6 py-2.5 text-[14px] font-bold text-veda-text transition-colors hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loadingServices && !servicesError && services.length === 0 && (
            <div className="mx-auto max-w-xl rounded-[22px] border border-veda-border bg-veda-surface-tint px-6 py-12 text-center">
              <h3 className="font-serif text-xl font-bold text-veda-text">
                No Active Yagya Ceremonies Found
              </h3>

              <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
                No public Yagya offerings are currently listed. You can explore
                our Yagya overview or check back shortly.
              </p>

              <Link
                to="/yagya-puja/yagya"
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-primary px-6 py-2.5 text-[14px] font-bold text-veda-text transition-colors hover:bg-veda-primary-hover"
              >
                <span>Return to Yagya Overview</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          )}

          {/* Unified All-Services Grid */}
          {services.length > 0 && !(loadingServices && services.length === 0) && (
            <div
              className={`grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7 ${
                loadingServices ? "opacity-70 transition-opacity" : ""
              }`}
            >
              {services.map((service) => (
                <YagyaServiceCard
                  key={service.id || service.slug}
                  service={service}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 3: EXPLORE YAGYA BY CATEGORY (SUPPLEMENTARY)
      ═══════════════════════════════════════════════════════════════════════ */}
      {(loadingCategories || categories.length > 0) && (
        <section
          id="explore-yagya-categories"
          className="border-t border-veda-border bg-veda-surface-tint py-14 sm:py-16 lg:py-20"
        >
          <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10 xl:px-12">
            {/* Section Header */}
            <div className="mb-10 border-b border-veda-border pb-6 text-center">
              <div className="mx-auto max-w-2xl">
                <h2 className="font-serif text-2xl font-bold leading-tight text-veda-text sm:text-3xl lg:text-[36px]">
                  Explore Yagya by{" "}
                  <span className="text-veda-primary">Category</span>
                </h2>

                <p className="mt-2.5 text-[15px] leading-relaxed text-veda-muted">
                  Prefer browsing by deity or spiritual intention? Select any
                  category to view its dedicated Yagya ceremonies.
                </p>
              </div>
            </div>

            {/* Loading State */}
            {loadingCategories ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-72 animate-pulse rounded-[22px] border border-veda-border bg-veda-surface"
                  />
                ))}
              </div>
            ) : (
              /* Categories Grid */
              <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                {categories.map((category) => (
                  <YagyaCategoryCard
                    key={category.id || category.slug}
                    category={category}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 4: WHY CHOOSE VEDA STRUCTURE
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="border-t border-veda-border bg-veda-surface py-14 sm:py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10 xl:px-12">
          <div className="mx-auto mb-10 max-w-2xl text-center lg:mb-12">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-veda-primary">
              OUR SACRED COMMITMENT
            </p>
            <h2 className="font-serif text-2xl font-bold text-veda-text sm:text-3xl lg:text-[36px]">
              Why Choose{" "}
              <span className="text-veda-primary">Veda Structure</span>
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-veda-muted">
              A structured, transparent experience coordinating multi-day Vedic
              Yagyas with authentic Shastric Vidhi.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {WHY_VEDA_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.number}
                  className="group relative overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface-tint p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-veda-primary/50 hover:shadow-[0_12px_28px_rgba(61,44,30,0.07)] sm:p-7"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-veda-primary/25 bg-veda-surface text-veda-primary">
                      <Icon size={20} />
                    </div>
                    <span className="font-serif text-[20px] font-bold text-veda-text/20 transition-colors group-hover:text-veda-primary/55">
                      {item.number}
                    </span>
                  </div>
                  <h3 className="font-serif text-[18px] font-bold text-veda-text">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 5: FREQUENTLY ASKED QUESTIONS
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="border-t border-veda-border bg-veda-surface-tint py-14 sm:py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10 xl:px-12">
          {/* Section Header */}
          <div className="mx-auto mb-10 max-w-2xl text-center lg:mb-12">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-veda-primary">
              GUIDANCE &amp; CLARITY
            </p>

            <h2 className="font-serif text-2xl font-bold text-veda-text sm:text-3xl lg:text-[36px]">
              Frequently Asked{" "}
              <span className="text-veda-primary">Questions</span>
            </h2>

            <p className="mt-2.5 text-[15px] leading-relaxed text-veda-muted">
              Essential details about selecting a Yagya, multi-day scheduling,
              submitting Sankalp details, and participating online or in Kashi.
            </p>
          </div>

          {/* Two Column FAQ Grid */}
          <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              const panelId = `all-yagya-faq-panel-${idx}`;

              return (
                <div
                  key={item.q}
                  className="h-fit overflow-hidden rounded-2xl border border-veda-border bg-veda-surface transition-shadow duration-200 hover:shadow-[0_6px_18px_rgba(61,44,30,0.05)]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-veda-surface-tint/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:px-6 sm:py-5"
                  >
                    <span className="font-serif text-[15px] font-bold text-veda-text sm:text-[16px]">
                      {item.q}
                    </span>

                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-veda-primary transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      className="border-t border-veda-border/70 px-5 pt-3.5 pb-5 text-[14px] leading-relaxed text-veda-muted sm:px-6 sm:text-[15px]"
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          SECTION 6: FINAL CTA BANNER
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#1D1208] py-16 text-white sm:py-20">
        <img
          src={ctaBgImg}
          alt="Sacred Vedic Yagya fire altar"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(24,14,6,0.78) 0%, rgba(28,16,7,0.88) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 text-center sm:px-8 lg:px-10 xl:px-12">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-veda-primary">
            TAKE THE NEXT STEP
          </p>
          <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl lg:text-[42px]">
            Begin Your Sacred{" "}
            <span className="text-veda-primary">Sankalpa</span>
          </h2>
          <p className="mx-auto mt-3.5 max-w-2xl text-[15px] leading-relaxed text-white/85 sm:text-[17px]">
            Explore the available multi-day Yagya ceremonies and find the ritual
            that aligns with your spiritual purpose.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4">
            <button
              type="button"
              onClick={scrollToServices}
              className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-veda-primary bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_6px_22px_rgba(252,163,18,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus sm:w-auto"
            >
              <span>Browse All Yagyas</span>
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>

            <Link
              to="/yagya-puja/yagya"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-8 py-3.5 text-[14px] font-semibold text-white backdrop-blur-sm transition-colors hover:border-veda-primary/60 hover:bg-white/15 sm:w-auto"
            >
              <span>Back to Yagya Overview</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default YagyaAllServicesListing;
