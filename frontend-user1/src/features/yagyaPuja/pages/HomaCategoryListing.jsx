import { useState, useEffect } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import homaCatalogueService from "../../../services/homaCatalogueService";
import HomaCategoryView from "../components/HomaCategoryView";

export default function HomaCategoryListing() {
  const { categorySlug } = useParams();
  const [params] = useSearchParams();
  const [attempt, retry] = useState(0);
  const query = params.toString();
  return (
    <CategoryResults
      key={JSON.stringify([categorySlug, query, attempt])}
      slug={categorySlug}
      query={query}
      onRetry={() => retry((n) => n + 1)}
    />
  );
}

async function loadServices(slug, query, isCurrent) {
  const params = new URLSearchParams(query);
  const filters = {
    category: slug,
    sortBy: params.get("sortBy") || "featured",
    limit: 50,
  };
  for (const key of ["search", "purpose", "havanCount", "days", "mode"]) {
    const value = params.get(key)?.trim();
    if (
      value &&
      ![
        "All",
        "All Purposes",
        "All Havan Counts",
        "All Durations",
        "All Locations",
      ].includes(value)
    )
      filters[key === "mode" ? "location" : key] = value;
  }
  const result = [];
  let page = 1;
  while (isCurrent()) {
    const batch = await homaCatalogueService.getHomaServices({
      ...filters,
      page,
    });
    result.push(...batch.services);
    if (page >= batch.totalPages || !batch.services.length) break;
    page++;
  }
  return result;
}

function CategoryResults({ slug, query, onRetry }) {
  const [state, setState] = useState({ status: "loading" });
  useEffect(() => {
    let current = true;
    async function load() {
      try {
        const category = await homaCatalogueService.getHomaCategoryBySlug(slug);
        if (!current) return;
        if (!category || category.isActive === false) {
          setState({ status: "missing" });
          return;
        }
        document.title =
          category.name + " | Vedic Homa & Havan | Veda Structure";
        const meta = document.querySelector('meta[name="description"]');
        if (meta && category.description)
          meta.setAttribute("content", category.description);
        const services = await loadServices(slug, query, () => current);
        if (current) setState({ status: "ready", category, services });
      } catch (error) {
        if (current)
          setState({
            status: error.response?.status === 404 ? "missing" : "error",
          });
      }
    }
    load();
    return () => {
      current = false;
    };
  }, [slug, query]);
  if (state.status === "ready")
    return (
      <HomaCategoryView category={state.category} services={state.services} />
    );
  if (state.status === "loading")
    return (
      <div role="status" className="mx-auto max-w-7xl px-5 py-12">
        <span className="sr-only">Loading Homa ceremonies</span>
        <div className="h-72 rounded-2xl bg-veda-surface-tint motion-safe:animate-pulse" />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-60 rounded-2xl bg-veda-surface-tint motion-safe:animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  return (
    <main className="px-5 py-24 text-center">
      <h1 role="alert" className="font-serif text-3xl font-bold">
        {state.status === "missing"
          ? "Homa category not found"
          : "Unable to load Homa ceremonies"}
      </h1>
      {state.status === "error" && (
        <button
          onClick={onRetry}
          className="mt-6 rounded-full bg-veda-primary px-6 py-3 font-bold"
        >
          Try again
        </button>
      )}
      <Link
        className="mt-5 block text-veda-warning underline"
        to="/yagya-puja/homa/all"
      >
        Explore all Homa categories
      </Link>
    </main>
  );
}
