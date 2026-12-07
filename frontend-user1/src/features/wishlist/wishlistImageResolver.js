import {
  getServiceFallbackImage,
} from "../../services/pujaCatalogueService";
import {
  getYagyaFallbackImage,
  isUnresolvableAsset,
} from "../../services/yagyaCatalogueService";
import { getJapaFallbackImage } from "../../services/japaCatalogueService";
import { getPathFallbackImage } from "../../services/pathCatalogueService";
import { getHomaFallbackImage } from "../../services/homaCatalogueService";
import {
  SHODASHA_SAMSKARS,
  BIRTHDAY_PUJA_SERVICES,
  PINDA_DAAN_LOCATIONS,
  TIRTH_SHRADH_CEREMONIES,
} from "../yagyaPuja/data/specialPujaData";
import defaultPujaImg from "../../assets/images/puja-kashi.jpg";

const SPECIAL_PUJA_IMAGE_LOOKUP = new Map([
  ...SHODASHA_SAMSKARS.map((s) => [s.slug, s.image]),
  ...BIRTHDAY_PUJA_SERVICES.map((b) => [b.id, b.image]),
  ...PINDA_DAAN_LOCATIONS.map((p) => [p.slug, p.image]),
  ...TIRTH_SHRADH_CEREMONIES.map((t) => [t.id, t.image]),
]);

export const getWishlistFallbackImage = (item) => {
  if (!item) return defaultPujaImg;
  const { itemType, slug, itemId } = item;

  switch (itemType) {
    case "puja":
      return getServiceFallbackImage(slug);
    case "yagya":
      return getYagyaFallbackImage(slug);
    case "japa":
      return getJapaFallbackImage(slug);
    case "path":
      return getPathFallbackImage(slug);
    case "homa":
      return getHomaFallbackImage(slug);
    case "special_puja":
      return (
        SPECIAL_PUJA_IMAGE_LOOKUP.get(itemId) ||
        SPECIAL_PUJA_IMAGE_LOOKUP.get(slug) ||
        defaultPujaImg
      );
    default:
      return defaultPujaImg;
  }
};

export const resolveWishlistItemImage = (item) => {
  const fallback = getWishlistFallbackImage(item);
  if (item?.image && !isUnresolvableAsset(item.image)) {
    return item.image;
  }
  return fallback;
};
