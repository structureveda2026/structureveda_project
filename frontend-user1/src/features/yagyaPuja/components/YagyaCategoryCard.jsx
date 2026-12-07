import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { isUnresolvableAsset } from "../../../services/yagyaCatalogueService";

import defaultYagyaImg from "../../../assets/images/puja-kashi.jpg";
import mrityunjayaImg from "../../../assets/images/puja-mrityunjaya.jpg";
import ganeshImg from "../../../assets/images/puja-ganesh.jpg";
import lakshmiImg from "../../../assets/images/puja-lakshmi.jpg";
import shivaImg from "../../../assets/images/puja-rudrabhishek.jpg";
import navagrahaImg from "../../../assets/images/puja-navagraha.jpg";

// Deterministic fallback images for known canonical Yagya categories
const CATEGORY_SLUG_IMAGES = {
  "shiva-healing-yagya": mrityunjayaImg,
  "ganapati-siddhi-yagya": ganeshImg,
  "lakshmi-prosperity-yagya": lakshmiImg,
  "durga-shakti-yagya": shivaImg,
  "navagraha-planetary-yagya": navagrahaImg,
};

/**
 * YagyaCategoryCard Component
 * Editorial Vedic Category Card following the Puja design system:
 * 1. Category Image (aspect-[16/10], object-cover, rounded top corners)
 * 2. Centered Category Name
 * 3. Subtle Divider
 * 4. Centered "Explore Yagyas →" CTA
 *
 * Navigates to /yagya-puja/yagya/category/:categorySlug.
 */
const YagyaCategoryCard = ({ category }) => {
  if (!category) return null;

  const fallbackImg = CATEGORY_SLUG_IMAGES[category.slug] || defaultYagyaImg;
  const imageSrc = !isUnresolvableAsset(category.image) ? category.image : fallbackImg;

  return (
    <Link
      to={`/yagya-puja/yagya/category/${category.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:bg-veda-surface-tint/40 hover:shadow-[0_12px_24px_rgba(252,163,18,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
    >
      {/* 1. Category Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-veda-surface-tint">
        <img
          src={imageSrc}
          alt={category.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallbackImg;
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />
      </div>

      {/* 2. Card Content: Category Name + Subtle Divider + Centered CTA */}
      <div className="flex flex-1 flex-col items-center justify-between p-5 text-center sm:p-6">
        <div>
          <h3 className="font-serif text-[18px] font-bold text-veda-text transition-colors group-hover:text-veda-primary-hover sm:text-[19px]">
            {category.name}
          </h3>
          {category.description && (
            <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-veda-muted">
              {category.description}
            </p>
          )}
        </div>

        {/* 3. Subtle Divider & Centered CTA */}
        <div className="mt-4 flex w-full justify-center border-t border-veda-border/60 pt-3.5">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-veda-warning transition-colors group-hover:text-veda-primary-hover">
            <span>Explore Yagyas</span>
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

export default YagyaCategoryCard;
