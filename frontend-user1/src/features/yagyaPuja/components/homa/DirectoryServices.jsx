import { useSearchParams } from "react-router-dom";
import { input } from "./catalogueConfig";
import { intentions, hasPurpose } from "../../data/homaIntentions";
import Band from "./Band";
import Services from "./Services";
export default function DirectoryServices({ services, available, status }) {
  const [params, setParams] = useSearchParams();
  const purpose = params.get("purpose"),
    mode = params.get("mode"),
    search = params.get("search") || "";
  const results = services.filter(
    (s) =>
      (!purpose || hasPurpose(s, purpose)) &&
      (!mode ||
        (mode === "remote" ? s.isRemoteAvailable : s.isKashiAvailable)) &&
      [s.name, s.homaType, s.shortDescription]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return (
    <Band id="homa-services" title="All Homa" accent="Ceremonies">
      <div className="mb-8 grid gap-3 rounded-2xl border border-veda-border bg-veda-surface-tint p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
        <input
          className={input}
          type="search"
          aria-label="Search Homas"
          placeholder="Search ceremonies"
          value={search}
          onChange={(e) => update("search", e.target.value)}
        />
        <select
          className={input}
          aria-label="Purpose"
          value={purpose || ""}
          onChange={(e) => update("purpose", e.target.value)}
        >
          <option value="">All purposes</option>
          {intentions
            .filter(
              ({ slug }) =>
                !available.some((p) => p.slug === slug) &&
                services.some((s) => hasPurpose(s, slug)),
            )
            .map(({ slug, title }) => (
              <option key={slug} value={slug}>
                {title}
              </option>
            ))}
          {available.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          className={input}
          aria-label="Participation"
          value={mode || ""}
          onChange={(e) => update("mode", e.target.value)}
        >
          <option value="">All locations</option>
          <option value="kashi">Kashi</option>
          <option value="remote">Remote</option>
        </select>
        <button
          className="px-3 text-sm font-bold text-veda-warning"
          onClick={() => setParams({}, { preventScrollReset: true })}
        >
          Reset
        </button>
      </div>
      {status ||
        (results.length ? (
          <Services items={results} />
        ) : (
          <p role="status" className="text-center">
            No ceremonies match these filters.
          </p>
        ))}
    </Band>
  );
}
