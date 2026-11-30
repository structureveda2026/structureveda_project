import api, { ApiError } from "./api";

export type HeroBannerSectionKey =
  | "puja"
  | "yagya"
  | "japa"
  | "path"
  | "homa"
  | "kashi"
  | "special-puja";

export type HeroOverlayTheme = "light" | "dark" | "none";

export type HeroImageFocalPosition =
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right";

export interface HeroBannerConfig {
  id: string;
  sectionKey: HeroBannerSectionKey;
  desktopImage: string | null;
  mobileImage: string | null;
  showTextContent: boolean;
  heading: string | null;
  subheading: string | null;
  description: string | null;
  overlayTheme: HeroOverlayTheme;
  overlayIntensity: number;
  imageFocalPosition: HeroImageFocalPosition;
  showPrimaryCTA: boolean;
  primaryCTAText: string | null;
  primaryCTALink: string | null;
  showSecondaryCTA: boolean;
  secondaryCTAText: string | null;
  secondaryCTALink: string | null;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface HeroBannerUpsertPayload {
  sectionKey?: HeroBannerSectionKey;
  desktopImage: string | null;
  mobileImage: string | null;
  showTextContent: boolean;
  heading: string | null;
  subheading: string | null;
  description: string | null;
  overlayTheme: HeroOverlayTheme;
  overlayIntensity: number;
  imageFocalPosition: HeroImageFocalPosition;
  showPrimaryCTA: boolean;
  primaryCTAText: string | null;
  primaryCTALink: string | null;
  showSecondaryCTA: boolean;
  secondaryCTAText: string | null;
  secondaryCTALink: string | null;
  isActive: boolean;
}

export interface HeroSectionMeta {
  key: HeroBannerSectionKey;
  label: string;
  publicRoute: string;
  defaultHeading: string;
  defaultSubheading: string;
  defaultDescription: string;
  defaultOverlayTheme: HeroOverlayTheme;
  defaultOverlayIntensity: number;
  defaultPrimaryCTAText: string;
  defaultPrimaryCTALink: string;
  defaultSecondaryCTAText: string;
  defaultSecondaryCTALink: string;
}

export const HERO_SECTIONS: HeroSectionMeta[] = [
  {
    key: "puja",
    label: "Puja",
    publicRoute: "/yagya-puja/puja",
    defaultHeading: "Vedic Puja, Performed With Purpose",
    defaultSubheading: "VEDIC PUJA • SANKALPA • VIDHI",
    defaultDescription:
      "Authentic Vedic rituals performed with personalized Sankalpa by initiated Acharyas.",
    defaultOverlayTheme: "light",
    defaultOverlayIntensity: 85,
    defaultPrimaryCTAText: "Explore Vedic Pujas",
    defaultPrimaryCTALink: "#puja-catalogue",
    defaultSecondaryCTAText: "Talk to a Vedic Expert",
    defaultSecondaryCTALink: "/astrologers",
  },
  {
    key: "yagya",
    label: "Yagya",
    publicRoute: "/yagya-puja/yagya",
    defaultHeading: "Vedic Yagya, Performed With Sankalpa",
    defaultSubheading: "VEDIC YAGYA • SANKALPA • MANTRA • AGNI",
    defaultDescription:
      "Sacred Vedic Yagyas conducted with authentic mantra chanting and fire offerings.",
    defaultOverlayTheme: "light",
    defaultOverlayIntensity: 85,
    defaultPrimaryCTAText: "Explore Yagya",
    defaultPrimaryCTALink: "#yagya-catalogue",
    defaultSecondaryCTAText: "Talk to a Vedic Expert",
    defaultSecondaryCTALink: "/astrologers",
  },
  {
    key: "japa",
    label: "Japa",
    publicRoute: "/yagya-puja/japa",
    defaultHeading: "Begin Your Sacred Mantra Japa With Sankalpa",
    defaultSubheading: "VEDIC JAPA • MANTRA • SANKALPA",
    defaultDescription:
      "Synchronized Anushthan mantra chanting with personalized Gotra Sankalpa.",
    defaultOverlayTheme: "dark",
    defaultOverlayIntensity: 85,
    defaultPrimaryCTAText: "Explore Japa Catalogue",
    defaultPrimaryCTALink: "#japa-catalogue",
    defaultSecondaryCTAText: "Talk to a Vedic Expert",
    defaultSecondaryCTALink: "/astrologers",
  },
  {
    key: "path",
    label: "Path",
    publicRoute: "/yagya-puja/path",
    defaultHeading: "Sacred Vedic Path & Recitations",
    defaultSubheading: "VEDIC PATH • RECITATION • SANKALPA",
    defaultDescription:
      "Traditional scripture recitations performed with devotion and strict Vedic discipline.",
    defaultOverlayTheme: "light",
    defaultOverlayIntensity: 85,
    defaultPrimaryCTAText: "Explore Path",
    defaultPrimaryCTALink: "#path-catalogue",
    defaultSecondaryCTAText: "Request Custom Path",
    defaultSecondaryCTALink: "/contact",
  },
  {
    key: "homa",
    label: "Homa",
    publicRoute: "/yagya-puja/homa",
    defaultHeading: "Vedic Homa & Havan",
    defaultSubheading: "VEDIC HOMA • HAVAN • AGNI",
    defaultDescription:
      "Experience traditional Vedic fire rituals performed with prescribed mantras and sacred offerings.",
    defaultOverlayTheme: "dark",
    defaultOverlayIntensity: 85,
    defaultPrimaryCTAText: "Explore Homa Ceremonies",
    defaultPrimaryCTALink: "#homa-categories",
    defaultSecondaryCTAText: "Browse All Categories",
    defaultSecondaryCTALink: "/yagya-puja/homa/all",
  },
  {
    key: "kashi",
    label: "Puja in Kashi",
    publicRoute: "/yagya-puja/kashi",
    defaultHeading: "Authentic Vedic Rituals, Performed with Purpose",
    defaultSubheading: "Yagya & Puja in Kashi",
    defaultDescription:
      "Sacred rituals conducted in the timeless Kashi Kshetra with personalized Sankalpa.",
    defaultOverlayTheme: "light",
    defaultOverlayIntensity: 80,
    defaultPrimaryCTAText: "Explore Rituals",
    defaultPrimaryCTALink: "#explore-rituals",
    defaultSecondaryCTAText: "Book a Puja",
    defaultSecondaryCTALink: "/yagya-puja/puja",
  },
  {
    key: "special-puja",
    label: "Special Puja",
    publicRoute: "/yagya-puja/special-puja",
    defaultHeading:
      "Celebrate Every Sacred Milestone with Authentic Vedic Rituals",
    defaultSubheading: "SPECIAL VEDIC CEREMONIES",
    defaultDescription:
      "Auspicious Samskaras and milestone ceremonies guided by experienced Vedic Acharyas.",
    defaultOverlayTheme: "light",
    defaultOverlayIntensity: 85,
    defaultPrimaryCTAText: "Explore Special Pujas",
    defaultPrimaryCTALink: "#special-puja-categories",
    defaultSecondaryCTAText: "Consult an Acharya",
    defaultSecondaryCTALink: "/contact",
  },
];

export const getHeroBanners = async (): Promise<HeroBannerConfig[]> => {
  const res = await api.get("/admin/hero-banners");
  if (!res.success) {
    throw new Error(res.message || "Failed to load hero banners");
  }
  return (res.data || []) as HeroBannerConfig[];
};

export const getHeroBannerBySection = async (
  sectionKey: HeroBannerSectionKey
): Promise<HeroBannerConfig | null> => {
  try {
    const res = await api.get(`/admin/hero-banners/${sectionKey}`);
    if (!res.success) {
      return null;
    }
    return (res.data || null) as HeroBannerConfig | null;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return null;
    }
    throw err;
  }
};

export const createHeroBanner = async (
  payload: HeroBannerUpsertPayload & { sectionKey: HeroBannerSectionKey }
): Promise<HeroBannerConfig> => {
  const res = await api.post("/admin/hero-banners", payload);
  if (!res.success || !res.data) {
    throw new Error(res.message || "Failed to create hero banner");
  }
  return res.data as HeroBannerConfig;
};

export const updateHeroBanner = async (
  sectionKey: HeroBannerSectionKey,
  payload: HeroBannerUpsertPayload
): Promise<HeroBannerConfig> => {
  const res = await api.put(`/admin/hero-banners/${sectionKey}`, payload);
  if (!res.success || !res.data) {
    throw new Error(res.message || "Failed to update hero banner");
  }
  return res.data as HeroBannerConfig;
};

export const updateHeroBannerStatus = async (
  sectionKey: HeroBannerSectionKey,
  isActive: boolean
): Promise<HeroBannerConfig> => {
  const res = await api.patch(`/admin/hero-banners/${sectionKey}/status`, {
    isActive,
  });
  if (!res.success || !res.data) {
    throw new Error(res.message || "Failed to update hero banner status");
  }
  return res.data as HeroBannerConfig;
};

export default {
  HERO_SECTIONS,
  getHeroBanners,
  getHeroBannerBySection,
  createHeroBanner,
  updateHeroBanner,
  updateHeroBannerStatus,
};
