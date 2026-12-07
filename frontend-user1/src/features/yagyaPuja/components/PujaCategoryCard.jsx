import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import defaultPujaImg from "../../../assets/images/puja-kashi.jpg";
import ganeshImg from "../../../assets/images/puja-ganesh.jpg";
import lakshmiImg from "../../../assets/images/puja-lakshmi.jpg";
import shivaImg from "../../../assets/images/puja-rudrabhishek.jpg";
import vishnuImg from "../../../assets/images/puja-vishnu.jpg";
import navagrahaImg from "../../../assets/images/puja-navagraha.jpg";
import specialImg from "../../../assets/images/puja-ganga.jpg";

// Fallback images per category slug if category.image is not provided
const CATEGORY_SLUG_IMAGES = {
  "ganesh-puja": ganeshImg,
  "shiva-puja": shivaImg,
  "lakshmi-prosperity-puja": lakshmiImg,
  "vishnu-narayan-puja": vishnuImg,
  "navagraha-planetary-puja": navagrahaImg,
  "special-occasion-puja": specialImg,
  "durga-shakti-puja": shivaImg,
  "marriage-family-puja": lakshmiImg,
};

/**
 * PujaCategoryCard Component
 * Visual Hierarchy:
 * 1. Category Image (clean, aspect-[16/10], object-cover, rounded top)
 * 2. Category Name (prominent typography, easy to scan)
 * 3. Explore Pujas → CTA (consistent across all cards)
 *
 * Entire card behaves as a link navigating to /yagya-puja/puja/category/:categorySlug.
 */
const PujaCategoryCard = ({ category }) => {
  if (!category) return null;

  const imageSrc = category.image || CATEGORY_SLUG_IMAGES[category.slug] || defaultPujaImg;

  return (
    <Link
      to={`/yagya-puja/puja/category/${category.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:bg-veda-surface-tint hover:shadow-[0_12px_24px_rgba(252,163,18,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
    >
      {/* 1. Category Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-veda-surface-tint">
        <img
          src={imageSrc}
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />
      </div>

      {/* 2. Card Content: Category Name + Subtle Divider + Centered CTA */}
      <div className="flex flex-1 flex-col items-center justify-between p-5 text-center sm:p-6">
        <h3 className="font-serif text-[18px] font-bold text-veda-text transition-colors group-hover:text-veda-primary-hover sm:text-[19px]">
          {category.name}
        </h3>

        {/* 3. Subtle Divider & Centered CTA */}
        <div className="mt-4 flex w-full justify-center border-t border-veda-border/60 pt-3.5">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-veda-primary-hover transition-colors group-hover:text-veda-primary">
            <span>Explore Pujas</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PujaCategoryCard;

