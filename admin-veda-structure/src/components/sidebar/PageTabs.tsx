import { Link, useLocation } from "react-router-dom";

import { PAGE_TABS, type PageTab } from "./navItems";
import "./sidebar.css";

const isHere = (tab: PageTab, pathname: string) => tab.to === pathname || Boolean(tab.aliases?.includes(pathname));

/** Tabs for pages with more than one list, such as Puja: "All pujas" and "Categories". Hidden on detail and form pages. */
export default function PageTabs() {
  const pathname = useLocation().pathname.replace(/\/+$/, "");
  const tabs = PAGE_TABS.find((set) => set.some((tab) => isHere(tab, pathname)));
  if (!tabs) return null;

  return (
    <nav className="page-tabs" aria-label="Page sections">
      {tabs.map((tab) => {
        const here = isHere(tab, pathname);
        return (
          <Link key={tab.to} to={tab.to} className={here ? "is-active" : ""} aria-current={here ? "page" : undefined}>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}