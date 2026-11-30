import { useEffect, useMemo, useState } from "react";
import {
  fetchHeroBannerBySection,
  resolveHeroMediaUrl,
} from "../services/heroBannerService.js";

/**
 * Loads dynamic hero banner configuration for a sectionKey while
 * immediately returning static fallback values so first paint never flashes blank.
 */
export const useHeroBanner = (sectionKey, defaults = {}) => {
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    let active = true;

    fetchHeroBannerBySection(sectionKey).then((data) => {
      if (active && data) {
        setBanner(data);
      }
    });

    return () => {
      active = false;
    };
  }, [sectionKey]);

  return useMemo(() => {
    const isDynamic = Boolean(banner);

    const resolvedDesktop = banner?.desktopImage
      ? resolveHeroMediaUrl(banner.desktopImage)
      : defaults.desktopImage || "";

    const resolvedMobile = banner?.mobileImage
      ? resolveHeroMediaUrl(banner.mobileImage)
      : banner?.desktopImage
      ? resolveHeroMediaUrl(banner.desktopImage)
      : defaults.mobileImage || defaults.desktopImage || "";

    return {
      isDynamic,
      desktopImage: resolvedDesktop,
      mobileImage: resolvedMobile,
      hasCustomImage: Boolean(banner?.desktopImage || banner?.mobileImage),
      showTextContent: banner ? Boolean(banner.showTextContent) : true,
      heading: banner?.heading || defaults.heading || "",
      subheading: banner?.subheading || defaults.subheading || "",
      description: banner?.description || defaults.description || "",
      overlayTheme: banner?.overlayTheme || defaults.overlayTheme || "light",
      overlayIntensity:
        typeof banner?.overlayIntensity === "number"
          ? banner.overlayIntensity
          : defaults.overlayIntensity ?? 85,
      imageFocalPosition:
        banner?.imageFocalPosition || defaults.imageFocalPosition || "center",
      showPrimaryCTA: banner ? Boolean(banner.showPrimaryCTA) : true,
      primaryCTAText: banner?.primaryCTAText || defaults.primaryCTAText || "",
      primaryCTALink: banner?.primaryCTALink || defaults.primaryCTALink || "",
      showSecondaryCTA: banner ? Boolean(banner.showSecondaryCTA) : true,
      secondaryCTAText:
        banner?.secondaryCTAText || defaults.secondaryCTAText || "",
      secondaryCTALink:
        banner?.secondaryCTALink || defaults.secondaryCTALink || "",
    };
  }, [banner, defaults]);
};

export default useHeroBanner;
