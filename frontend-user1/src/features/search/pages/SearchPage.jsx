import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";

import AppLink, { isExternalUrl } from "../../../components/common/AppLink";
import SectionEyebrow from "../../../components/common/SectionEyebrow";
import { buildSearchIndex, searchIndex } from "../searchEngine";
import { formatPrice } from "../../store/storeCatalog";
import { useStoreCatalog } from "../../store/useStoreCatalog";
import { QUICK_SEARCHES, SEARCH_INDEX } from "../searchIndex";

/** /search?q=… : results from the site's pages, services, astrologers and Veda Store products. */
const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const urlQuery = params.get("q") ?? "";
  const [text, setText] = useState(urlQuery);

  // Keep the box in sync when the query changes from outside (header search, back button).
  useEffect(() => {
    setText(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const previous = document.title;
    document.title = urlQuery ? `“${urlQuery}” – Search | Veda Structure` : "Search | Veda Structure";
    return () => {
      document.title = previous;
    };
  }, [urlQuery]);

  // Store products are added to the results once they arrive; the rest of the search never waits for them.
  const { status: storeStatus, catalog } = useStoreCatalog();
  const productIndex = useMemo(
    () =>
      buildSearchIndex(
        (catalog?.products ?? []).map((p) => ({
          title: p.title,
          group: "Store Product",
          description: `${formatPrice(p.price)}${p.available ? "" : " · Sold out"}${p.description ? ` · ${p.description}` : ""}`,
          keywords: [p.category, "buy", "shop"],
          path: p.url,
        })),
      ),
    [catalog],
  );

  const results = useMemo(
    () => searchIndex([...productIndex, ...SEARCH_INDEX], urlQuery),
    [productIndex, urlQuery],
  );

  const submit = (event) => {
    event.preventDefault();
    const q = text.trim();
    setParams(q ? { q } : {});
  };

  const runQuick = (q) => setParams({ q });

  return (
    <main className="min-h-[70vh] bg-gradient-to-b from-[#fffcf7] via-[#fbf5e8] to-[#fffdfa] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-[820px]">
        <header className="text-center">
          <SectionEyebrow sanskrit="खोजें">Search Veda Structure</SectionEyebrow>
          <h1 className="font-serif text-[26px] font-bold leading-tight text-[#241c15] sm:text-[34px]">
            What are you looking for?
          </h1>
        </header>

        <form onSubmit={submit} role="search" className="relative mt-6">
          <label htmlFor="site-search" className="sr-only">
            Search pujas, astrologers, courses and more
          </label>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8a7c6b]" aria-hidden="true" />
          <input
            id="site-search"
            type="search"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search for Pujas, Astrologers, Sacred Rituals…"
            className="h-12 w-full rounded-full border border-[#ebdcc2] bg-white pl-11 pr-28 text-[15px] text-[#2c2217] placeholder-[#8a7c6b] shadow-sm transition focus:border-[#b36a18] focus:outline-none focus:ring-2 focus:ring-[#b36a18]/20"
          />
          {text && (
            <button
              type="button"
              onClick={() => {
                setText("");
                setParams({});
              }}
              aria-label="Clear search"
              className="absolute right-[88px] top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[#8a7c6b] hover:bg-[#f3e9d4]"
            >
              <X size={15} />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#d99426] to-[#c98218] px-5 text-[11.5px] font-bold uppercase tracking-wider text-[#1a1106] transition hover:brightness-105 active:scale-95"
          >
            Search
          </button>
        </form>

        {!urlQuery && (
          <section className="mt-8 text-center" aria-label="Popular searches">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8a7c6b]">Popular searches</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {QUICK_SEARCHES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => runQuick(q)}
                  className="rounded-full border border-[#e8ce9b] bg-white px-4 py-2 text-[13px] font-semibold text-[#3e3428] transition hover:border-[#d99426] hover:text-[#b36a18]"
                >
                  {q}
                </button>
              ))}
            </div>
          </section>
        )}

        {urlQuery && (
          <section className="mt-8" aria-live="polite">
            <p className="text-[13.5px] text-[#75695c]">
              {results.length === 0 && storeStatus === "loading"
                ? "Searching…"
                : results.length > 0
                ? `${results.length} result${results.length === 1 ? "" : "s"} for “${urlQuery}”`
                : `No results for “${urlQuery}”`}
            </p>

            {results.length === 0 && storeStatus === "loading" ? null : results.length > 0 ? (
              <ul className="mt-4 grid gap-3">
                {results.map((item) => {
                  const external = isExternalUrl(item.path);
                  const Arrow = external ? ArrowUpRight : ArrowRight;
                  return (
                    <li key={`${item.group}-${item.path}-${item.title}`}>
                      <AppLink
                        to={item.path}
                        className="group flex items-center gap-4 rounded-2xl border border-[#edd7ab] bg-white p-4 shadow-[0_4px_16px_rgba(90,65,25,0.04)] transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-[0_12px_30px_rgba(217,148,38,0.16)] sm:p-5"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#b36a18]">
                            {item.group}
                            {external && <span className="ml-2 font-semibold normal-case tracking-normal text-[#8a7c6b]">opens in a new tab</span>}
                          </span>
                          <span className="mt-1 block font-serif text-[17px] font-bold leading-snug text-[#241c15] group-hover:text-[#b36a18]">
                            {item.title}
                          </span>
                          {item.description && (
                            <span className="mt-1 line-clamp-2 block text-[13.5px] leading-relaxed text-[#75695c]">
                              {item.description}
                            </span>
                          )}
                        </span>
                        <Arrow size={18} className="shrink-0 text-[#b36a18] transition group-hover:translate-x-0.5" aria-hidden="true" />
                      </AppLink>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-[#e8ce9b] bg-white/70 p-8 text-center">
                <p className="font-serif text-[18px] font-bold text-[#241c15]">We couldn't find that</p>
                <p className="mx-auto mt-1.5 max-w-md text-[13.5px] leading-relaxed text-[#75695c]">
                  Check the spelling, try a shorter word, or start from one of these.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {QUICK_SEARCHES.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => runQuick(q)}
                      className="rounded-full border border-[#e8ce9b] bg-white px-4 py-2 text-[13px] font-semibold text-[#3e3428] transition hover:border-[#d99426] hover:text-[#b36a18]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
};

export default SearchPage;