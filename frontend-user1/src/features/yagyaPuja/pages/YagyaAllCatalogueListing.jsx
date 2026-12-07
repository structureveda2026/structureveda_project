import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import yagyaCatalogueService from "../../../services/yagyaCatalogueService";
import YagyaCategoryCard from "../components/YagyaCategoryCard";
import YagyaServiceCard from "../components/YagyaServiceCard";
import {
  Sparkles,
  RefreshCw,
  ChevronRight as BreadcrumbChevron,
  ChevronDown,
  BookOpen,
  ArrowRight,
  MessageSquare,
} from "lucide-react";

import heroBgImg from "../../../assets/images/yagya/yagya-fire-ritual.webp.png";
import ctaBgImg from "../../../assets/images/yagya/yagya-final-cta.webp.png";

// ── Static FAQ Content tailored for Yagya ──
const FAQ_ITEMS = [
  {
    q: "What is the difference between a Puja and a multi-day Yagya?",
    a: "While a Puja is typically a devotional ceremony performed over a few hours, a Yagya is an extensive Shastric sacrifice involving consecrated fire kunds, thousands of specific ahutis (oblations), Rigvedic or Yajurvedic recitations, and multiple specialized Vedic priests chanting over consecutive days.",
  },
  {
    q: "Can I participate in a Yagya remotely?",
    a: "Yes. For devotees unable to travel to Kashi, ceremonies are performed via Remote Gotra Sankalpa where your name, gotra, family members, and specific intention are chanted by the acharya each morning. Consecrated bhasma, yantra, and prasad are safely dispatched to your doorstep.",
  },
  {
    q: "How many Pandits perform each Yagya?",
    a: "Depending on the chosen ceremony and duration (3, 5, 7, 9, or 11 days), our Yagyas are conducted by a team of 3 to 11 certified Vedic pandits led by an experienced Mukhya Acharya in Kashi.",
  },
  {
    q: "What samagri (ritual offerings) are used in the Yagya?",
    a: "Only 100% authentic Shastric offerings are used, including pure desi cow bilona ghee, sacred kashtha wood (palash, khadir, sami), lotus seeds, guggul, bilva patra, and sacred botanical herbs prescribed in the Kalpa Sutras.",
  },
  {
    q: "Can I include my family members in the Sankalp?",
    a: "Yes. You may list all family members along with their names, gotras, and birth stars (nakshatras) during booking so the pandits include them during the daily morning sankalpa.",
  },
  {
    q: "How do I choose the right Yagya duration for my intention?",
    a: "Standard Yagyas are organized in 3, 5, 7, or 11-day cycles. For complex planetary remediation or specific life milestones, our experienced Vedic astrologers can guide you to the ideal ceremony and duration through a personalized consultation.",
  },
];

/**
 * ALL YAGYA CATEGORIES PAGE (/yagya-puja/yagya/all)
 * Displays all active Vedic Yagya categories without pagination.
 * Features an editorial sacred ritual hero banner, responsive 3-column category grid,
 * recommended Yagya services, consultation CTA banner, and ritual FAQs.
 */
const YagyaAllCatalogueListing = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Recommended Yagya services
  const [recommendedServices, setRecommendedServices] = useState([]);
  const [loadingRecommended, setLoadingRecommended] = useState(true);

  // FAQ accordion state (first item open by default)
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Set document title & scroll to top on mount
  useEffect(() => {
    document.title = "All Yagya Categories in Kashi • Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Fetch all active categories from backend API
  useEffect(() => {
    let isMounted = true;

    yagyaCatalogueService
      .getYagyaCategories(reloadTrigger > 0)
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
        console.error("Could not load all Yagya categories:", err);
        setError("Unable to load Yagya categories. Please check your connection and try again.");
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadTrigger]);

  // Fetch Recommended Yagya Services (6 curated services from API)
  useEffect(() => {
    let isMounted = true;

    yagyaCatalogueService
      .getYagyaServices({ limit: 6, sortBy: "featured" })
      .then((res) => {
        if (!isMounted) return;
        if (res && Array.isArray(res.services)) {
          setRecommendedServices(res.services);
        }
        setLoadingRecommended(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Could not load recommended Yagya services:", err);
        setLoadingRecommended(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div id="all-yagya-categories" className="min-h-screen bg-veda-background text-veda-text">
      {/* ── FULL-WIDTH EDITORIAL YAGYA HERO BANNER ── */}

      <header className="group relative w-full overflow-hidden border-y border-veda-border bg-[#140c06]">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroBgImg}
            alt="Sacred Vedic Yagya havan ritual ceremony"
            className="h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
            loading="eager"
          />

          {/* Left-weighted gradient for readable text */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[rgba(15,9,4,0.94)] via-[rgba(15,9,4,0.78)] via-40% to-[rgba(15,9,4,0.12)]"
          />

          {/* Subtle top and bottom overlays */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/30 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent"
          />

          {/* Warm ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-veda-primary/10 blur-[130px]"
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 mx-auto flex min-h-[440px] w-full max-w-[1440px] items-center px-5 py-16 sm:min-h-[480px] sm:px-10 lg:min-h-[520px] lg:px-16 xl:px-20">

          {/* Left-aligned content */}
          <div className="w-full max-w-[650px] text-left">

            {/* Heading */}
            <h1 className="font-serif text-[34px] font-bold leading-[1.16] tracking-tight text-white sm:text-[44px] lg:text-[54px] xl:text-[60px]">
              All Vedic{" "}
              <span className="text-veda-secondary">Yagya</span>
              <br className="hidden sm:block" /> Categories
            </h1>

            {/* Description */}
            <p className="mt-5 max-w-[590px] text-[14px] leading-[1.8] text-white/85 sm:text-[16px] lg:text-[17px]">
              Select a consecrated Vedic deity tradition or Shastric purpose
              to discover authentic multi-day Yagyas conducted by verified
              Pandits in Kashi.
            </p>

            {/* Tradition Indicators */}
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-[12px] font-medium text-white/85 sm:text-[13px]">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-veda-primary shadow-[0_0_10px_rgba(252,163,18,0.6)]" />
                <span>Canonical Yagya Traditions</span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-veda-primary shadow-[0_0_10px_rgba(252,163,18,0.6)]" />
                <span>Strict Kalpa &amp; Agama Shastra Vidhi</span>
              </div>
            </div>

            {/* Bottom decorative accent */}
            <div className="mt-8 h-[2px] w-20 rounded-full bg-gradient-to-r from-veda-primary to-transparent" />
          </div>
        </div>
      </header>

      {/* ── SECTION 1: ALL YAGYA CATEGORIES DIRECTORY ── */}
      <section className="mx-auto max-w-[1240px] px-4 pt-5 pb-6 sm:px-6 sm:pt-20 sm:pb-20 lg:px-8">
        {/* Section Header */}

        <div className="mb-10 text-center sm:mb-12">
          {/* Eyebrow */}
          {/* Two-color heading */}
          <h2 className="font-serif text-[28px] font-bold leading-tight tracking-tight text-veda-text sm:text-[36px] lg:text-[40px]">
            Discover Your{" "}
            <span className="text-veda-primary-hover">
              Yagya Tradition
            </span>
          </h2>

          {/* Decorative underline */}
          <div className="mx-auto mt-4 h-[3px] w-16 rounded-full bg-gradient-to-r from-veda-primary to-veda-secondary" />

          {/* Description */}
          <p className="mx-auto mt-4 max-w-[620px] text-[14px] leading-relaxed text-veda-muted sm:text-[16px]">
            Explore multi-day Yagya traditions arranged by deity, planetary
            remediation, and spiritual intention.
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
                  <div className="mx-auto h-3.5 w-1/2 rounded bg-veda-surface-tint" />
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
              <YagyaCategoryCard key={category.id || category.slug} category={category} />
            ))}
          </div>
        ) : (
          <div className="shadow-xs rounded-[28px] border border-veda-border bg-veda-surface p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary-hover">
              <Sparkles size={24} />
            </div>
            <h3 className="mt-4 font-serif text-[22px] font-bold text-veda-text">
              No Yagya Categories Found
            </h3>
            <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-relaxed text-veda-muted">
              Please check back shortly as active Vedic traditions are being consecrated.
            </p>
          </div>
        )}
      </section>

      {/* ── SECTION 2: RECOMMENDED YAGYAS ── */}
      <section className="border-t border-veda-border bg-veda-surface-tint py-5 sm:py-10 lg:py-10">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">

          <div className="mb-10 text-center sm:mb-12">
            {/* Two-color heading */}
            <h2 className="font-serif text-[28px] font-bold leading-tight tracking-tight text-veda-text sm:text-[36px] lg:text-[40px]">
              Recommended{" "}
              <span className="text-veda-primary-hover">
                Yagyas
              </span>
            </h2>

            {/* Decorative divider */}
            <div className="mx-auto mt-4 flex items-center justify-center gap-1.5">
              <span className="h-[2px] w-7 rounded-full bg-veda-secondary" />
              <span className="h-2 w-2 rotate-45 rounded-[1px] bg-veda-primary" />
              <span className="h-[2px] w-7 rounded-full bg-veda-secondary" />
            </div>

            {/* Description */}
            <p className="mx-auto mt-4 max-w-[650px] text-[14px] leading-[1.8] text-veda-muted sm:text-[16px]">
              Explore powerful multi-day Yagyas chosen for health recovery,
              planetary relief, and divine prosperity.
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
                    <div className="h-3.5 w-full rounded bg-veda-surface-tint" />
                    <div className="h-3.5 w-4/5 rounded bg-veda-surface-tint" />
                  </div>
                </div>
              ))}
            </div>
          ) : recommendedServices.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommendedServices.map((service) => (
                <YagyaServiceCard key={service.id || service.slug} service={service} />
              ))}
            </div>
          ) : null}

          {/* Bottom Explore All Yagyas CTA linking to /yagya-puja/yagya */}
          <div className="mt-12 text-center">
            <Link
              to="/yagya-puja/yagya"
              className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-sm transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>Explore All Yagyas</span>
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>


      {/* ── SECTION 3: NEED GUIDANCE? (CINEMATIC CTA BANNER) ── */}
      <section className="border-b border-veda-border bg-veda-background px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-14">
        {/* Banner Container */}
        <div className="group relative mx-auto flex min-h-[420px] w-full max-w-[1600px] items-center justify-center overflow-hidden rounded-[24px] border border-veda-border bg-[#1a110a] px-5 py-16 shadow-[0_12px_40px_rgba(40,25,10,0.12)] sm:min-h-[460px] sm:rounded-[28px] sm:px-10 sm:py-20 lg:min-h-[480px] lg:px-16">

          {/* Background Ritual Imagery */}
          <div className="absolute inset-0 z-0">
            <img
              src={ctaBgImg}
              alt="Sacred Vedic Yagya rituals and consecrated Agni"
              className="h-full w-full object-cover object-center opacity-50 transition-transform duration-1000 group-hover:scale-[1.02] motion-reduce:transform-none"
              loading="lazy"
            />

            {/* Cinematic Warm Overlay */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#160e08]/75 via-[#1a110a]/70 to-[#160e08]/85"
            />

            {/* Side Vignettes */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#140c06]/35 via-transparent to-[#140c06]/35"
            />

            {/* Top and Bottom Vignettes */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent"
            />

            {/* Ambient Golden Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-veda-primary/15 blur-[120px]"
            />
          </div>

          {/* Content */}
          <div className="relative z-10 mx-auto w-full max-w-[850px] text-center text-white">

            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 rounded-full border border-veda-primary/50 bg-black/35 px-4 py-2 shadow-sm backdrop-blur-md">
              <MessageSquare size={13} className="text-veda-secondary" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-veda-secondary sm:text-[11px]">
                Need Guidance?
              </span>
            </div>

            {/* Heading */}
            <h2 className="mx-auto mt-6 max-w-[780px] font-serif text-[29px] font-bold leading-[1.2] tracking-tight text-white sm:text-[38px] lg:text-[46px]">
              Not Sure Which{" "}
              <span className="text-veda-secondary">Yagya</span>{" "}
              Is Right for You?
            </h2>

            {/* Decorative Divider */}
            <div className="mx-auto mt-5 flex items-center justify-center gap-2">
              <span className="h-px w-9 bg-veda-secondary/60" />
              <span className="h-2 w-2 rotate-45 rounded-[1px] bg-veda-primary" />
              <span className="h-px w-9 bg-veda-secondary/60" />
            </div>

            {/* Description */}
            <p className="mx-auto mt-5 max-w-[650px] text-[14px] leading-[1.8] text-white/85 sm:text-[16px] lg:text-[17px]">
              Speak with our Vedic scholars to determine the ideal multi-day
              Yagya ceremony and ahutis tailored to your planetary horoscope
              and sankalpa.
            </p>

            {/* CTA Button */}
            <div className="mt-8 flex justify-center">
              <Link
                to="/book-consultation"
                className="group/btn inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full border border-veda-secondary bg-veda-primary px-7 py-3.5 text-[13px] font-bold text-veda-text shadow-[0_5px_22px_rgba(252,163,18,0.32)] transition-all duration-300 hover:-translate-y-1 hover:bg-veda-primary-hover hover:shadow-[0_8px_28px_rgba(252,163,18,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a110a] sm:px-9 sm:text-[14px]"
              >
                <span>Talk to an Astrologer</span>
                <ArrowRight
                  size={17}
                  className="transition-transform duration-300 group-hover/btn:translate-x-1"
                />
              </Link>
            </div>

            {/* Supporting Text */}
            <p className="mt-5 text-[11px] font-medium tracking-wide text-white/55 sm:text-xs">
              Get guidance to choose a suitable Vedic ritual for your intention.
            </p>
          </div>
        </div>
      </section>


      {/* ── SECTION 4: FREQUENTLY ASKED QUESTIONS ── */}
      <section className="border-t border-veda-border bg-white py-6 sm:py-20 lg:py-8">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">

            {/* Two-tone heading */}
            <h2 className="font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
              Frequently Asked{" "}
              <span className="text-veda-primary-hover">
                Questions
              </span>
            </h2>

            {/* Decorative divider */}
            <div className="mx-auto mt-4 flex items-center justify-center gap-2">
              <span className="h-px w-10 bg-veda-border" />
              <Sparkles size={13} className="text-veda-primary" />
              <span className="h-px w-10 bg-veda-border" />
            </div>

            {/* Description */}
            <p className="mx-auto mt-4 max-w-[600px] text-[14px] leading-7 text-veda-muted sm:text-[15.5px]">
              Find answers to common questions about booking, ritual arrangements,
              participation, and the sacred traditions of Vedic Yagyas.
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
                      className={`shrink-0 text-veda-warning transition-transform duration-300 ${isOpen ? "rotate-180 text-veda-primary-hover" : ""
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

export default YagyaAllCatalogueListing;
