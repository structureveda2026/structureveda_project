import { useState, useEffect } from "react";
import { ArrowRight, Clock, AlertCircle, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import { PUJA_CATALOGUE_LIST } from "../../data/pujaCatalogueData";
import { YAGYA_CATALOGUE_LIST } from "../../data/yagyaCatalogueData";
import pujaCatalogueService from "../../../../services/pujaCatalogueService";
import yagyaCatalogueService from "../../../../services/yagyaCatalogueService";

const mergeUpToLimit = (primary = [], backfill = [], max = 6) => {
  const seen = new Set();
  const merged = [];

  for (const item of [...primary, ...backfill]) {
    if (!item) continue;

    const key = item.slug || item.id;
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);

    merged.push(item);

    if (merged.length >= max) break;
  }

  return merged;
};

const formatPrice = (item) => {
  if (item.formattedPrice) return item.formattedPrice;

  if (item.startingPrice !== undefined && item.startingPrice !== null) {
    return `₹${Number(item.startingPrice).toLocaleString("en-IN")}`;
  }

  return "Price on request";
};

/* Individual service card */
const RitualServiceCard = ({ item, type }) => {
  const isPuja = type === "puja";

  const category = isPuja
    ? item.deity || "Vedic Deity"
    : item.purposeCategory || "Vedic Anushthan";

  const duration = isPuja
    ? item.duration || "2–3 Hours"
    : item.durationDisplay || item.duration || "Multi-Day";

  const description =
    item.shortDescription ||
    "Experience an authentic Vedic ceremony performed according to traditional practices.";

  const destination = isPuja
    ? `/yagya-puja/puja/${item.slug}`
    : `/yagya-puja/yagya/${item.slug}`;

  return (
    <Link
      to={destination}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-veda-border bg-veda-background shadow-[0_3px_12px_rgba(43,36,29,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary/70 hover:shadow-[0_14px_30px_rgba(43,36,29,0.12)]"
    >
      {/* Image */}
      <div className="relative aspect-[16/9] overflow-hidden bg-veda-surface-tint">
        <img
          src={item.image}
          alt={item.name || category}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#21150B]/55 via-transparent to-transparent" />

        {/* Category and duration */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/40 bg-white/90 px-3 py-1.5 font-sans text-[11px] font-semibold text-veda-text shadow-sm backdrop-blur-sm">
            {category}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-[#21150B]/65 px-3 py-1.5 font-sans text-[11px] font-medium text-white backdrop-blur-sm">
            <Clock size={11} />
            {duration}
          </span>
        </div>
      </div>

      {/* Card content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h4 className="font-serif text-[20px] font-semibold leading-snug text-veda-text transition-colors duration-200 group-hover:text-veda-primary-hover">
          {item.name}
        </h4>

        <p className="mt-2 line-clamp-2 min-h-[42px] font-sans text-[13px] leading-[1.65] text-veda-muted">
          {description}
        </p>

        {/* Price and CTA */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-veda-border/70 pt-4">
          <span className="font-sans text-[17px] font-bold text-veda-primary-hover">
            {formatPrice(item)}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-lg border border-veda-border bg-veda-surface-tint px-3 py-2 font-sans text-[12px] font-semibold text-veda-text transition-all duration-200 group-hover:border-veda-primary group-hover:bg-veda-primary group-hover:text-white">
            View Details
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </Link>
  );
};

/* Section heading decoration */
const SectionDecoration = () => (
  <div
    aria-hidden="true"
    className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary/70"
  >
    <span className="h-px w-12 bg-veda-primary/40 sm:w-16" />
    <span className="text-base">✦</span>
    <span className="text-xl">♧</span>
    <span className="text-base">✦</span>
    <span className="h-px w-12 bg-veda-primary/40 sm:w-16" />
  </div>
);

/* Category heading */
const CategoryHeading = ({ title, count, to }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
    <div>
      {/* <span className="font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-veda-primary-hover">
        {eyebrow}
      </span> */}

      <h3 className="mt-1 font-serif text-[27px] font-semibold leading-tight text-veda-text sm:text-[30px]">
        {title}
      </h3>
    </div>

    <Link
      to={to}
      className="group inline-flex shrink-0 items-center gap-2 rounded-lg border border-veda-border bg-veda-surface px-4 py-2.5 font-sans text-[12px] font-semibold text-veda-text transition-all duration-200 hover:border-veda-primary hover:bg-veda-primary hover:text-white"
    >
      View All {title.replace("Popular ", "")}
      {count > 0 && <span className="opacity-70">({count})</span>}
      <ArrowRight
        size={14}
        className="transition-transform group-hover:translate-x-1"
      />
    </Link>
  </div>
);

const UmbrellaPopularServices = () => {
  const [popularPujas, setPopularPujas] = useState(() =>
    PUJA_CATALOGUE_LIST.slice(0, 6),
  );

  const [popularYagyas, setPopularYagyas] = useState(() =>
    YAGYA_CATALOGUE_LIST.slice(0, 6),
  );

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadFeaturedOfferings = async () => {
      const [pujaResult, yagyaResult] = await Promise.allSettled([
        pujaCatalogueService.getPujaServices({
          isFeatured: true,
          limit: 6,
        }),
        yagyaCatalogueService.getYagyaServices({
          isFeatured: true,
          limit: 6,
        }),
      ]);

      if (cancelled) return;

      let anyFailed = false;

      if (
        pujaResult.status === "fulfilled" &&
        pujaResult.value?.services?.length > 0
      ) {
        let pujaItems = pujaResult.value.services.slice(0, 6);

        if (pujaItems.length < 6) {
          try {
            const allPujasRes = await pujaCatalogueService.getPujaServices({
              limit: 6,
            });

            if (!cancelled && allPujasRes?.services?.length > 0) {
              pujaItems = mergeUpToLimit(pujaItems, allPujasRes.services, 6);
            }
          } catch {
            pujaItems = mergeUpToLimit(pujaItems, PUJA_CATALOGUE_LIST, 6);
          }
        }

        if (!cancelled) {
          setPopularPujas(pujaItems.slice(0, 6));
        }
      } else {
        anyFailed = true;
        setPopularPujas(PUJA_CATALOGUE_LIST.slice(0, 6));
      }

      if (
        yagyaResult.status === "fulfilled" &&
        yagyaResult.value?.services?.length > 0
      ) {
        let yagyaItems = yagyaResult.value.services.slice(0, 6);

        if (yagyaItems.length < 6) {
          try {
            const allYagyasRes = await yagyaCatalogueService.getYagyaServices({
              limit: 6,
            });

            if (!cancelled && allYagyasRes?.services?.length > 0) {
              yagyaItems = mergeUpToLimit(yagyaItems, allYagyasRes.services, 6);
            }
          } catch {
            yagyaItems = mergeUpToLimit(yagyaItems, YAGYA_CATALOGUE_LIST, 6);
          }
        }

        if (!cancelled) {
          setPopularYagyas(yagyaItems.slice(0, 6));
        }
      } else {
        anyFailed = true;
        setPopularYagyas(YAGYA_CATALOGUE_LIST.slice(0, 6));
      }

      if (!cancelled) {
        setLoadError(anyFailed);
        setLoading(false);
      }
    };

    loadFeaturedOfferings();

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setLoadError(false);
    setReloadTick((prev) => prev + 1);
  };

  const renderSkeletonCards = () =>
    Array.from({ length: 4 }).map((_, index) => (
      <div
        key={index}
        className="animate-pulse overflow-hidden rounded-2xl border border-veda-border bg-veda-surface"
      >
        <div className="aspect-[16/9] bg-veda-surface-tint" />
        <div className="space-y-3 p-5">
          <div className="h-4 w-3/4 rounded bg-veda-surface-tint" />
          <div className="h-3 w-full rounded bg-veda-surface-tint" />
          <div className="h-8 w-24 rounded bg-veda-surface-tint" />
        </div>
      </div>
    ));

  const visiblePujas = popularPujas.slice(0, 4);
  const visibleYagyas = popularYagyas.slice(0, 4);

  return (
    <section className="relative overflow-hidden border-y border-veda-border  px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      {/* Decorative background elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-28 size-72 rounded-full border border-veda-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 size-72 rounded-full border border-veda-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-20 size-72 rounded-full border border-veda-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -right-20 size-72 rounded-full border border-veda-primary/10"
      />

      <div className="relative mx-auto max-w-[1320px]">
        {/* Main heading */}
        <div className="mx-auto mb-12 max-w-[760px] text-center sm:mb-14">
          <h2 className="font-serif text-[32px] font-semibold leading-tight text-veda-text sm:text-[40px] lg:text-[46px]">
            Most Prescribed{" "}
            <span className="text-veda-primary-hover">Vedic Ceremonies</span>
          </h2>

          <p className="mx-auto mt-3 max-w-[650px] font-sans text-[14px] leading-relaxed text-veda-muted sm:text-[16px]">
            Structured Shastric ceremonies most frequently performed in Kashi
            and holy shrines for spiritual resolution, protection, and family
            wellbeing.
          </p>

          {/* <SectionDecoration /> */}
        </div>

        {/* API fallback notice */}
        {loadError && !loading && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-veda-border bg-veda-background px-4 py-3 text-[13px] text-veda-muted">
            <div className="flex items-center gap-2">
              <AlertCircle
                size={16}
                className="shrink-0 text-veda-primary-hover"
              />
              <span>
                Showing curated ritual highlights. Live catalogue data could not
                be fully refreshed.
              </span>
            </div>

            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 font-semibold text-veda-primary-hover hover:underline"
            >
              <RefreshCw size={13} />
              Retry
            </button>
          </div>
        )}

        {/* Popular Puja */}
        <div>
          <CategoryHeading
            title="Popular Puja"
            count={popularPujas.length}
            to="/yagya-puja/puja"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {loading
              ? renderSkeletonCards()
              : visiblePujas.map((item) => (
                  <RitualServiceCard
                    key={item.id || item.slug}
                    item={item}
                    type="puja"
                  />
                ))}
          </div>
        </div>

        {/* Popular Yagya */}
        <div className="mt-14 sm:mt-16">
          <CategoryHeading
            title="Popular Yagya"
            count={popularYagyas.length}
            to="/yagya-puja/yagya"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {loading
              ? renderSkeletonCards()
              : visibleYagyas.map((item) => (
                  <RitualServiceCard
                    key={item.id || item.slug}
                    item={item}
                    type="yagya"
                  />
                ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default UmbrellaPopularServices;
