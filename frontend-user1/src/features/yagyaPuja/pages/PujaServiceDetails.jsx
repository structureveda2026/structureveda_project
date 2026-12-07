import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Sparkles,
  ArrowRight,
  MapPin,
  Clock,
  Landmark,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronRight as BreadcrumbChevron,
  ChevronDown,
  UserCheck,
  Video,
  Sun,
  ScrollText,
  BookOpen,
  Flame,
} from "lucide-react";
import {
  getServiceFallbackImage,
} from "../../../services/pujaCatalogueService";
import pujaCatalogueService from "../../../services/pujaCatalogueService";
import PujaServiceCard from "../components/PujaServiceCard";
import RitualRichTextDescription, {
  stripHtmlToPlainText,
} from "../components/RitualRichTextDescription";
import defaultAboutImage from "../../../assets/images/puja_about.png";
import PublicSEO from "../../../components/common/PublicSEO";

const INSIGHT_ICONS = [ScrollText, Sparkles, BookOpen, Flame, Sun, ShieldCheck];

const PujaServiceDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedServices, setRelatedServices] = useState([]);

  const fallbackImg = getServiceFallbackImage(slug);
  const images =
    Array.isArray(service?.images) && service.images.length > 0
      ? service.images
      : (Array.isArray(service?.galleryImages) && service.galleryImages.length > 0
          ? [service.bannerImage || service.image || fallbackImg, ...service.galleryImages]
          : [service?.bannerImage || service?.image || fallbackImg].filter(Boolean));

  const [currentSlide, setCurrentSlide] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: "smooth" });

    pujaCatalogueService
      .getPujaServiceBySlug(slug)
      .then((data) => {
        if (isMounted) {
          setService(data);
          setCurrentSlide(0);
          setLoading(false);
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error("Error loading puja details:", err);
          setError("Failed to load service details. Please try again.");
          setLoading(false);
        }
      });

    pujaCatalogueService
      .getPujaServices({ limit: 4 })
      .then((res) => {
        if (isMounted && res.services) {
          setRelatedServices(res.services.filter((p) => p.slug !== slug).slice(0, 3));
        }
      })
      .catch((err) => {
        console.warn("Could not load related services:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handlePrevSlide = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextSlide = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleBookNow = () => {
    navigate(`/yagya-puja/puja/${slug}/book`, {
      state: { service },
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6 text-center bg-veda-background">
        <div className="space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary animate-spin">
            <Sparkles size={22} />
          </div>
          <h3 className="font-serif text-[20px] font-semibold text-veda-text">
            Loading Sacred Puja Ceremony...
          </h3>
          <p className="text-[13.5px] text-veda-muted">Retrieving verified Vedic ritual details.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6 text-center bg-veda-background">
        <div className="max-w-[450px]">
          <h2 className="font-serif text-[24px] font-bold text-veda-text">
            Unable to Load Service Details
          </h2>
          <p className="mt-2 text-[14px] text-veda-muted">{error}</p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text hover:bg-veda-primary-hover cursor-pointer"
            >
              Retry
            </button>
            <Link
              to="/yagya-puja/puja"
              className="rounded-full border border-veda-border bg-veda-surface px-6 py-2.5 text-[13px] font-bold text-veda-muted hover:border-veda-primary hover:bg-veda-surface-tint"
            >
              Browse Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6 text-center bg-veda-background">
        <div>
          <h2 className="font-serif text-[28px] font-bold text-veda-text">
            Service Not Found
          </h2>
          <p className="mt-2 text-[14px] text-veda-muted">
            The requested Vedic Puja service is currently not available in our catalogue.
          </p>
          <Link
            to="/yagya-puja/puja"
            className="mt-5 inline-block rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text hover:bg-veda-primary-hover"
          >
            Browse All Puja Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="veda-puja-scope min-h-screen bg-veda-background text-veda-text">
      <PublicSEO service={service} serviceType="puja" />
      {/* =========================================================
          1. HERO SECTION WITH GALLERY & BREADCRUMBS
      ========================================================== */}
      <section className="relative overflow-hidden border-b border-veda-border bg-gradient-to-b from-veda-surface-tint via-veda-background to-veda-background px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16 xl:px-12">
        <div className="pointer-events-none absolute -left-20 top-10 h-[380px] w-[380px] rounded-full bg-veda-primary/10 blur-[100px]" />
        <div className="pointer-events-none absolute right-0 bottom-0 h-[320px] w-[320px] rounded-full bg-veda-secondary/14 blur-[90px]" />

        <div className="relative mx-auto max-w-[1320px]">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-veda-muted">
            <Link to="/" className="transition-colors hover:text-veda-primary-hover">
              Home
            </Link>
            <BreadcrumbChevron size={13} className="text-veda-muted/60" />
            <Link to="/yagya-puja" className="transition-colors hover:text-veda-primary-hover">
              Yagya & Puja
            </Link>
            <BreadcrumbChevron size={13} className="text-veda-muted/60" />
            <Link to="/yagya-puja/puja" className="transition-colors hover:text-veda-primary-hover">
              Puja
            </Link>
            {service.category?.slug && (
              <>
                <BreadcrumbChevron size={13} className="text-veda-muted/60" />
                <Link
                  to={`/yagya-puja/puja/category/${service.category.slug}`}
                  className="transition-colors hover:text-veda-primary-hover"
                >
                  {service.category.name}
                </Link>
              </>
            )}
            <BreadcrumbChevron size={13} className="text-veda-muted/60" />
            <span className="font-semibold text-veda-text truncate max-w-[240px] sm:max-w-none">
              {service.name}
            </span>
          </nav>

          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
            {/* Gallery Column */}
            <div className="lg:col-span-6">
              <div className="group relative overflow-hidden rounded-[26px] sm:rounded-[30px] border-2 border-veda-border bg-veda-surface p-2 shadow-[0_16px_45px_rgba(43,36,29,0.08)] transition-all duration-500 hover:border-veda-primary/70">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] sm:rounded-[24px] bg-[#241a12]">
                  <img
                    src={images[currentSlide] || service.image || fallbackImg}
                    alt={`${service.name} - slide ${currentSlide + 1}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackImg;
                    }}
                    className="h-full w-full object-cover object-center transition-all duration-500"
                    loading="eager"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b120a]/75 via-transparent to-black/20" />

                  {service.isFeatured && (
                    <div className="absolute left-4 top-4 z-10">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#1c130b]/85 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-md shadow-sm">
                        <Sparkles size={11} className="text-veda-primary" />
                        Featured Service
                      </span>
                    </div>
                  )}

                  <div className="absolute bottom-4 left-4 z-10 max-w-[85%]">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-[11.5px] font-medium text-white/95 backdrop-blur-sm shadow-sm">
                      <MapPin size={13} className="shrink-0 text-veda-primary" />
                      <span className="truncate">{service.locationType || "Kashi & Sacred Shrines"}</span>
                    </span>
                  </div>

                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevSlide}
                        aria-label="Previous slide"
                        className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-all hover:bg-black/85 hover:scale-105"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextSlide}
                        aria-label="Next slide"
                        className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-all hover:bg-black/85 hover:scale-105"
                      >
                        <ChevronRight size={20} />
                      </button>

                      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1.5 backdrop-blur-sm">
                        {images.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCurrentSlide(idx)}
                            aria-label={`Go to slide ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              idx === currentSlide
                                ? "w-4 bg-veda-primary"
                                : "w-1.5 bg-white/60 hover:bg-white"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Information Column */}
            <div className="space-y-4 lg:col-span-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary/35 bg-veda-surface-tint px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.24em] text-veda-primary-hover">
                  <Sparkles size={11} className="text-veda-primary" />
                  {service.eyebrow || "VEDIC PUJA SERVICE"}
                </span>
              </div>

              <h1 className="font-serif text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-veda-text sm:text-[34px] lg:text-[38px] xl:text-[42px]">
                {service.name}
              </h1>

              {service.tagline && (
                <p className="font-serif text-[15px] italic leading-snug text-veda-primary-hover sm:text-[16.5px]">
                  "{service.tagline}"
                </p>
              )}

              <p className="text-[13.5px] sm:text-[14.5px] leading-relaxed text-veda-muted">
                {service.shortDescription || stripHtmlToPlainText(service.fullDescription)}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {service.category?.name && (
                  <Link
                    to={`/yagya-puja/puja/category/${service.category.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface-tint px-3.5 py-1.5 text-[13px] font-semibold text-veda-text shadow-2xs hover:border-veda-primary transition-colors"
                  >
                    <Sparkles size={14} className="text-veda-primary" />
                    <span>{service.category.name}</span>
                  </Link>
                )}

                <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface-tint px-3.5 py-1.5 text-[13px] font-semibold text-veda-text shadow-2xs">
                  <Clock size={14} className="text-veda-primary" />
                  <span>Duration: {service.duration || "2 - 3 Hours"}</span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface-tint px-3.5 py-1.5 text-[13px] font-semibold text-veda-text shadow-2xs">
                  <MapPin size={14} className="text-veda-primary" />
                  <span>{service.locationType || "Kashi & Sacred Shrines"}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-veda-border pt-5">
                <div>
                  <span className="block text-[10.5px] font-bold uppercase tracking-wider text-veda-muted">
                    Starting From
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-[28px] font-bold text-veda-text sm:text-[32px]">
                      {service.formattedPrice}
                    </span>
                    <span className="text-[12px] font-medium text-veda-muted">
                      (Incl. Samagri & Sankalp)
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBookNow}
                  className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_8px_24px_rgba(252,163,18,0.3)] transition-all duration-300 hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <span>Book This Puja</span>
                  <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. ABOUT THE PUJA SERVICE
      ========================================================== */}
      <section id="about-service" className="border-b border-veda-border bg-veda-background px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="mx-auto max-w-[1320px]">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-veda-primary-hover sm:text-[11px]">
                Sacred Overview
              </p>
              <h2 className="mt-2 font-serif text-[32px] font-medium leading-[1.12] text-veda-text sm:text-[38px] lg:text-[42px]">
                About the Ceremony
              </h2>
              <div className="mt-4 flex items-center gap-2">
                <span className="h-[2px] w-12 rounded-full bg-veda-primary" />
                <span className="h-1.5 w-1.5 rounded-full bg-veda-secondary" />
              </div>

              <div className="mt-6 space-y-4">
                <RitualRichTextDescription content={service.fullDescription || service.shortDescription} />
                <p className="text-[15px] leading-[1.8] text-veda-muted sm:text-[16px]">
                  Conducted in accordance with authentic Vedic injunctions, this sacred ritual is officiated with strict adherence to mantra pronunciation, pure samagri, and dedicated gotra sankalpa invocation.
                </p>
              </div>

              {/* 4 Feature Highlights */}
              <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4">
                <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-4 shadow-2xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-veda-surface border border-veda-border/60 text-veda-primary-hover">
                    <ShieldCheck size={18} />
                  </div>
                  <h4 className="mt-2.5 font-serif text-[14px] font-bold text-veda-text">
                    Authentic Vidhi
                  </h4>
                  <p className="mt-1 text-[12px] text-veda-muted">
                    Strict adherence to traditional Vedic shastras.
                  </p>
                </div>

                <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-4 shadow-2xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-veda-surface border border-veda-border/60 text-veda-primary-hover">
                    <UserCheck size={18} />
                  </div>
                  <h4 className="mt-2.5 font-serif text-[14px] font-bold text-veda-text">
                    Vedic Acharyas
                  </h4>
                  <p className="mt-1 text-[12px] text-veda-muted">
                    Conducted by certified, experienced priests.
                  </p>
                </div>

                <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-4 shadow-2xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-veda-surface border border-veda-border/60 text-veda-primary-hover">
                    <CheckCircle2 size={18} />
                  </div>
                  <h4 className="mt-2.5 font-serif text-[14px] font-bold text-veda-text">
                    Gotra Sankalpa
                  </h4>
                  <p className="mt-1 text-[12px] text-veda-muted">
                    Personalized name and lineage dedication.
                  </p>
                </div>

                <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-4 shadow-2xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-veda-surface border border-veda-border/60 text-veda-primary-hover">
                    <Video size={18} />
                  </div>
                  <h4 className="mt-2.5 font-serif text-[14px] font-bold text-veda-text">
                    Updates & Prasad
                  </h4>
                  <p className="mt-1 text-[12px] text-veda-muted">
                    Video update and energized prasad delivery.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-[26px] border-2 border-veda-border bg-[#241a12] shadow-xl">
                <img
                  src={defaultAboutImage}
                  alt="Sacred Vedic Ceremony Overview"
                  className="h-[360px] w-full object-cover sm:h-[420px]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-center sm:text-left">
                  <p className="font-serif text-[18px] font-semibold text-white">
                    {service.deity} Invocation
                  </p>
                  <p className="text-[12px] text-white/80">
                    Consecrated with pure dhoop, flowers, and traditional ahutis
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. TRADITIONAL INTENTIONS / SPIRITUAL BENEFITS
      ========================================================== */}
      {service.whyPerform && service.whyPerform.length > 0 && (
        <section className="border-b border-veda-border bg-veda-surface-tint px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto mb-12 max-w-[700px] text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-veda-primary-hover">
                DEVOTIONAL SIGNIFICANCE
              </p>
              <h2 className="mt-3 font-serif text-[32px] font-semibold text-veda-text sm:text-[40px]">
                Why Perform This Puja?
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-veda-muted">
                Traditional purposes and devotional intentions associated with this Vedic ritual.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {service.whyPerform.map((benefit, idx) => (
                <div
                  key={idx}
                  className="group flex flex-col justify-between rounded-[22px] border border-veda-border bg-veda-surface p-6 shadow-2xs transition-all duration-300 hover:border-veda-primary hover:shadow-[0_12px_30px_rgba(252,163,18,0.12)]"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-veda-surface-tint text-veda-primary-hover transition-colors group-hover:bg-veda-primary group-hover:text-veda-text">
                      <Sparkles size={20} />
                    </div>
                    <h3 className="mt-4 font-serif text-[18px] font-bold text-veda-text transition-colors group-hover:text-veda-primary-hover">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-veda-muted">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          4. SPIRITUAL & SCRIPTURAL SIGNIFICANCE
      ========================================================== */}
      {service.significance && service.significance.length > 0 && (
        <section className="border-b border-veda-border bg-veda-background px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto mb-10 max-w-[700px] text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-veda-primary-hover">
                Scriptural Wisdom
              </p>
              <h2 className="mt-2 font-serif text-[32px] font-medium text-veda-text sm:text-[40px]">
                Spiritual Significance
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-veda-muted">
                Rooted in timeless Vedic texts, performing this ritual aligns the devotee with traditional spiritual heritage.
              </p>
            </div>

            <div className="space-y-3.5 max-w-[900px] mx-auto">
              {service.significance.map((item, idx) => {
                const IconComponent = INSIGHT_ICONS[idx % INSIGHT_ICONS.length];
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-4 rounded-2xl border border-veda-border bg-veda-surface-tint p-4 sm:p-5 transition hover:border-veda-primary"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-veda-border bg-veda-surface text-veda-primary-hover shadow-2xs">
                      <IconComponent size={17} />
                    </div>
                    <p className="text-[14px] leading-relaxed text-veda-text">
                      {item}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          5. WHAT'S INCLUDED IN THE SERVICE
      ========================================================== */}
      {service.whatsIncluded && service.whatsIncluded.length > 0 && (
        <section className="border-b border-veda-border bg-veda-surface-tint px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-[1100px]">
            <div className="mx-auto mb-12 max-w-[700px] text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-veda-primary-hover">
                SERVICE DELIVERABLES
              </p>
              <h2 className="mt-3 font-serif text-[32px] font-semibold text-veda-text sm:text-[40px]">
                What's Included in Your Service
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-veda-muted">
                Complete peace of mind with authentic ritual execution, pure samagri, and sanctified prasadam delivery.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {service.whatsIncluded.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 rounded-2xl border border-veda-border bg-veda-surface p-5 shadow-2xs transition hover:border-veda-primary"
                >
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary-hover">
                    <CheckCircle2 size={16} />
                  </div>
                  <span className="text-[14px] font-medium text-veda-text leading-snug">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          6. PROCEDURE / HOW IT IS PERFORMED
      ========================================================== */}
      {service.procedureSteps && service.procedureSteps.length > 0 && (
        <section className="border-b border-veda-border bg-veda-background px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-[1240px]">
            <div className="mx-auto mb-12 max-w-[700px] text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-veda-primary-hover">
                AUTHENTIC VEDIC VIDHI
              </p>
              <h2 className="mt-3 font-serif text-[32px] font-semibold text-veda-text sm:text-[40px]">
                How the Puja is Performed
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-veda-muted">
                A structured ceremonial flow conducted by trained Vedic priests.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {service.procedureSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-[22px] border border-veda-border bg-veda-surface p-6 shadow-2xs transition-all duration-300 hover:border-veda-primary"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-[26px] font-bold text-veda-primary">
                        {step.step || (step.stepNumber ? String(step.stepNumber).padStart(2, "0") : `0${idx + 1}`)}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary-hover">
                        <CheckCircle2 size={16} />
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-[18px] font-bold text-veda-text">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-veda-muted">
                      {step.description}
                    </p>
                  </div>
                  <div className="mt-6 border-t border-veda-border/60 pt-3 text-[11px] font-bold uppercase tracking-wider text-veda-primary-hover">
                    Phase {String(idx + 1).padStart(2, "0")} of {String(service.procedureSteps.length).padStart(2, "0")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          7. WHEN AND WHERE (VENUE & SCHEDULING)
      ========================================================== */}
      <section id="service-when-where" className="border-b border-veda-border bg-veda-surface-tint px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="mx-auto max-w-[1240px]">
          <div className="mx-auto mb-12 max-w-[700px] text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-veda-primary-hover">
              VENUE & SCHEDULING
            </p>
            <h2 className="mt-3 font-serif text-[32px] font-semibold text-veda-text sm:text-[40px]">
              When and Where
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-veda-muted">
              Flexible scheduling, sanctified venues, and ceremony duration details.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-[24px] border border-veda-border bg-veda-surface p-7 shadow-2xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-veda-surface-tint text-veda-primary-hover">
                <Landmark size={22} />
              </div>
              <h3 className="mt-5 font-serif text-[20px] font-bold text-veda-text">
                Available Locations
              </h3>
              <p className="mt-2 text-[14px] font-semibold text-veda-primary-hover">
                {service.locationType || "Kashi & Sacred Mandirs"}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-veda-muted">
                {service.isKashiAvailable
                  ? "Can be organized directly in Kashi on sacred Ganga ghats or consecrated ashram mandirs."
                  : "Organized in consecrated Vedic shrines and traditional mandirs."}
              </p>
            </div>

            <div className="rounded-[24px] border border-veda-border bg-veda-surface p-7 shadow-2xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-veda-surface-tint text-veda-primary-hover">
                <Clock size={22} />
              </div>
              <h3 className="mt-5 font-serif text-[20px] font-bold text-veda-text">
                Flexible Scheduling
              </h3>
              <p className="mt-2 text-[14px] font-semibold text-veda-primary-hover">
                Auspicious Tithi / Chosen Date
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-veda-muted">
                Services can be coordinated on your requested date or aligned with an auspicious muhurat calculated by our Jyotish Acharyas.
              </p>
            </div>

            <div className="rounded-[24px] border border-veda-border bg-veda-surface p-7 shadow-2xs sm:col-span-2 lg:col-span-1">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-veda-surface-tint text-veda-primary-hover">
                <ShieldCheck size={22} />
              </div>
              <h3 className="mt-5 font-serif text-[20px] font-bold text-veda-text">
                Estimated Duration
              </h3>
              <p className="mt-2 text-[14px] font-semibold text-veda-primary-hover">
                {service.duration || "2 - 3 Hours"} (Approx.)
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-veda-muted">
                Covers preparation, gotra sankalpa recitation, continuous offerings, and concluding Maha Aarti.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          8. SERVICE-SPECIFIC FAQ
      ========================================================== */}
      {service.faqs && service.faqs.length > 0 && (
        <section className="border-b border-veda-border bg-veda-background px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-[860px]">
            <div className="mb-12 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-veda-primary-hover">
                FREQUENTLY ASKED QUESTIONS
              </p>
              <h2 className="mt-3 font-serif text-[32px] font-semibold text-veda-text sm:text-[40px]">
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-[15px] text-veda-muted">
                Common questions regarding this specific Puja service.
              </p>
            </div>

            <div className="space-y-3.5">
              {service.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-veda-border bg-veda-surface shadow-2xs transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between p-5 text-left hover:bg-veda-surface-tint cursor-pointer"
                    >
                      <span className="font-serif text-[17px] font-semibold text-veda-text">
                        {faq.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-veda-primary-hover transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-veda-border/60 bg-veda-surface-tint/45 px-5 pb-5 pt-3.5 text-[14px] leading-relaxed text-veda-muted">
                        <p>{faq.answer}</p>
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
          9. RELATED PUJA SERVICES
      ========================================================== */}
      {relatedServices.length > 0 && (
        <section className="border-b border-veda-border bg-veda-surface-tint px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-[1280px]">
            <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-veda-primary-hover">
                  EXPLORE MORE TRADITIONS
                </p>
                <h2 className="mt-2 font-serif text-[32px] font-semibold text-veda-text sm:text-[38px]">
                  Related Puja Services
                </h2>
              </div>
              <Link
                to="/yagya-puja/puja"
                className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[12.5px] font-bold text-veda-text shadow-2xs transition hover:border-veda-primary hover:bg-veda-background"
              >
                <span>View All Services</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {relatedServices.map((rel) => (
                <PujaServiceCard key={rel.id} service={rel} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          10. FINAL CTA
      ========================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-veda-background to-veda-surface-tint px-5 py-20 text-center sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[750px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1 shadow-2xs">
            <Sparkles size={13} className="text-veda-primary" />
            <span className="text-[10.5px] font-bold uppercase tracking-[0.28em] text-veda-primary-hover">
              SANATAN TRADITION
            </span>
          </div>

          <h2 className="mt-4 font-serif text-[34px] font-semibold leading-tight text-veda-text sm:text-[44px]">
            Begin Your Sacred Sankalp
          </h2>

          <p className="mt-4 text-[15.5px] leading-relaxed text-veda-muted sm:text-[16px]">
            Arrange the sacred {service.name} performed with traditional Vedic authenticity, pure samagri, and dedicated gotra recitation.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleBookNow}
              className="group inline-flex items-center gap-2.5 rounded-full bg-veda-primary px-9 py-4 text-[14.5px] font-bold text-veda-text shadow-[0_10px_28px_rgba(252,163,18,0.3)] transition-all duration-300 hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
            >
              <span>Book This Puja</span>
              <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <Link
              to="/yagya-puja/puja"
              className="inline-flex items-center gap-2 rounded-full border-2 border-veda-border bg-veda-surface px-7 py-3.5 text-[14px] font-bold text-veda-text shadow-2xs transition hover:border-veda-primary hover:bg-veda-surface-tint"
            >
              Explore All Puja Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PujaServiceDetails;
