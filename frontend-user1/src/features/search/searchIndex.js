import { mockAstrologers } from "../astrologers/data/astrologers";
import { HOMA_CATALOGUE_LIST } from "../yagyaPuja/data/homaCatalogueData";
import { JAPA_CATALOGUE_LIST } from "../yagyaPuja/data/japaCatalogueData";
import { PATH_CATALOGUE_LIST } from "../yagyaPuja/data/pathCatalogueData";
import { PUJA_CATALOGUE_LIST } from "../yagyaPuja/data/pujaCatalogueData";
import { YAGYA_CATALOGUE_LIST } from "../yagyaPuja/data/yagyaCatalogueData";
import { buildSearchIndex } from "./searchEngine";
import { COMMUNITY_ENABLED } from "../community/communityConfig";

/**
 * What the site search can find.
 *
 * Services and astrologers come straight from the same data the pages use, so
 * results never go out of date. Everything else is the short list of pages below:
 * add a line here and it becomes searchable. `path` can be an in-app route or a
 * full https:// address (opens in a new tab).
 */

export const SITE_LINKS = {
  store: "https://store.vedastructure.com/",
  courses: "https://learn-veda.vercel.app/",
  library: "https://library.vedastructure.com/",
  tirth: "https://veda-puja-booking-spuu.vercel.app/",
};

export const QUICK_SEARCHES = ["Rudrabhishek", "Kundali", "Navagraha", "Sundarkand", "Astro report", "Vedic courses"];

const PAGES = [
  {
    title: "Talk to an Astrologer",
    group: "Astrology",
    description: "Book a 1-on-1 consultation with a verified Vedic astrologer.",
    keywords: ["astrologer", "astrology", "jyotish", "consultation", "kundli", "kundali", "horoscope", "call"],
    path: "/astrologers",
  },
  {
    title: "Book a Consultation",
    group: "Astrology",
    description: "Pick a time and speak to an astrologer by audio or video call.",
    keywords: ["book", "appointment", "consult", "slot", "expert"],
    path: "/book-consultation",
  },
  {
    title: "Annual Astrology Report 2027",
    group: "Astrology",
    description: "A personalised PDF horoscope report: charts, dashas, gems, remedies and month-by-month predictions.",
    keywords: ["astro report", "annual report", "horoscope", "2027", "pdf", "kundli report", "predictions"],
    path: "/astro-report",
  },
  {
    title: "Sample Astrology Report",
    group: "Astrology",
    description: "See a complete example of the personalised report before you order.",
    keywords: ["sample", "example", "astro report", "preview"],
    path: "/astro-report/sample",
  },
  {
    title: "Track my Astrology Report",
    group: "Astrology",
    description: "Check the progress of your report with your booking reference.",
    keywords: ["track", "status", "order", "booking reference", "astro report"],
    path: "/astro-report/track",
  },
  {
    title: "Upcoming Pujas",
    group: "Puja & Yagya",
    description: "Sacred rituals performed on fixed dates in Kashi and other holy places.",
    keywords: ["upcoming", "puja", "ritual", "kashi", "varanasi", "event", "date"],
    path: "/puja/upcoming",
  },
  {
    title: "All Pujas",
    group: "Puja & Yagya",
    description: "Browse every puja you can book.",
    keywords: ["puja", "pooja", "catalogue", "all"],
    path: "/yagya-puja/puja",
  },
  {
    title: "Yagya & Puja",
    group: "Puja & Yagya",
    description: "Pujas, yagyas, homas, japa and path, all in one place.",
    keywords: ["yagya", "yagna", "havan", "homa", "japa", "path", "puja", "ritual"],
    path: "/yagya-puja",
  },
  {
    title: "Special Puja: Samskar",
    group: "Puja & Yagya",
    description: "Life-cycle ceremonies such as naming, thread and wedding rites.",
    keywords: ["samskar", "sanskar", "ceremony", "namkaran", "upanayana", "vivah", "special puja"],
    path: "/yagya-puja/special-puja/samskar",
  },
  {
    title: "Special Puja: Birthday Puja",
    group: "Puja & Yagya",
    description: "A birthday blessing performed with your name and gotra.",
    keywords: ["birthday", "janmadin", "special puja"],
    path: "/yagya-puja/special-puja/birthday-puja",
  },
  {
    title: "Special Puja: Pinda Daan",
    group: "Puja & Yagya",
    description: "Ancestral rites performed by Vedic pandits.",
    keywords: ["pinda", "pind daan", "shradh", "ancestors", "pitru", "special puja"],
    path: "/yagya-puja/special-puja/pinda-daan",
  },
  {
    title: "Special Puja: Tirth Shradh",
    group: "Puja & Yagya",
    description: "Shradh rites at holy tirthas.",
    keywords: ["tirth", "shradh", "pitru", "special puja"],
    path: "/yagya-puja/special-puja/tirth-shradh",
  },
  {
    title: "Veda Library",
    group: "Learn",
    description: "Read and explore Vedic texts and topics.",
    keywords: ["library", "books", "texts", "scriptures", "read", "veda", "vedas", "gita", "upanishad"],
    path: SITE_LINKS.library,
  },
  {
    title: "Vedic Courses",
    group: "Learn",
    description: "Learn the Bhagavad Gita, Vedic astrology, Sanskrit mantras and Vastu from Gurukul teachers.",
    keywords: ["course", "courses", "learn", "class", "gita", "astrology", "mantra", "vastu", "sanskrit", "gurukul"],
    path: SITE_LINKS.courses,
  },
  {
    title: "Veda Store",
    group: "Shop",
    description: "Energised rudraksha, yantras, japa malas, puja samagri and more.",
    keywords: ["store", "shop", "buy", "rudraksha", "yantra", "mala", "samagri", "products", "bracelet", "spiritual items"],
    path: SITE_LINKS.store,
  },
  {
    title: "Temple Prasadam",
    group: "Shop",
    description: "Blessed temple prasadam and charnamrit, available from the Veda Store.",
    keywords: ["prasadam", "prasad", "charnamrit", "temple", "mahaprasad", "holy dham"],
    path: SITE_LINKS.store,
  },
  {
    title: "Tirth",
    group: "Explore",
    description: "Pilgrimage and holy-place services.",
    keywords: ["tirth", "pilgrimage", "yatra", "dham", "temple"],
    path: SITE_LINKS.tirth,
  },
  ...(COMMUNITY_ENABLED
    ? [{
        title: "Community",
        group: "Explore",
        description: "Meet other seekers and create your community profile.",
        keywords: ["community", "profile", "people", "seekers", "satsang"],
        path: "/community",
    }]
    : []),
  {
    title: "My Wishlist",
    group: "Account",
    description: "Everything you have saved.",
    keywords: ["wishlist", "favourites", "favorites", "saved", "heart"],
    path: "/wishlist",
  },
  {
    title: "Contact Us",
    group: "Help",
    description: "Reach the Veda Structure team.",
    keywords: ["contact", "support", "help", "email", "phone", "whatsapp"],
    path: "/contact",
  },
  {
    title: "Frequently Asked Questions",
    group: "Help",
    description: "Quick answers about bookings, pujas and consultations.",
    keywords: ["faq", "questions", "help", "how"],
    path: "/faq",
  },
  {
    title: "Refund Policy",
    group: "Help",
    description: "How refunds and cancellations work.",
    keywords: ["refund", "cancel", "cancellation", "money back", "policy"],
    path: "/refund-policy",
  },
  {
    title: "Privacy Policy",
    group: "Help",
    description: "How we look after your information.",
    keywords: ["privacy", "data", "policy"],
    path: "/privacy",
  },
  {
    title: "Terms & Conditions",
    group: "Help",
    description: "The terms of using Veda Structure.",
    keywords: ["terms", "conditions", "legal"],
    path: "/terms",
  },
];

const fromCatalogue = (list, { group, base }) =>
  list
    .filter((item) => item && item.slug && item.isActive !== false)
    .map((item) => ({
      title: item.name,
      group,
      description: item.shortDescription || item.tagline || "",
      keywords: [item.deity, item.purpose, item.purposeCategory, item.location].filter(Boolean),
      path: `${base}/${item.slug}`,
    }));

const SERVICES = [
  ...fromCatalogue(PUJA_CATALOGUE_LIST, { group: "Puja", base: "/yagya-puja/puja" }),
  ...fromCatalogue(YAGYA_CATALOGUE_LIST, { group: "Yagya", base: "/yagya-puja/yagya" }),
  ...fromCatalogue(HOMA_CATALOGUE_LIST, { group: "Homa", base: "/yagya-puja/homa" }),
  ...fromCatalogue(JAPA_CATALOGUE_LIST, { group: "Japa", base: "/yagya-puja/japa" }),
  ...fromCatalogue(PATH_CATALOGUE_LIST, { group: "Path", base: "/yagya-puja/path" }),
];

const ASTROLOGERS = mockAstrologers
  .filter((a) => a.slug && a.availability !== "Coming soon")
  .map((a) => ({
    title: a.name,
    group: "Astrologer",
    description: [a.title, a.experience ? `${a.experience} years of experience` : ""].filter(Boolean).join(" · "),
    keywords: ["astrologer", "jyotish", ...(a.expertise ?? []), ...(a.specializations ?? []), ...(a.languages ?? [])],
    path: `/astrologers/${a.slug}`,
  }));

export const SEARCH_ENTRIES = [...PAGES, ...ASTROLOGERS, ...SERVICES];
export const SEARCH_INDEX = buildSearchIndex(SEARCH_ENTRIES);