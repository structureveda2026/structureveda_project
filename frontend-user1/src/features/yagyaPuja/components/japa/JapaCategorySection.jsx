import { Link } from "react-router-dom";
import { ArrowRight, Flower2, Info, Sparkle } from "lucide-react";
import content from "../../data/japaLanding.json";
import PurposeArt, { PurposeCorners } from "./JapaPurposeArt";
import {
  CATEGORY_IMAGE_MAP,
  getJapaFallbackImage,
  isUnresolvableAsset,
} from "../../../../services/japaCatalogueService";
import JapaFeaturedSection from "./JapaFeaturedSection";

function JapaPurposeSection() {
  return (
    <section
      id="japa-purpose"
      className="relative isolate overflow-hidden border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      <PurposeCorners />
      <div className="relative mx-auto max-w-[1280px]">
        <div className="text-center">
          <div className="inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.2em] text-veda-primary">
            <Sparkle size={13} aria-hidden="true" />
            Spiritual Intentions
            <Sparkle size={13} aria-hidden="true" />
          </div>
          <h2 className="mt-2 text-balance font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-4xl lg:text-[40px]">
            Explore Japa by <span className="text-veda-primary">Purpose</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-[15px] leading-relaxed text-veda-muted">
            Devotees may choose a Japa ceremony based on their personal Sankalp
            and spiritual practice.
          </p>
          <div
            aria-hidden="true"
            className="mt-4 flex items-center justify-center gap-3 text-veda-primary"
          >
            <span className="h-px w-20 bg-gradient-to-r from-transparent to-veda-primary/40" />
            <Flower2 size={22} strokeWidth={1.5} />
            <span className="h-px w-20 bg-gradient-to-l from-transparent to-veda-primary/40" />
          </div>
        </div>
        <ul className="mt-12 grid auto-rows-fr gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {content.purposes.map(({ title, description }, i) => (
            <li
              key={title}
              className="group relative flex flex-col items-center rounded-2xl border border-veda-border bg-veda-surface px-5 pb-4 pt-7 text-center shadow-[0_4px_18px_rgba(43,36,29,0.06)] transition duration-300 hover:border-veda-primary hover:shadow-[0_12px_28px_rgba(252,163,18,0.14)] focus-within:ring-2 focus-within:ring-veda-focus motion-safe:hover:-translate-y-1"
            >
              {[
                "left-2 top-2",
                "right-2 top-2 rotate-90",
                "bottom-2 right-2 rotate-180",
                "bottom-2 left-2 -rotate-90",
              ].map((position) => (
                <svg
                  key={position}
                  aria-hidden="true"
                  className={`pointer-events-none absolute size-8 text-veda-secondary/60 ${position}`}
                  viewBox="0 0 32 32"
                  fill="none"
                  stroke="currentColor"
                >
                  <path d="M1 30V8Q1 1 8 1H30M5 21Q5 5 21 5M6 6Q15 6 15 15Q6 15 6 6Z" />
                  <circle cx="2" cy="29" r="1" />
                  <circle cx="29" cy="2" r="1" />
                </svg>
              ))}
              <span
                aria-hidden="true"
                className="absolute -top-5 flex size-10 items-center justify-center rounded-full border border-veda-primary bg-veda-primary font-serif text-[19px] font-bold text-veda-text shadow-sm ring-4 ring-veda-background"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <PurposeArt index={i} />
              <h3 className="mt-2 flex min-h-[52px] items-center justify-center text-balance font-serif text-[21px] font-bold leading-[1.2] text-veda-text">
                {title}
              </h3>
              <p className="mb-5 mt-2 max-w-[34ch] flex-1 text-pretty text-[14px] leading-relaxed text-veda-muted">
                {description}
              </p>
              <Link
                to="/yagya-puja/japa/all"
                aria-label={`Explore Japa for ${title}`}
                className="flex min-h-11 w-full items-center justify-center gap-2 border-t border-veda-border pt-2 text-sm font-bold text-veda-primary-hover transition-colors after:absolute after:inset-0 after:rounded-2xl group-hover:text-veda-primary hover:text-veda-primary focus-visible:outline-none"
              >
                Explore Japa{" "}
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mx-auto mt-8 flex max-w-4xl items-start gap-3 rounded-2xl border border-veda-border bg-veda-surface-tint px-5 py-3.5 text-[13px] leading-relaxed text-veda-muted sm:items-center sm:rounded-full sm:px-7 sm:text-center">
          <Info
            size={17}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-veda-primary sm:mt-0"
          />
          <p>{content.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}

function JapaCategoryCard({ category }) {
  const fallbackImg =
    CATEGORY_IMAGE_MAP[category.slug] || getJapaFallbackImage(category.slug);
  const imageSrc = isUnresolvableAsset(category.image)
    ? fallbackImg
    : category.image;
  return (
    <Link
      to={`/yagya-puja/japa/category/${category.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:bg-veda-surface-tint/40 hover:shadow-[0_12px_24px_rgba(252,163,18,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
    >
      {/* 1. Category Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-veda-surface-tint">
        <img
          src={imageSrc}
          alt={category.name}
          onError={(e) => {
            if (e.currentTarget.getAttribute("src") !== fallbackImg)
              e.currentTarget.src = fallbackImg;
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />
      </div>

      {/* 2. Card Content: Category Name + Subtle Divider + Centered CTA */}
      <div className="flex flex-1 flex-col items-center justify-between p-5 text-center sm:p-6">
        <div>
          <h3 className="font-serif text-[18px] font-bold text-veda-text transition-colors group-hover:text-veda-primary-hover sm:text-[19px]">
            {category.name}
          </h3>
          {category.description && (
            <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-veda-muted">
              {category.description}
            </p>
          )}
        </div>

        {/* 3. Subtle Divider & Centered CTA */}
        <div className="mt-4 flex w-full justify-center border-t border-veda-border/60 pt-3.5">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-veda-primary-hover transition-colors group-hover:text-veda-primary">
            <span>Explore Japa</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

function JapaCategoryDiscovery({ categories }) {
  const loading = categories === null;
  const displayedCategories = (categories || [])
    .filter((item) => item?.slug)
    .slice(0, 6);
  if (!loading && !displayedCategories.length) return null;

  return (
    <section
      id="japa-categories-showcase"
      className="relative border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20 xl:px-12"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="mb-10 text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
            Explore Japa by <span className="text-veda-primary">Deity</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[640px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Choose a mantra or Japa ceremony according to your devotional
            tradition.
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

        {loading ? (
          <div
            role="status"
            aria-label="Loading Japa categories"
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="shadow-xs flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface animate-pulse"
              >
                <div className="w-full aspect-[16/10] bg-veda-border/60" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-3/4 rounded bg-veda-border/70" />
                  <div className="h-3.5 w-full rounded bg-veda-border/40" />
                  <div className="h-3.5 w-4/5 rounded bg-veda-border/40" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedCategories.map((cat) => (
                <JapaCategoryCard key={cat.id || cat.slug} category={cat} />
              ))}
            </div>

            <div className="mt-10 text-center lg:mt-12">
              <Link
                to="/yagya-puja/japa/categories"
                className="group inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-surface px-8 py-3.5 text-[13.5px] font-bold text-veda-text shadow-2xs transition-all duration-200 hover:bg-veda-primary hover:shadow-[0_4px_14px_rgba(252,163,18,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <span>View All Japa Categories</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function JapaCategorySection({ categories }) {
  return (
    <>
      <JapaCategoryDiscovery categories={categories} />

      <JapaPurposeSection />

      <JapaFeaturedSection />
      {/* <div className="bg-veda-surface-tint px-5 pb-10 sm:px-8 lg:px-10 xl:px-12">
        <div className="mx-auto flow-root max-w-[1280px]">{children}</div>
      </div> */}
    </>
  );
}
