import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import pujaCatalogueService from "../../../services/pujaCatalogueService";
import PujaCategoryCard from "./PujaCategoryCard";

/**
 * Puja Category Discovery Section
 * Showcases active Puja categories (maximum 6 by default).
 * If categories exceed limit, renders "View All Puja" CTA linking to /yagya-puja/puja/all.
 */
const PujaCategoryDiscovery = ({ limit = 6, showViewAll = true }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    pujaCatalogueService
      .getPujaCategories()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          const sorted = [...data].sort(
            (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
          );
          setCategories(sorted);
        }
        if (isMounted) setLoading(false);
      })
      .catch((err) => {
        console.error("Could not load Puja categories:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const displayedCategories = limit ? categories.slice(0, limit) : categories;
  const hasMore = categories.length > (limit || 6);

  if (!loading && categories.length === 0) {
    return null;
  }

  return (
    <section
      id="puja-categories-showcase"
      className="relative border-b border-veda-border bg-veda-background px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20 xl:px-12"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        {/* ── Section Header ── */}
        <div className="mb-10 text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
            Explore by{" "}
            <span className="text-veda-primary">
              Puja Category
            </span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[640px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Discover consecrated Vedic ceremonies arranged by deity tradition,
            holy vows, and Shastric purpose.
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

        {/* ── Categories Grid (3 Columns on Desktop, 2 on Tablet, 1 on Mobile) ── */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                <PujaCategoryCard key={cat.id || cat.slug} category={cat} />
              ))}
            </div>

            {/* ── View All Puja CTA (Shown when categories exceed limit) ── */}
            {showViewAll && hasMore && (
              <div className="mt-10 text-center lg:mt-12">
                <Link
                  to="/yagya-puja/puja/all"
                  className="group inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-surface px-8 py-3.5 text-[13.5px] font-bold text-veda-text shadow-2xs transition-all duration-200 hover:bg-veda-primary hover:shadow-[0_4px_14px_rgba(252,163,18,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <span>View All Puja</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default PujaCategoryDiscovery;
