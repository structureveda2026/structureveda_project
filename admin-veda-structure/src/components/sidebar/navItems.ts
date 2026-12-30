import type { NavIconName } from "./NavIcon";

export interface NavItem {
  label: string;
  icon: NavIconName;
  to: string;
  /** Every address that belongs to this page, so it stays highlighted on its sub-pages. */
  match: string[];
}

export interface NavGroup {
  title: string | null;
  items: NavItem[];
}

export interface PageTab {
  label: string;
  to: string;
  /** Older addresses that open the same page. */
  aliases?: string[];
}

/** True when `pathname` is `base` or something below it ("/admin/path" never matches "/admin/path-services"). */
export const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

const ritual = (label: string, icon: NavIconName, id: string): NavItem => ({
  label,
  icon,
  to: `/admin/${id}-services`,
  match: [`/admin/${id}-services`, `/admin/${id}/categories`, `/admin/${id}-categories`],
});

/** The sidebar, top to bottom. The Library group is added in Sidebar.tsx because admins can add to it. */
export const NAV_GROUPS: NavGroup[] = [
  {
    title: null,
    items: [{ label: "Dashboard", icon: "dashboard", to: "/admin/dashboard", match: ["/admin/dashboard"] }],
  },
  {
    title: "Orders",
    items: [
      {
        label: "Bookings",
        icon: "bookings",
        to: "/admin/bookings",
        match: ["/admin/bookings", "/admin/booking-overview"],
      },
      { label: "Astro Report", icon: "astroReport", to: "/admin/astro-report", match: ["/admin/astro-report"] },
      { label: "Payments", icon: "payments", to: "/admin/payments", match: ["/admin/payments"] },
    ],
  },
  {
    title: "Services",
    items: [
      { label: "Astrologers", icon: "astrologers", to: "/admin/astrologers", match: ["/admin/astrologers"] },
      { label: "Upcoming Pujas", icon: "upcomingPuja", to: "/admin/upcoming-pujas", match: ["/admin/upcoming-pujas"] },
      ritual("Puja", "puja", "puja"),
      ritual("Yagya", "yagya", "yagya"),
      ritual("Japa", "japa", "japa"),
      ritual("Path", "path", "path"),
      ritual("Homa", "homa", "homa"),
    ],
  },
  {
    title: "Tirth",
    items: [
      { label: "Prasad", icon: "prasad", to: "/admin/tirth/prasad", match: ["/admin/tirth/prasad"] },
      { label: "Tirthas", icon: "tirtha", to: "/admin/tirth/tirthas", match: ["/admin/tirth/tirthas"] },
      {
        label: "Tirth Pujas",
        icon: "tirthPuja",
        to: "/admin/tirth/pujas",
        match: ["/admin/tirth/pujas", "/admin/tirth/puja-enquiries", "/admin/tirth/puja-bookings"],
      },
    ],
  },
];

/** Shown below the Library group. */
export const WEBSITE_GROUP: NavGroup = {
  title: "Website",
  items: [{ label: "Hero Banners", icon: "banners", to: "/admin/hero-banners", match: ["/admin/hero-banners"] }],
};

const ritualTabs = (all: string, id: string): PageTab[] => [
  { label: all, to: `/admin/${id}-services` },
  { label: "Categories", to: `/admin/${id}/categories`, aliases: [`/admin/${id}-categories`] },
];

/** Pages that used to sit inside a sidebar dropdown: now tabs at the top of the page. */
export const PAGE_TABS: PageTab[][] = [
  [
    { label: "All bookings", to: "/admin/bookings", aliases: ["/admin/bookings/all"] },
    { label: "Overview", to: "/admin/booking-overview" },
    { label: "Ritual", to: "/admin/bookings/rituals" },
    { label: "Community puja", to: "/admin/bookings/community-puja" },
    { label: "Consultations", to: "/admin/bookings/consultations" },
  ],
  ritualTabs("All pujas", "puja"),
  ritualTabs("All yagyas", "yagya"),
  ritualTabs("All japas", "japa"),
  ritualTabs("All paths", "path"),
  ritualTabs("All homas", "homa"),
  [
    { label: "All pujas", to: "/admin/tirth/pujas" },
    { label: "Enquiries", to: "/admin/tirth/puja-enquiries" },
    { label: "Bookings", to: "/admin/tirth/puja-bookings" },
  ],
  [
    { label: "All Vedas", to: "/admin/library/vedas", aliases: ["/admin/vedas"] },
    { label: "Vedic mantras", to: "/admin/library/mantras", aliases: ["/admin/mantras"] },
  ],
];