import { useEffect, useState } from "react";

/**
 * Tells which of the given element ids is currently being read.
 * Falls back to the first id until something scrolls into the reading band.
 */
const useScrollSpy = (ids, rootMargin = "-35% 0px -55% 0px") => {
  const key = ids.join("|");
  const [active, setActive] = useState(null);

  useEffect(() => {
    const list = key ? key.split("|") : [];
    if (list.length === 0 || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin },
    );
    list.map((id) => document.getElementById(id)).filter(Boolean).forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [key, rootMargin]);

  return active ?? ids[0] ?? null;
};

export default useScrollSpy;