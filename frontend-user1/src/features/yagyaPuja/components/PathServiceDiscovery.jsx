import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, RefreshCw } from "lucide-react";
import PathServiceCard from "./PathServiceCard";
import pathCatalogueService from "../services/pathCatalogueService";

const preferences = [
  /rudr/i,
  /saptashati/i,
  /vishnu.sahasra/i,
  /bhagavad.gita/i,
  /hanuman.chalisa/i,
  /sund[ae]r.kand|sund[ae]rkand/i,
  /ramcharitmanas/i,
];

function selectTexts(services) {
  const picks = new Set();
  for (const pattern of preferences) {
    const service = services.find((item) =>
      pattern.test(item.name + " " + item.slug),
    );
    if (service) picks.add(service);
  }
  return [...new Set([...picks, ...services])].slice(0, 6);
}

const grid = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6";
const section =
  "border-b border-veda-border px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12";

function Header({ title, accent, children }) {
  return (
    <header className="mx-auto mb-10 max-w-[760px] text-center lg:mb-12">
      <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
        {title} <span className="text-veda-primary">{accent}</span>
      </h2>
      {children && (
        <p className="mx-auto mt-3.5 max-w-[660px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
          {children}
        </p>
      )}
      <div aria-hidden="true" className="mx-auto mt-5 h-px w-32 bg-veda-border">
        <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-veda-primary" />
      </div>
    </header>
  );
}

export default function PathServiceDiscovery() {
  const [services, setServices] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    pathCatalogueService
      .getPathServices({ sortBy: "featured", limit: 50 })
      .then((result) => {
        if (!result.success) throw Error();
        if (active)
          setServices(
            result.services.filter(
              (item) => item.active && item.name && item.slug,
            ),
          );
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const featured = services?.filter((item) => item.isFeatured).slice(0, 6);
  const texts = services && selectTexts(services);
  return (
    <>
      {!error && (!texts || texts.length > 0) && (
        <section
          id="path-sacred-texts"
          className={section + " bg-veda-background"}
        >
          <div className="mx-auto max-w-[1280px]">
            <Header title="Explore Path by" accent="Sacred Text" />
            <div className={grid}>
              {!texts
                ? Array.from({ length: 6 }, (_, i) => (
                    <div
                      key={i}
                      className="h-32 animate-pulse rounded-2xl bg-veda-surface-tint"
                    />
                  ))
                : texts.map((item) => (
                    <Link
                      key={item.slug}
                      to={"/yagya-puja/path/" + item.slug}
                      className="group flex min-w-0 items-center gap-3 rounded-2xl border border-veda-border bg-white p-4 shadow-sm transition hover:border-veda-primary hover:shadow-md focus-visible:ring-2 focus-visible:ring-veda-focus motion-safe:hover:-translate-y-1 xl:gap-5 xl:p-5"
                    >
                      <div className="h-24 w-20 shrink-0 overflow-hidden rounded-t-full rounded-b-lg border border-veda-border bg-veda-surface-tint p-1">
                        <img
                          src={item.image}
                          loading="lazy"
                          alt=""
                          className="h-full w-full rounded-t-full rounded-b-md object-cover transition-transform motion-safe:group-hover:scale-105"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col self-stretch justify-center">
                        <h3 className="break-words font-serif text-[19px] font-bold leading-tight text-veda-text group-hover:text-veda-warning xl:text-[21px]">
                          {item.name}
                        </h3>
                        {item.scripture &&
                          item.scripture !== "Vedic Scripture" && (
                            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-veda-muted">
                              {item.scripture}
                            </p>
                          )}
                        <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 text-[13px] font-semibold text-veda-warning">
                          <BookOpen size={15} aria-hidden="true" />
                          Explore Path
                          <ArrowRight
                            size={14}
                            aria-hidden="true"
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </span>
                      </div>
                    </Link>
                  ))}
            </div>
          </div>
        </section>
      )}
      <section
        id="path-catalogue-heading"
        className={section + " scroll-mt-44 bg-veda-surface-tint"}
      >
        <div className="mx-auto max-w-[1280px]">
          <Header title="Featured Path" accent="Ceremonies">
            Explore consecrated Vedic scripture, Stotra, and Parayan recitations
            performed in Kashi, with details on duration, scholars, and Sankalpa
            participation.
          </Header>
          {error ? (
            <div role="alert" className="text-center">
              <p>Unable to load Path ceremonies.</p>
              <button
                type="button"
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-veda-border bg-white px-5 py-3"
                onClick={() => {
                  setError(false);
                  retry((n) => n + 1);
                }}
              >
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          ) : !featured ? (
            <div role="status" className={grid}>
              <span className="sr-only">Loading ceremonies</span>
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className="h-[450px] animate-pulse rounded-3xl border border-veda-border bg-white"
                >
                  <div className="h-[230px] rounded-t-3xl bg-veda-border/40" />
                </div>
              ))}
            </div>
          ) : featured.length ? (
            <div className={grid}>
              {featured.map((item) => (
                <PathServiceCard key={item.slug} service={item} showcase />
              ))}
            </div>
          ) : (
            <p className="text-center">
              No featured Path ceremonies are currently listed.
            </p>
          )}
          {services && (
            <div className="mt-10 text-center lg:mt-12">
              <Link
                to="/yagya-puja/path/all-services"
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-sm font-bold text-veda-text shadow-[0_4px_16px_rgba(252,163,18,.26)] transition hover:bg-veda-primary-hover motion-safe:hover:-translate-y-0.5"
              >
                View All Path Services{" "}
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
