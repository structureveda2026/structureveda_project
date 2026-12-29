import grahaImage from "../../../assets/images/homa/navagraha-mandala-yantra.jpg";
import worshipImage from "../../../assets/images/homa/homa-hero-morning-sanctum.jpg";
import familyImage from "../../../assets/images/yagya/yagya-family.webp.png";
import festivalImage from "../../../assets/images/path/step-aarti.webp";
import sankalpImage from "../../../assets/images/path/step-sankalp.webp";
import { Sun, Flower2, Home, Stars, Heart } from "lucide-react";
export const intentions = [
  {
    slug: "graha-shanti",
    title: "Graha Shanti Homa",
    action: "Explore Graha Shanti Homa",
    image: grahaImage,
    Icon: Sun,
  },
  {
    slug: "spiritual-worship",
    title: "Spiritual Worship Homa",
    action: "Explore Spiritual Homa",
    image: worshipImage,
    Icon: Flower2,
  },
  {
    slug: "family-home",
    title: "Family & Household Homa",
    action: "Explore Family Homa",
    image: familyImage,
    Icon: Home,
  },
  {
    slug: "special-occasions",
    title: "Festival & Auspicious Occasion Homa",
    action: "Explore Festival Homa",
    image: festivalImage,
    Icon: Stars,
  },
  {
    slug: "special-sankalp",
    title: "Special Sankalp Homa",
    action: "Explore Sankalp Homa",
    image: sankalpImage,
    Icon: Heart,
  },
];
const deityCategories = new Set([
  "ganapati-homa",
  "shiva-rudra-homa",
  "durga-chandi-homa",
  "lakshmi-kubera-homa",
  "navagraha-planetary-homa",
]);
export function hasPurpose(service, slug) {
  if (
    service.purposeCategories.includes(slug) ||
    service.purposeCategory === slug
  )
    return true;
  if (slug === "spiritual-worship")
    return deityCategories.has(service.category?.slug || service.categorySlug);
  if (slug === "special-sankalp")
    return service.sankalpaFields?.specialSankalpa === true;
  return false;
}
