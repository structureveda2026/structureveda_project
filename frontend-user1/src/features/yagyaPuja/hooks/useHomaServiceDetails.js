import { useState, useEffect } from "react";
import { HOMA_CATALOGUE_LIST } from "../data/homaCatalogueData";
import homaCatalogueService, {
  mapApiHomaServiceDetailToUi,
} from "../../../services/homaCatalogueService";

async function resolveService(slug) {
  let failed = false;
  try {
    const data = await homaCatalogueService.getHomaServiceBySlug(slug);
    if (data) return data;
  } catch {
    failed = true;
  }
  const fallback = HOMA_CATALOGUE_LIST.find((item) => item.slug === slug);
  if (fallback) return mapApiHomaServiceDetailToUi(fallback);
  throw new Error(
    failed
      ? "Unable to load ceremony details. Please check your connection and try again."
      : "The requested Vedic Homa ritual could not be found.",
  );
}

async function resolveRelated(service) {
  const category = service.category?.slug || service.categoryId;
  const matches = (item) =>
    Boolean(
      category &&
      (item.category?.slug === category || item.categoryId === category),
    );
  try {
    const { services } = await homaCatalogueService.getHomaServices({
      limit: 12,
    });
    const related = services
      .filter(
        (h) =>
          h.slug !== service.slug &&
          (service.id == null || h.id !== service.id),
      )
      .sort((a, b) => Number(matches(b)) - Number(matches(a)))
      .slice(0, 3);
    if (related.length) return related;
  } catch {
    // The main ceremony remains usable when the recommendations request fails.
  }
  return HOMA_CATALOGUE_LIST.filter((h) => h.slug !== service.slug)
    .slice(0, 3)
    .map(mapApiHomaServiceDetailToUi);
}

export default function useHomaServiceDetails(slug) {
  const [service, setService] = useState(null);
  const [error, setError] = useState(null);
  const [relatedHomas, setRelatedHomas] = useState([]);
  useEffect(() => {
    let current = true;
    async function load() {
      try {
        const data = await resolveService(slug);
        if (!current) return;
        setService(data);
        document.title = data.name + " | Vedic Homa & Havan | Veda Structure";
        const related = await resolveRelated(data);
        if (current) setRelatedHomas(related);
      } catch (err) {
        if (current) setError(err.message);
      }
    }
    load();
    return () => {
      current = false;
    };
  }, [slug]);
  return { service, error, loading: !service && !error, relatedHomas };
}
