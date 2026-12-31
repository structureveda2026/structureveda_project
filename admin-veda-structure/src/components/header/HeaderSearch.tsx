import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

import NavIcon, { type NavIconName } from "../sidebar/NavIcon";
import { NAV_GROUPS, PAGE_TABS, WEBSITE_GROUP } from "../sidebar/navItems";

interface Result {
  label: string;
  hint?: string;
  icon: NavIconName;
  to: string;
}

const MENU_PAGES: Result[] = [...NAV_GROUPS, WEBSITE_GROUP].flatMap((group) =>
  group.items.map(({ label, icon, to }) => ({ label, icon, to })),
);

const LIBRARY_PAGES: Result[] = [
  { label: "Vedas", icon: "vedas", to: "/admin/library/vedas" },
  { label: "Mantra", icon: "mantra", to: "/admin/library/mantra-branches" },
  { label: "Sukti", icon: "sukti", to: "/admin/library/sukti-branches" },
  { label: "Stotra", icon: "stotra", to: "/admin/library/stotra-branches" },
  { label: "Blog", icon: "blog", to: "/admin/library/blogs" },
];

/** Pages that are tabs, such as "Categories" of Puja, named together with the page they belong to. */
const TAB_PAGES: Result[] = PAGE_TABS.flatMap((tabs) => {
  const parent = [...MENU_PAGES, ...LIBRARY_PAGES].find((page) => page.to === tabs[0].to);
  return parent ? tabs.slice(1).map((tab) => ({ label: tab.label, hint: parent.label, icon: parent.icon, to: tab.to })) : [];
});

const ACTIONS: Result[] = [
  { label: "Add puja", icon: "puja", to: "/admin/puja-services/new" },
  { label: "Add yagya", icon: "yagya", to: "/admin/yagya-services/new" },
  { label: "Add homa", icon: "homa", to: "/admin/homa-services/new" },
  { label: "Add japa", icon: "japa", to: "/admin/japa-services/new" },
  { label: "Add path", icon: "path", to: "/admin/path-services/new" },
  { label: "Add upcoming puja", icon: "upcomingPuja", to: "/admin/upcoming-pujas/new" },
  { label: "Add astrologer", icon: "astrologers", to: "/admin/astrologers/new" },
  { label: "Add blog post", icon: "blog", to: "/admin/library/blogs/new" },
  { label: "Report price and discount", hint: "Astro Report", icon: "astroReport", to: "/admin/astro-report/settings" },
];

const ALL = [...MENU_PAGES, ...LIBRARY_PAGES, ...TAB_PAGES, ...ACTIONS];

const findPages = (query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return ALL.map((page) => {
    const text = `${page.label} ${page.hint ?? ""}`.toLowerCase();
    return { page, starts: text.startsWith(words[0]), matches: words.every((word) => text.includes(word)) };
  })
    .filter((entry) => entry.matches)
    .sort((a, b) => Number(b.starts) - Number(a.starts))
    .slice(0, 6)
    .map((entry) => entry.page);
};

/** Finds admin pages by name, and hands anything else to the bookings search. Ctrl+K opens it. */
export default function HeaderSearch() {
  const navigate = useNavigate();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(0);

  const text = query.trim();
  const results = useMemo<Result[]>(() => {
    if (!text) return MENU_PAGES.slice(0, 6);
    return [
      ...findPages(text),
      { label: `Search bookings for “${text}”`, icon: "bookings", to: `/admin/bookings?search=${encodeURIComponent(text)}` },
    ];
  }, [text]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    const onPress = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, []);

  const go = (result: Result) => {
    navigate(result.to);
    setQuery("");
    setOpen(false);
    input.current?.blur();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setPicked((now) => (now + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
    } else if (event.key === "Enter" && open && results[picked]) {
      event.preventDefault();
      go(results[picked]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="hd-search" ref={box}>
      <Search size={18} aria-hidden="true" />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label="Search pages and bookings"
        aria-expanded={open}
        aria-controls="hd-results"
        aria-autocomplete="list"
        aria-activedescendant={open ? `hd-result-${picked}` : undefined}
        placeholder="Search pages and bookings"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onFocus={() => setOpen(true)}
        onBlur={(event) => !box.current?.contains(event.relatedTarget) && setOpen(false)}
        onChange={(event) => {
          setQuery(event.target.value);
          setPicked(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />
      <kbd aria-hidden="true">Ctrl K</kbd>
      {open && (
        <ul id="hd-results" role="listbox" aria-label="Results" className="hd-results">
          {results.map((result, index) => (
            <li
              key={`${result.to}-${result.label}`}
              id={`hd-result-${index}`}
              role="option"
              aria-selected={index === picked}
              onPointerMove={() => setPicked(index)}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => go(result)}
            >
              <NavIcon name={result.icon} size={23} />
              <span>{result.label}</span>
              {result.hint && <small>{result.hint}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}