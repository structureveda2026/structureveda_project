import { useState } from "react";
import { Link } from "react-router-dom";
import { Calculator, ArrowRight } from "lucide-react";

export default function JapaAnushthanPlanner({
  services,
  failed,
  retry,
  initialSearch,
}) {
  const [query, setQuery] = useState(initialSearch);
  const [choice, setChoice] = useState({});
  const matches =
    services?.filter((item) =>
      [item.name, item.slug, item.deity, item.mantra]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    ) || [];
  const service =
    matches.find((item) => item.slug === choice.slug) || matches[0];
  const variants =
    service?.variants?.filter(
      (item) =>
        item.count > 0 &&
        (!service.availableCounts?.length ||
          service.availableCounts.includes(item.count)),
    ) || [];
  const variant =
    variants.find((item) => item.count === choice.count) || variants[0];

  return (
    <section
      id="anushthan-planner"
      className="mt-6 scroll-mt-44 rounded-2xl border border-veda-border bg-white p-5 sm:p-7"
    >
      <h3 className="flex items-center gap-2 font-serif text-2xl font-bold">
        <Calculator size={22} className="text-veda-warning" /> Plan Your Japa
      </h3>
      {failed ? (
        <p role="alert" className="mt-3">
          Could not load ceremonies.{" "}
          <button onClick={retry} className="underline">
            Try again
          </button>
        </p>
      ) : !services ? (
        <p role="status">Loading ceremonies…</p>
      ) : (
        <>
          <div className="mt-4 grid gap-4 text-sm font-semibold md:grid-cols-[1fr_1.4fr_1fr]">
            <label>
              Search mantras
              <input
                type="search"
                value={query}
                placeholder="Search by mantra or deity"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setChoice({});
                }}
                className="mt-2 block h-11 w-full rounded-lg border border-veda-border px-3 font-normal"
              />
            </label>
            <label className="min-w-0">
              Ceremony
              <select
                disabled={!service}
                value={service?.slug || ""}
                onChange={(event) => setChoice({ slug: event.target.value })}
                className="mt-2 block h-11 w-full rounded-lg border border-veda-border px-3 font-normal"
              >
                {matches.map(({ slug, name }) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Recitation count
              <select
                disabled={!variant}
                value={variant?.count || ""}
                onChange={(event) =>
                  setChoice({
                    slug: service.slug,
                    count: Number(event.target.value),
                  })
                }
                className="mt-2 block h-11 w-full rounded-lg border border-veda-border px-3 font-normal"
              >
                {variants.map(({ count }) => (
                  <option key={count} value={count}>
                    {count.toLocaleString("en-IN")}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div
            aria-live="polite"
            className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-veda-border pt-5 text-sm"
          >
            {variant ? (
              <>
                <dl className="flex flex-wrap gap-x-8 gap-y-3">
                  {[
                    ["Duration", variant.estimatedDuration],
                    ["Recommended Pandits", variant.recommendedPandits],
                    [
                      "Starting from",
                      "₹" + variant.startingPrice.toLocaleString("en-IN"),
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs text-veda-muted">{label}</dt>
                      <dd className="mt-1 font-bold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  to={`/yagya-puja/japa/${service.slug}/book?count=${variant.count}`}
                  className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-6 py-3 font-bold hover:bg-veda-primary-hover"
                >
                  Book This Japa <ArrowRight size={16} />
                </Link>
              </>
            ) : (
              <p>
                {service
                  ? "No counts available for this ceremony."
                  : "No matching ceremonies available."}
              </p>
            )}
            <Link
              to="/book-consultation"
              className="font-semibold text-veda-warning underline underline-offset-4"
            >
              Talk to a Vedic Expert
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
