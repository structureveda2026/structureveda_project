import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import pujaCatalogueService from "../../../services/pujaCatalogueService";
import PujaCategoryCard from "../components/PujaCategoryCard";
import PujaServiceCard from "../components/PujaServiceCard";
import {
  Sparkles,
  RefreshCw,
  ChevronRight as BreadcrumbChevron,
  ChevronDown,
  BookOpen,
  ArrowRight,
  MessageSquare,
} from "lucide-react";

import heroBgImg from "../../../assets/images/yagya-puja/download (4).jpg";
import ctaBgImg from "../../../assets/images/puja/puja-final-cta.webp.png";

// ── Static FAQ Content ──
const FAQ_ITEMS = [
  {
    q: "How do I choose the right Puja?",
    a: "You can explore Pujas by deity, occasion, or spiritual intention. If you are uncertain which ceremony aligns best with your planetary charts or personal objectives, you can consult our experienced Vedic astrologers for tailored guidance.",
  },
  {
    q: "Can I book a Puja online?",
    a: "Yes. Veda Structure allows you to select, customize, and book authentic Vedic ceremonies entirely online with verified pandits and consecrated rituals.",
  },
  {
    q: "Can Puja be performed remotely?",
    a: "Yes. For devotees unable to visit Kashi in person, rituals are conducted via Remote Sankalpa where your name, gotra, and intention are chanted during the ceremony. Post-ritual prasad and sacred items can also be dispatched to your address.",
  },
  {
    q: "What details are required for a Puja booking?",
    a: "Basic details include the devotee's full name, gotra, birth nakshatra/rashi (if known), location, preferred date, and specific sankalpa (intention) for the ceremony.",
  },
  {
    q: "Can I include family members in the Sankalp?",
    a: "Yes. During the booking process, you can provide the names and details of family members so that the pandits include them in the sacred sankalpa recitation.",
  },
  {
    q: "How do I know which Puja is suitable for my intention?",
    a: "Each Puja service details its canonical purpose—such as health, career, prosperity, marriage, or planetary remediation. Our team is also available through personalized consultation to recommend ceremonies aligned with your horoscope.",
  },
];

/**
 * ALL PUJA CATEGORIES PAGE (/yagya-puja/puja/all)
 * Displays all active Vedic Puja categories without pagination.
 * Features a full-width, image-led sacred ritual hero banner with two-zone composition:
 * - Left zone: authentic temple/ritual visual atmosphere
 * - Right zone: editorial directory typography and descriptions
 * - Top-left: integrated breadcrumb directly layered over the image
 * Followed by refined discovery landing sections:
 * - Discover Your Puja Tradition (3-column centered category cards)
 * - Recommended Pujas (6 curated ceremonies)
 * - Need Guidance? (Cinematic image-background CTA banner)
 * - Frequently Asked Questions (compact 2-column interactive accordion)
 */
const PujaAllCatalogueListing = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Recommended Puja services
  const [recommendedServices, setRecommendedServices] = useState([]);
  const [loadingRecommended, setLoadingRecommended] = useState(true);

  // FAQ accordion state (first item open by default)
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Set document title & scroll to top on mount
  useEffect(() => {
    document.title = "All Puja Categories in Kashi • Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Fetch all active categories from backend API
  useEffect(() => {
    let isMounted = true;

    pujaCatalogueService
      .getPujaCategories()
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data)) {
          // Sort deterministically by displayOrder ASC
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
        console.error("Could not load all Puja categories:", err);
        setError(
          "Unable to load Puja categories. Please check your connection and try again.",
        );
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadTrigger]);

  // Fetch Recommended Puja Services (6 curated services from existing API)
  useEffect(() => {
    let isMounted = true;

    pujaCatalogueService
      .getPujaServices({ limit: 6, sortBy: "featured" })
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.services)) {
          setRecommendedServices(res.services);
        }
        setLoadingRecommended(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Could not load recommended puja services:", err);
        setLoadingRecommended(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div
      id="all-puja-categories"
      className="min-h-screen bg-veda-background text-veda-text"
    >
      {/* ── PREMIUM EDITORIAL PUJA CATEGORY HERO ── */}
      <header className="group relative isolate w-full overflow-hidden border-y border-veda-border bg-[#140c06]">
        {/* Background Image */}
        <div className="absolute inset-0 -z-10">
          <img
            src={heroBgImg}
            alt="Sacred Vedic Puja ritual ceremony"
            className="h-full w-full object-cover object-[25%_center] transition-transform duration-1000 ease-out group-hover:scale-[1.025] motion-reduce:transform-none sm:object-[30%_center] lg:object-[35%_center]"
            loading="eager"
          />

          {/* Image readability overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#140c06]/65 via-[#140c06]/55 to-[#140c06]/85 sm:bg-gradient-to-r sm:from-[#140c06]/75 sm:via-[#140c06]/55 sm:via-55% sm:to-[#140c06]/15 sm:to-100%"
          />

          {/* Bottom vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#140c06]/60 to-transparent"
          />

          {/* Subtle ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/2 h-[340px] w-[340px] -translate-y-1/2 rounded-full bg-veda-primary/10 blur-[110px]"
          />
        </div>

        {/* Hero Content */}
        <div className="mx-auto flex min-h-[350px] w-full max-w-[1320px] items-center px-5 py-12 sm:min-h-[380px] sm:px-8 sm:py-14 lg:min-h-[410px] lg:px-12">
          <div className="mr-auto w-full max-w-[650px] text-left">
            {/* Eyebrow */}
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-veda-secondary/40 bg-black/25 px-3.5 py-1.5 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-veda-secondary sm:text-[11px]">
                Sacred Vedic Traditions
              </span>
            </div>

            {/* Heading */}
            <h1 className="max-w-[650px] font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-white sm:text-[46px] lg:text-[56px]">
              Explore All Vedic
              <span className="block mt-1 text-veda-primary">
                Puja Categories
              </span>
            </h1>

            {/* Decorative divider */}
            <div className="mt-5 flex items-center gap-3" aria-hidden="true">
              <span className="h-[2px] w-12 rounded-full bg-veda-primary" />
              <span className="text-[11px] text-veda-secondary">✦</span>
              <span className="h-px w-8 bg-white/35" />
            </div>

            {/* Description */}
            <p className="mt-4 max-w-[560px] text-[14px] leading-[1.8] text-white/85 sm:text-[16px]">
              Explore sacred Puja traditions across different deities and
              devotional purposes. Discover traditional Vedic ceremonies
              performed in Kashi according to their prescribed rituals.
            </p>

            {/* Trust Indicators */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12px] font-medium text-white/85 sm:text-[13px]">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
                <span>Deity-Based Traditions</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-veda-primary" />
                <span>Traditional Vedic Rituals</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── SECTION 1: ALL PUJA CATEGORIES DIRECTORY ── */}
      <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 sm:py-10 lg:px-8 lg:py-10">
        {/* Section Header */}
        <div className="mx-auto mb-10 max-w-[720px] text-center sm:mb-12">
          <h2 className="font-serif text-[28px] font-bold leading-tight text-veda-text sm:text-[36px] lg:text-[42px]">
            Discover Your{" "}
            <span className="text-veda-primary">Puja Tradition</span>
          </h2>

          <p className="mx-auto mt-4 max-w-[570px] text-[14px] leading-7 text-veda-muted sm:text-[16px]">
            Explore sacred Vedic traditions through different deities, spiritual
            purposes, and meaningful rituals. Find the Puja that resonates with
            your intention.
          </p>

          {/* Decorative divider */}
          <div className="mt-6 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-veda-primary/40" />
            <span className="text-[16px] text-veda-primary">✦</span>
            <span className="h-px w-12 bg-veda-primary/40" />
          </div>
        </div>

        {/* Categories Grid / Loading / Error / Empty States */}
        {loading ? (
          <div className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="flex flex-col overflow-hidden rounded-2xl border border-veda-border bg-veda-surface shadow-sm animate-pulse"
              >
                <div className="aspect-[16/10] w-full bg-veda-border/50" />
                <div className="space-y-3 p-5 sm:p-6">
                  <div className="mx-auto h-5 w-3/4 rounded-full bg-veda-border/70" />
                  <div className="mx-auto h-3.5 w-1/2 rounded-full bg-veda-border/40" />
                  <div className="mx-auto h-3 w-full rounded-full bg-veda-border/30" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-veda-error/25 bg-veda-error/5 px-6 py-12 text-center sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-veda-error/10 text-veda-error">
              <RefreshCw size={24} />
            </div>

            <h3 className="mt-5 font-serif text-xl font-bold text-veda-text sm:text-2xl">
              Unable to Load Categories
            </h3>

            <p className="mx-auto mt-3 max-w-[460px] text-sm leading-6 text-veda-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setLoading(true);
                setReloadTrigger((prev) => prev + 1);
              }}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-sm font-bold text-veda-text shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-veda-primary-hover hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        ) : categories.length > 0 ? (
          <div className="grid items-stretch gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <PujaCategoryCard
                key={category.id || category.slug}
                category={category}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-veda-border bg-veda-surface px-6 py-14 text-center sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-veda-surface-tint text-veda-primary">
              <Sparkles size={24} />
            </div>

            <h3 className="mt-5 font-serif text-xl font-bold text-veda-text sm:text-2xl">
              No Puja Categories Found
            </h3>

            <p className="mx-auto mt-3 max-w-[440px] text-sm leading-6 text-veda-muted">
              There are no active Puja categories available right now. Please
              check back soon to explore our sacred Vedic traditions.
            </p>
          </div>
        )}
      </section>

      {/* ── SECTION 2: RECOMMENDED PUJAS ── */}
      <section className="border-t border-veda-border bg-veda-surface-tint py-10 sm:py-10 lg:py-10">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">
            <h2 className="font-serif text-[28px] font-bold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
              Recommended <span className="text-veda-primary">Pujas</span>
            </h2>

            <p className="mx-auto mt-4 max-w-[600px] text-[14px] leading-7 text-veda-muted sm:text-[16px]">
              Discover thoughtfully selected Vedic ceremonies for divine
              blessings, spiritual well-being, and the meaningful moments of
              life.
            </p>

            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-veda-primary/40" />
              <span className="text-[15px] text-veda-primary">✦</span>
              <span className="h-px w-10 bg-veda-primary/40" />
            </div>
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
                <PujaServiceCard
                  key={service.id || service.slug}
                  service={service}
                />
              ))}
            </div>
          ) : null}

          {/* Bottom Explore All Pujas CTA linking to /yagya-puja/puja */}
          <div className="mt-12 text-center">
            <Link
              to="/yagya-puja/puja/all-services"
              className="group inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-sm transition-all duration-300 hover:border-veda-primary-hover hover:bg-veda-primary-hover hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>Explore All Pujas</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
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
            alt="Sacred Vedic Puja rituals and consecrated Agni"
            className="h-full w-full object-cover object-center opacity-45 sm:opacity-50"
            loading="lazy"
          />

          {/* Deep Warm Scrim Overlay (Deep brown / warm black / subtle transparent overlay) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#18110b]/85 via-[#1a110a]/75 to-[#18110b]/90"
          />

          {/* Subtle Top & Bottom Vignettes */}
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
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-veda-primary/40 bg-[#1c1208]/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-veda-secondary shadow-xs backdrop-blur-md">
            <MessageSquare size={12} className="text-veda-primary" />
            <span>NEED GUIDANCE?</span>
          </div>

          {/* Large Dominant Heading */}
          <h2 className="mt-5 font-serif text-[30px] font-bold leading-tight text-veda-surface sm:text-[38px] lg:text-[44px]">
            Not Sure Which Puja Is Right for You?
          </h2>

          {/* Short Supporting Description */}
          <p className="mx-auto mt-4 max-w-[560px] text-[15.5px] leading-relaxed text-white/85 sm:text-[17px]">
            Speak with our team to explore the ceremony that best matches your
            spiritual intention.
          </p>

          {/* Primary CTA Button */}
          <div className="mt-8 flex justify-center">
            <Link
              to="/book-consultation"
              className="group inline-flex items-center gap-2.5 rounded-full border border-veda-secondary bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.35)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_24px_rgba(252,163,18,0.48)] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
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

      {/* ── SECTION 4: FREQUENTLY ASKED QUESTIONS (2-COLUMN COMPACT ACCORDION) ── */}
      <section className="border-t border-veda-border bg-[#fffff] py-10 sm:py-10 lg:py-10">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-10 text-center sm:mb-12">
            <h2 className="font-serif text-[28px] font-bold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
              Frequently Asked{" "}
              <span className="text-veda-primary">Questions</span>
            </h2>
            <p className="mx-auto mt-2.5 max-w-[560px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
              Answers to commonly asked questions about booking and
              participating in sacred Vedic Pujas.
            </p>
          </div>

          {/* 2-Column Responsive Grid */}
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
                      className={`shrink-0 text-veda-primary-hover transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-veda-border/60 px-4 pt-3 pb-4 text-[13.5px] leading-relaxed text-veda-muted sm:px-5 sm:pb-5">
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

export default PujaAllCatalogueListing;
