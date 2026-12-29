import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import homaCatalogueService from "../../../services/homaCatalogueService";
import HomaCategoryCard from "../components/HomaCategoryCard";
import HomaServiceCard from "../components/HomaServiceCard";
import {
  Sparkles,
  RefreshCw,
  ChevronRight as BreadcrumbChevron,
  ChevronDown,
  Flame,
  ArrowRight,
  MessageSquare,
} from "lucide-react";

import heroBgImg from "../../../assets/images/homa/homa-hero-kashi-ceremony.jpg";
import ctaBgImg from "../../../assets/images/yagya/yagya-final-cta.webp.png";

// ── Static FAQ Content tailored for Homa ──
const FAQ_ITEMS = [
  {
    q: "What is the spiritual significance of a Vedic Homa (Havan)?",
    a: "In Vedic cosmology, Agni is revered as Havya-vahana—the divine messenger carrying consecrated oblations directly to the devatas. A Homa dissolves negative atmospheric and karmic impressions, restoring harmony, vitality, and spiritual protection.",
  },
  {
    q: "Can a Homa ceremony be performed remotely on my behalf?",
    a: "Yes. Vedic pandits in Kashi invoke your name, gotra, and spiritual intention during the initial Sankalpa. The sacred ahutis are offered in Agni on your behalf, and consecrated havan bhasma is safely mailed to your address.",
  },
  {
    q: "What sacred wood and samagri are used in the fire kund?",
    a: "Strictly canonical offerings are used: sacred samidha wood (palash, sami, mango, khadir), pure desi cow bilona ghee, botanical herbs, black sesame, guggul, camphor, and bilva leaves as ordained in the Grihya Sutras.",
  },
  {
    q: "How does a Homa differ from an extensive Yagya?",
    a: "A Homa is typically a focused 2 to 4-hour fire ritual featuring 108 to 1,008 ahutis dedicated to a specific deity or occasion. A Yagya is an expansive multi-day sacrifice conducted by multiple pandits over 3 to 11 days with tens of thousands of ahutis.",
  },
  {
    q: "Can I include my family members in the Homa Sankalpa?",
    a: "Yes. You may list all family members' names, gotras, and birth stars (nakshatras) during booking so the pandits invoke them during the invocation and principal ahutis.",
  },
  {
    q: "What sacred items and prasad are sent to devotees?",
    a: "Following the purnahuti, consecrated Agni bhasma (protective sacred ash), energized raksha sutra, blessed kumkum/chandan, and dry fruit prasad are dispatched to your postal address.",
  },
];

/**
 * ALL HOMA CATEGORIES PAGE (/yagya-puja/homa/all)
 * Displays all active Vedic Homa categories without pagination.
 * Features an editorial sacred ritual hero banner, responsive 3-column category grid,
 * recommended Homa services, consultation CTA banner, and ritual FAQs.
 */
const HomaAllCatalogueListing = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Recommended Homa services
  const [recommendedServices, setRecommendedServices] = useState([]);
  const [loadingRecommended, setLoadingRecommended] = useState(true);

  // FAQ accordion state (first item open by default)
  const [openFaqIndex, setOpenFaqIndex] = useState([]);

  // Set document title & scroll to top on mount
  useEffect(() => {
    document.title = "All Homa Categories in Kashi • Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Fetch all active categories from backend API
  useEffect(() => {
    let isMounted = true;

    homaCatalogueService
      .getHomaCategories(reloadTrigger > 0)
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
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Could not load all Homa categories:", err);
        setError(
          "Unable to load Homa categories. Please check your connection and try again.",
        );
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadTrigger]);

  // Fetch Recommended Homa Services (6 curated services from API)
  useEffect(() => {
    let isMounted = true;

    homaCatalogueService
      .getHomaServices({ limit: 6, sortBy: "featured" })
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.services)) {
          setRecommendedServices(res.services);
        }
        setLoadingRecommended(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Could not load recommended Homa services:", err);
        setLoadingRecommended(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div
      id="all-homa-categories"
      className="min-h-screen bg-veda-background text-veda-text"
    >
      {/* ── FULL-WIDTH EDITORIAL HOMA HERO BANNER ── */}
      <header className="relative isolate overflow-hidden border-y border-veda-border bg-[#170e07] text-white">
        <img
          src={heroBgImg}
          alt=""
          fetchPriority="high"
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-center md:w-[70%]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#170e07] via-[#170e07]/85 to-[#170e07]/55 md:bg-[linear-gradient(90deg,#170e07_30%,rgba(23,14,7,.88)_43%,rgba(23,14,7,.12)_84%)]" />
        <div className="relative mx-auto max-w-[1240px] px-4 pt-6 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[#e8ded1]/90"
          >
            <Link to="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <BreadcrumbChevron size={12} className="text-[#d4c5b2]/70" />
            <Link
              to="/yagya-puja"
              className="transition-colors hover:text-white"
            >
              Yagya &amp; Puja
            </Link>
            <BreadcrumbChevron size={12} className="text-[#d4c5b2]/70" />
            <Link
              to="/yagya-puja/homa"
              className="transition-colors hover:text-white"
            >
              Homa / Havan
            </Link>
            <BreadcrumbChevron size={12} className="text-[#d4c5b2]/70" />
            <span className="font-semibold text-veda-secondary">
              All Homa Categories
            </span>
          </nav>
          <div className="max-w-xl py-10 sm:py-14 lg:py-16">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-veda-secondary">
              <Flame size={16} aria-hidden="true" />
              Sacred Traditions Directory
            </div>
            <h1 className="mt-4 font-serif text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[1.06] tracking-tight">
              All Vedic <span className="block text-veda-secondary">Homa Categories</span>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/90">
              Explore Homa ceremonies in Kashi by deity or by the intention behind your Sankalp.
            </p>
            <a href="#homa-categories" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-veda-primary px-6 text-sm font-bold text-veda-text transition-colors hover:bg-veda-secondary">
              Explore Categories <ChevronDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* ── SECTION 1: ALL HOMA CATEGORIES DIRECTORY ── */}
      <section id="homa-categories" className="scroll-mt-36 mx-auto max-w-[1240px] px-4 pt-10 pb-10 sm:px-6 sm:pt-10 sm:pb-10 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 text-center sm:mb-12">
          <h2 className="mt-3 font-serif text-[28px] font-bold text-veda-text sm:text-[36px] lg:text-[40px]">
            Discover Your <span className="text-veda-primary">Homa Tradition</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[620px] text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
            Explore sacred Agni fire rituals and Havan ceremonies arranged by
            deity, astrological remediation, and Shastric purpose.
          </p>
        </div>

        {/* Categories Grid / Loading / Error / Empty States */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="shadow-xs flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface animate-pulse"
              >
                <div className="w-full aspect-[16/10] bg-veda-surface-tint" />
                <div className="p-5 space-y-3">
                  <div className="mx-auto h-5 w-3/4 rounded bg-veda-border/70" />
                  <div className="mx-auto h-3.5 w-1/2 rounded bg-veda-border/40" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="shadow-xs rounded-[28px] border border-veda-error/30 bg-veda-surface-tint p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-error/10 text-veda-error">
              <RefreshCw size={24} />
            </div>
            <h3 className="mt-4 font-serif text-[22px] font-bold text-veda-text">
              Unable to load Categories
            </h3>
            <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
              {error}
            </p>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setLoading(true);
                setReloadTrigger((prev) => prev + 1);
              }}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13px] font-bold text-veda-text shadow-sm transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        ) : categories.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <HomaCategoryCard
                key={category.id || category.slug}
                category={category}
              />
            ))}
          </div>
        ) : (
          <div className="shadow-xs rounded-[28px] border border-veda-border bg-veda-surface-tint p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-surface border border-veda-border text-veda-warning">
              <Sparkles size={24} />
            </div>
            <h3 className="mt-4 font-serif text-[22px] font-bold text-veda-text">
              No Homa Categories Found
            </h3>
            <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
              Please check back shortly as active Vedic traditions are being
              consecrated.
            </p>
          </div>
        )}
      </section>

      {/* ── SECTION 2: RECOMMENDED HOMA CEREMONIES ── */}
      <section className="border-t border-veda-border bg-veda-surface-tint py-10 sm:py-10 lg:py-10">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">
            <h2 className="font-serif text-[28px] font-bold text-veda-text sm:text-[36px] lg:text-[40px]">
              Recommended <span className="text-veda-primary">Homa Ceremonies</span>
            </h2>
            <p className="mx-auto mt-3 max-w-[620px] text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
              Explore sacred Agni ceremonies including Ganapati Homa, Maha
              Mrityunjaya Homa, Navagraha Homa, and Vastu Shanti.
            </p>
          </div>

          {loadingRecommended ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-xs animate-pulse"
                >
                  <div className="w-full aspect-[4/3] bg-veda-surface-tint" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 w-3/4 rounded bg-veda-border/70" />
                    <div className="h-3.5 w-full rounded bg-veda-border/40" />
                    <div className="h-3.5 w-4/5 rounded bg-veda-border/40" />
                  </div>
                </div>
              ))}
            </div>
          ) : recommendedServices.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommendedServices.map((service) => (
                <HomaServiceCard
                  key={service.id || service.slug}
                  service={service}
                />
              ))}
            </div>
          ) : null}

          {/* Bottom Explore All Homa CTA linking to /yagya-puja/homa */}
          <div className="mt-12 text-center">
            <Link
              to="/yagya-puja/homa/all-services"
              className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-sm transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>View All Homa Services</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: NEED GUIDANCE? (CINEMATIC IMAGE CTA BANNER) ── */}
      <section className="relative w-full overflow-hidden border-y border-veda-border bg-[#1a110a] py-12 sm:py-16 lg:py-20 flex items-center justify-center">
        {/* Background Ritual Imagery */}
        <div className="absolute inset-0 z-0">
          <img
            src={ctaBgImg}
            alt="Sacred Vedic Homa fire rituals"
            className="h-full w-full object-cover object-center opacity-45 sm:opacity-50"
            loading="lazy"
          />

          {/* Deep Warm Scrim Overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#18110b]/85 via-[#1a110a]/75 to-[#18110b]/90"
          />

          {/* Vignettes */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#140c06]/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#140c06]/70 to-transparent"
          />

          {/* Ambient Warm Golden Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[500px] rounded-full bg-veda-primary/15 blur-[130px]"
          />
        </div>

        {/* Centered Content */}
        <div className="relative z-10 mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8 text-center text-white">
          <div className="inline-flex items-center gap-2 rounded-full border border-veda-secondary/40 bg-[#1c1208]/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-veda-secondary shadow-xs backdrop-blur-md">
            <MessageSquare size={12} className="text-veda-primary" />
            <span>NEED GUIDANCE?</span>
          </div>

          <h2 className="mt-5 font-serif text-[30px] font-bold leading-tight text-white sm:text-[38px] lg:text-[44px]">
            Not Sure Which Homa <span className="text-veda-secondary">Is Right for You?</span>
          </h2>

          <p className="mx-auto mt-4 max-w-[560px] text-[15.5px] leading-relaxed text-[#ded4c5] sm:text-[17px]">
            Speak with our Vedic scholars to determine the ideal Agni Homa
            ceremony and ahutis tailored to your planetary horoscope and
            sankalpa.
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              to="/book-consultation"
              className="group inline-flex items-center gap-2.5 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-md transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>Talk to an Astrologer</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: FREQUENTLY ASKED QUESTIONS ── */}
      <section className="border-t border-veda-border bg-veda-background py-10 sm:py-10 lg:py-10">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">
            <h2 className="font-serif text-[28px] font-bold text-veda-text sm:text-[34px] lg:text-[38px]">
              Frequently Asked <span className="text-veda-primary">Questions</span>
            </h2>
            <p className="mx-auto mt-2.5 max-w-[560px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
              Answers to commonly asked questions about booking and
              participating in sacred Vedic Homa ceremonies.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 md:grid-cols-2 lg:gap-6">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-[16px] border border-veda-border bg-veda-surface shadow-2xs transition-colors hover:border-veda-primary"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left font-serif text-[15.5px] font-bold text-veda-text transition-colors hover:text-veda-primary-hover sm:p-5 sm:text-[16.5px]"
                    aria-expanded={isOpen}
                  >
                    <span className="leading-snug">{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-veda-warning transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-veda-border px-4 pt-3 pb-4 text-[13.5px] leading-relaxed text-veda-muted sm:px-5 sm:pb-5">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomaAllCatalogueListing;
