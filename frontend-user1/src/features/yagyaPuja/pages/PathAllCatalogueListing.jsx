import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import pathCatalogueService from "../../../services/pathCatalogueService";
import PathCategoryCard from "../components/PathCategoryCard";
import PathServiceCard from "../components/PathServiceCard";
import {
  Sparkles,
  RefreshCw,
  ChevronRight as BreadcrumbChevron,
  ChevronDown,
  BookOpen,
  ArrowRight,
  MessageSquare,
} from "lucide-react";

import heroBgImg from "../../../assets/images/yagya-puja/download (2).jpg";
import ctaBgImg from "../../../assets/images/puja/puja-final-cta.webp.png";

// ── Static FAQ Content tailored for Path ──
const FAQ_ITEMS = [
  {
    q: "What is a sacred Path recitation?",
    a: "A Path is the canonical, unbroken recitation of sacred Vedic and Puranic scriptures—such as Sundarkand, Durga Saptashati, Bhagavad Gita, or Shri Rudram—chanted with precise swara, chhanda (meter), and Shastric devotion by initiated pandits.",
  },
  {
    q: "Can a Path ceremony be performed remotely on my behalf?",
    a: "Yes. In the sacred tradition of Pratinidhi Path, pandits invoke your name, gotra, and spiritual intention during the morning Sankalpa in Kashi, directing the divine merit and protective vibrations to you and your family.",
  },
  {
    q: "How long does each Path recitation take?",
    a: "A standard Sundarkand or Gita Path takes 3 to 5 hours. Multi-day ceremonies like complete Durga Saptashati Samputit Path take 2 to 3 days, and Akhand Ramcharitmanas Path proceeds continuously for 24 hours without pause.",
  },
  {
    q: "Do you perform Samputit Path recitations?",
    a: "Yes. For specific astrological remedies or urgent life protection, our scholars offer Samputit Path where canonical Beej Mantras or protective verses are placed before and after each stanza as prescribed by Agama Vidhi.",
  },
  {
    q: "How many Pandits participate in the recitation?",
    a: "Depending on whether the Path is a single recitation or a large-scale Parayan (such as Saptashati Saptaha), between 2 and 7 certified Vedic scholars participate under a lead Vyasa Acharya.",
  },
  {
    q: "What sacred items and prasad are sent after the recitation?",
    a: "Following the purnahuti and aarti, energized sacred items including raksha sutra, consecrated chandan/bhasma, blessed grantha extract, and sacred temple prasad are dispatched to your home.",
  },
];

/**
 * ALL PATH CATEGORIES PAGE (/yagya-puja/path/all)
 * Displays all active Vedic Path categories without pagination.
 * Features an editorial sacred ritual hero banner, responsive 3-column category grid,
 * recommended Path services, consultation CTA banner, and ritual FAQs.
 */
const PathAllCatalogueListing = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Recommended Path services
  const [recommendedServices, setRecommendedServices] = useState([]);
  const [loadingRecommended, setLoadingRecommended] = useState(true);

  // FAQ accordion state (first item open by default)
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Set document title & scroll to top on mount
  useEffect(() => {
    document.title = "All Path Categories in Kashi • Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Fetch all active categories from backend API
  useEffect(() => {
    let isMounted = true;

    pathCatalogueService
      .getPathCategories(reloadTrigger > 0)
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data)) {
          const sorted = [...data].sort(
            (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
          );
          setCategories(sorted);
        } else {
          setCategories([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Could not load all Path categories:", err);
        setError("Unable to load Path categories. Please check your connection and try again.");
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadTrigger]);

  // Fetch Recommended Path Services (6 curated services from API)
  useEffect(() => {
    let isMounted = true;

    pathCatalogueService
      .getPathServices({ limit: 6, sortBy: "featured" })
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.services)) {
          setRecommendedServices(res.services);
        }
        setLoadingRecommended(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Could not load recommended Path services:", err);
        setLoadingRecommended(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div id="all-path-categories" className="min-h-screen bg-veda-background text-veda-text">
      {/* ── FULL-WIDTH EDITORIAL PATH HERO BANNER ── */}
      <header className="group relative w-full overflow-hidden border-y border-veda-border bg-[#140c06]">
        {/* Authentic Background Ritual Imagery */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroBgImg}
            alt="Sacred Vedic Scripture Recitation ceremony"
            className="h-full w-full object-cover object-[18%_center] sm:object-[22%_center] lg:object-[28%_center] transition-transform duration-1000 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
            loading="eager"
          />

          {/* Right-Weighted Warm Gradient Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[rgba(20,12,5,0.60)] via-[rgba(20,12,5,0.72)] to-[rgba(20,12,5,0.92)] sm:bg-gradient-to-r sm:from-[rgba(20,12,5,0.18)] sm:via-[rgba(20,12,5,0.52)] sm:via-42% sm:to-[rgba(20,12,5,0.90)] sm:to-75%"
          />

          {/* Subtle Top & Bottom Vignettes */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[rgba(20,12,5,0.85)] to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[rgba(20,12,5,0.60)] to-transparent"
          />

          {/* Warm Ambient Radial Glow Behind Right-Side Text */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-veda-primary/14 blur-[130px]"
          />
        </div>

        {/* Content Container */}
        <div className="relative z-10 mx-auto flex min-h-[520px] sm:min-h-[550px] lg:min-h-[580px] xl:min-h-[620px] w-full max-w-[1240px] flex-col justify-between px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          {/* Top: Breadcrumb positioned top-left over hero image */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-white/85"
          >
            <Link to="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <BreadcrumbChevron size={12} className="text-white/60" />
            <Link to="/yagya-puja" className="transition-colors hover:text-white">
              Yagya &amp; Puja
            </Link>
            <BreadcrumbChevron size={12} className="text-white/60" />
            <Link to="/yagya-puja/path" className="transition-colors hover:text-white">
              Path / Recitation
            </Link>
            <BreadcrumbChevron size={12} className="text-white/60" />
            <span className="font-semibold text-veda-secondary">All Path Categories</span>
          </nav>

          {/* Middle/Right: Hero Content Block */}
          <div className="my-auto flex w-full justify-end pt-8 pb-6">
            <div className="w-full max-w-[580px] text-left lg:max-w-[620px]">
              {/* Eyebrow */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-veda-primary/40 bg-[#1a1007]/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-veda-secondary shadow-xs backdrop-blur-md">
                <Sparkles size={12} className="text-veda-primary" />
                <span>SACRED TRADITIONS DIRECTORY</span>
              </div>

              {/* H1 */}
              <h1 className="font-serif text-[34px] font-bold tracking-tight text-veda-surface sm:text-[44px] lg:text-[52px] xl:text-[58px] leading-[1.14]">
                All Vedic <span className="text-veda-secondary">Path</span> Categories
              </h1>

              {/* Description */}
              <p className="mt-4 text-[15px] leading-relaxed text-white/90 sm:text-[16.5px] sm:leading-relaxed">
                Select a sacred scripture recitation tradition or Shastric purpose to discover authentic Path ceremonies conducted by verified Pandits in Kashi.
              </p>

              {/* Tradition Indicators */}
              <div className="mt-7 flex flex-wrap items-center gap-6 text-[13px] font-medium text-white/80">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-veda-primary" />
                  <span>Canonical Scriptural Traditions</span>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-veda-primary" />
                  <span>Strict Kalpa &amp; Agama Shastra Vidhi</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom subtle alignment anchor */}
          <div aria-hidden="true" className="h-2" />
        </div>
      </header>

      {/* ── SECTION 1: ALL PATH CATEGORIES DIRECTORY ── */}
      <section className="mx-auto max-w-[1240px] px-4 pt-16 pb-16 sm:px-6 sm:pt-20 sm:pb-20 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 text-center sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface-tint px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-veda-warning">
            <Sparkles size={11} className="text-veda-primary-hover" />
            <span>EXPLORE BY TRADITION</span>
          </div>
          <h2 className="mt-3 font-serif text-[28px] font-bold text-veda-text sm:text-[36px] lg:text-[40px]">
            Discover Your Path Tradition
          </h2>
          <p className="mx-auto mt-3 max-w-[620px] text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
            Explore sacred scripture recitation traditions by sacred text, spiritual intention, and Shastric purpose.
          </p>
          <div className="mt-4 text-[13px] font-medium text-veda-muted">
            Showing all{" "}
            <strong className="font-bold text-veda-text">
              {loading ? "..." : categories.length}
            </strong>{" "}
            Active Path Categories
          </div>
        </div>

        {/* Categories Grid / Loading / Error / Empty States */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="shadow-xs flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface animate-pulse"
              >
                <div className="w-full aspect-[16/10] bg-veda-border/60" />
                <div className="p-5 space-y-3">
                  <div className="mx-auto h-5 w-3/4 rounded bg-veda-border/70" />
                  <div className="mx-auto h-3.5 w-1/2 rounded bg-veda-border/40" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="shadow-xs rounded-[28px] border border-veda-error/30 bg-veda-surface p-12 text-center">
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
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover"
            >
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        ) : categories.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <PathCategoryCard key={category.id || category.slug} category={category} />
            ))}
          </div>
        ) : (
          <div className="shadow-xs rounded-[28px] border border-veda-border bg-veda-surface p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-surface-tint text-veda-warning">
              <Sparkles size={24} />
            </div>
            <h3 className="mt-4 font-serif text-[22px] font-bold text-veda-text">
              No Path Categories Found
            </h3>
            <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
              Please check back shortly as active Vedic traditions are being consecrated.
            </p>
          </div>
        )}
      </section>

      {/* ── SECTION 2: RECOMMENDED PATH RECITATIONS ── */}
      <section className="border-t border-veda-border bg-veda-surface-tint py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-veda-warning">
              <Sparkles size={11} className="text-veda-primary-hover" />
              <span>SACRED SCRIPTURES</span>
            </div>
            <h2 className="mt-3 font-serif text-[28px] font-bold text-veda-text sm:text-[36px] lg:text-[40px]">
              Recommended Path Recitations
            </h2>
            <p className="mx-auto mt-3 max-w-[620px] text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
              Explore authentic scripture recitation ceremonies including Sundarkand, Durga Saptashati, and Bhagavad Gita Path.
            </p>
          </div>

          {loadingRecommended ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-xs animate-pulse"
                >
                  <div className="w-full aspect-[4/3] bg-veda-border/60" />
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
                <PathServiceCard key={service.id || service.slug} service={service} />
              ))}
            </div>
          ) : null}

          {/* Bottom Explore All Path CTA linking to /yagya-puja/path */}
          <div className="mt-12 text-center">
            <Link
              to="/yagya-puja/path"
              className="group inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-sm transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>Explore All Path</span>
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: NEED GUIDANCE? (CINEMATIC IMAGE CTA BANNER) ── */}
      <section className="relative w-full overflow-hidden border-y border-veda-border bg-[#1a110a] py-20 sm:py-24 lg:py-28 min-h-[440px] sm:min-h-[480px] lg:min-h-[500px] flex items-center justify-center">
        {/* Background Ritual Imagery */}
        <div className="absolute inset-0 z-0">
          <img
            src={ctaBgImg}
            alt="Sacred Vedic scripture and recitation rituals"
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
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[500px] rounded-full bg-veda-primary/14 blur-[130px]"
          />
        </div>

        {/* Centered Content */}
        <div className="relative z-10 mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8 text-center text-veda-surface">
          <div className="inline-flex items-center gap-2 rounded-full border border-veda-primary/40 bg-[#1c1208]/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-veda-secondary shadow-xs backdrop-blur-md">
            <MessageSquare size={12} className="text-veda-primary" />
            <span>NEED GUIDANCE?</span>
          </div>

          <h2 className="mt-5 font-serif text-[30px] font-bold leading-tight text-veda-surface sm:text-[38px] lg:text-[44px]">
            Not Sure Which Path Recitation Is Right for You?
          </h2>

          <p className="mx-auto mt-4 max-w-[560px] text-[15.5px] leading-relaxed text-white/85 sm:text-[17px]">
            Speak with our Vedic scholars to determine the ideal scriptural recitation and vidhi matched to your current life circumstances and spiritual sankalpa.
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              to="/book-consultation"
              className="group inline-flex items-center gap-2.5 rounded-full border border-veda-secondary bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.35)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_24px_rgba(252,163,18,0.48)] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>Talk to an Astrologer</span>
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: FREQUENTLY ASKED QUESTIONS ── */}
      <section className="border-t border-veda-border bg-veda-surface-tint py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-veda-warning">
              <Sparkles size={11} className="text-veda-primary-hover" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <h2 className="mt-3 font-serif text-[28px] font-bold text-veda-text sm:text-[34px] lg:text-[38px]">
              Frequently Asked Questions
            </h2>
            <p className="mx-auto mt-2.5 max-w-[560px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
              Answers to commonly asked questions about booking and participating in sacred Vedic Scripture Path.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 md:grid-cols-2 lg:gap-6">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-[16px] border border-veda-border bg-veda-surface shadow-2xs transition-colors hover:border-veda-primary/60"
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

      {/* ── SECTION 5: VEDIC TRUST ANCHOR NOTE ── */}
      <div className="border-t border-veda-border bg-veda-background py-12">
        <div className="mx-auto flex max-w-[1240px] items-center justify-center gap-3 px-4 text-center text-[13px] text-veda-muted">
          <BookOpen size={16} className="text-veda-warning" />
          <span>Every Path recitation is performed strictly per Vedic Kalpa &amp; Agama Shastras in Kashi.</span>
        </div>
      </div>
    </div>
  );
};

export default PathAllCatalogueListing;
