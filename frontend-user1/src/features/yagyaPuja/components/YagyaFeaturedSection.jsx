import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, RefreshCw } from "lucide-react";
import yagyaCatalogueService from "../../../services/yagyaCatalogueService";
import YagyaServiceCard from "./YagyaServiceCard";

/**
 * Featured Yagya Offerings section for the Yagya Landing Page.
 * Fetches active featured Yagya services via getYagyaServices()
 * and displays up to 6 cards using YagyaServiceCard.
 */
const YagyaFeaturedSection = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    yagyaCatalogueService
      .getYagyaServices({
        isFeatured: true,
        limit: 50,
        sortBy: "featured",
      })
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res?.services)
          ? res.services.filter((item) => item && item.slug)
          : [];
        setServices(list);
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Failed to fetch featured yagya services:", err);
        setError(
          "Unable to load featured Yagya offerings right now. Please try again."
        );
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setReloadKey((prev) => prev + 1);
  };

  const showViewAll = !loading && !error && services.length >= 6;

  return (
    <section
      id="yagya-featured-showcase"
      className="relative overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Section Header */}
        <div className="mx-auto mb-10 max-w-[760px] text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold leading-tight sm:text-[36px] lg:text-[40px]">
            <span className="text-veda-text">Featured Yagya </span>
            <span className="text-veda-primary">Offerings</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[660px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Explore consecrated multi-day Vedic Yagya ceremonies performed in
            Kashi, with details on ritual duration, Vedic Purohit arrangements,
            and Sankalpa participation.
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
            <span className="text-[12px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="flex flex-col overflow-hidden rounded-[24px] border border-veda-border bg-veda-surface shadow-xs animate-pulse"
              >
                <div className="h-[230px] w-full bg-veda-border/60" />

                <div className="space-y-3 p-6">
                  <div className="h-4 w-2/3 rounded bg-veda-border/60" />
                  <div className="h-5 w-4/5 rounded bg-veda-border/75" />
                  <div className="h-3.5 w-full rounded bg-veda-border/45" />
                  <div className="h-3.5 w-3/4 rounded bg-veda-border/45" />

                  <div className="flex items-center justify-between border-t border-veda-border/50 pt-4">
                    <div className="h-6 w-20 rounded bg-veda-border/60" />
                    <div className="h-8 w-24 rounded-full bg-veda-border/60" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="mx-auto max-w-[620px] rounded-[24px] border border-veda-error/30 bg-veda-error/5 p-8 text-center sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-veda-error/10 text-veda-error">
              <RefreshCw size={22} />
            </div>

            <h3 className="mt-4 font-serif text-[21px] font-bold text-veda-text">
              Unable to Load Featured Yagyas
            </h3>

            <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        ) : services.length === 0 ? (
          /* Empty State */
          <div className="mx-auto max-w-[620px] rounded-[24px] border border-veda-border bg-veda-surface p-8 text-center shadow-2xs sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary">
              <Sparkles size={22} />
            </div>

            <h3 className="mt-4 font-serif text-[21px] font-bold text-veda-text">
              Featured Yagya Offerings Unavailable
            </h3>

            <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
              No featured Yagya ceremonies are currently listed. You can still
              browse all available categories to explore traditional services.
            </p>

            <Link
              to="/yagya-puja/yagya/all"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-surface px-6 py-2.5 text-[13px] font-bold text-veda-text transition hover:bg-veda-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>Browse All Yagya Categories</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          /* Featured Yagya Cards: 3 Columns on Desktop, Max 6 Cards */
          <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {services.slice(0, 6).map((service) => (
              <YagyaServiceCard
                key={service.id || service.slug}
                service={service}
              />
            ))}
          </div>
        )}

        {/* View All CTA: Only When 6 or More Featured Services Exist */}
        {showViewAll && (
          <div className="mt-10 text-center lg:mt-12">
            <Link
              to="/yagya-puja/yagya/all-services"
              className="group inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_4px_16px_rgba(252,163,18,0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-veda-primary-hover hover:shadow-[0_6px_22px_rgba(252,163,18,0.36)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span>View All Yagyas</span>

              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default YagyaFeaturedSection;
