import { useState, useEffect } from "react";
import api from "../../../services/homaCatalogueService";
import { hasPurpose } from "../data/homaIntentions";
export default function useHomaCatalogue(title) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let live = true;
    document.title = title + " | Veda Structure";
    window.scrollTo(0, 0);
    async function load() {
      const [first, categories, purposes] = await Promise.all([
        api.getHomaServices({ limit: 50 }),
        api.getHomaCategories(),
        api.getHomaPurposes(),
      ]);
      const services = [...first.services];
      for (let page = 2; live && page <= first.totalPages; page++) {
        const next = await api.getHomaServices({ limit: 50, page });
        services.push(...next.services);
      }
      if (live)
        setData({
          services: services.filter((s) => s.isActive && s.slug),
          categories,
          purposes,
        });
    }
    load().catch(() => {
      if (live) setError(true);
    });
    return () => {
      live = false;
    };
  }, [title, retry]);
  const { services = [], categories = [], purposes = [] } = data || {};
  const matching = categories.filter(
    (c) =>
      c.isActive !== false &&
      services.some(
        (s) => s.category?.slug === c.slug || (c.id && s.categoryId === c.id),
      ),
  );
  const available = purposes.filter((p) =>
    services.some((s) => hasPurpose(s, p.slug)),
  );
  return {
    services,
    matching,
    available,
    loading: !data,
    error,
    onRetry() {
      setError(false);
      setRetry((n) => n + 1);
    },
  };
}
