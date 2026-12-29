import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HoverCard, PathImage } from "./motion/PathMotion";

import sundarkandImg from "../../../assets/images/path/service-sundarkand.webp";
import rudriImg from "../../../assets/images/path/service-rudri.webp";
import durgaImg from "../../../assets/images/path/service-durga.webp";
import gitaImg from "../../../assets/images/path/service-gita.webp";
import vishnuImg from "../../../assets/images/path/service-vishnu.webp";
import lakshmiImg from "../../../assets/images/path/service-lakshmi.webp";
import adityaHridayaImg from "../../../assets/images/path/service-aditya-hridaya.webp";

const CATEGORY_SLUG_IMAGES = {
  "ramayana-manas-path": sundarkandImg,
  "shiva-rudri-path": rudriImg,
  "durga-shakta-path": durgaImg,
  "bhagavad-gita-scripture": gitaImg,
  "vishnu-suktam-path": vishnuImg,
  "lakshmi-stotra-path": lakshmiImg,
  "surya-solar-path": adityaHridayaImg,
};

const PathCategoryCard = ({ category, preview = false }) => {
  const [imageError, setImageError] = useState(false);

  if (!category) return null;

  const canonicalSrc = CATEGORY_SLUG_IMAGES[category.slug];
  const fallbackSrc = canonicalSrc || gitaImg;
  const imageSrc = !imageError && category.image ? category.image : fallbackSrc;

  const link = (
    <Link
      to={`/yagya-puja/path/category/${category.slug}`}
      className={
        preview
          ? "group flex h-full flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-2xs transition-all duration-300 motion-safe:hover:-translate-y-1 hover:border-veda-primary hover:bg-veda-surface-tint/40 hover:shadow-[0_12px_24px_rgba(252,163,18,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
          : "flex h-full flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA312]"
      }
    >
      <div
        className={
          preview
            ? "relative aspect-[16/10] w-full overflow-hidden bg-veda-surface-tint"
            : "aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-[#FFF8EB]"
        }
      >
        <PathImage
          src={imageSrc}
          alt={category.alt || category.name}
          className={
            preview
              ? "h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
              : "h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.04]"
          }
          loading="lazy"
          onError={() => setImageError(true)}
        />
      </div>

      <div
        className={
          preview
            ? "flex flex-1 flex-col items-center justify-between p-5 text-center sm:p-6"
            : "flex flex-1 flex-col justify-between p-5"
        }
      >
        <div>
          <h3
            className={
              preview
                ? "font-serif text-[18px] font-bold text-veda-text transition-colors group-hover:text-veda-primary-hover sm:text-[19px]"
                : "font-sans text-[18px] font-semibold text-[#2B241D] transition-colors duration-200 group-hover:text-[#B45309]"
            }
          >
            {category.name}
          </h3>
          {category.description && (
            <p
              className={
                preview
                  ? "mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-veda-muted"
                  : "mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#685C4F]"
              }
            >
              {category.description}
            </p>
          )}
        </div>

        <div
          className={
            preview
              ? "mt-4 flex w-full justify-center border-t border-veda-border/60 pt-3.5"
              : "mt-4 flex items-center justify-between border-t border-[#F1E4CC] pt-3.5"
          }
        >
          <span
            className={
              preview
                ? "inline-flex items-center gap-1.5 text-[13px] font-bold text-veda-warning transition-colors group-hover:text-veda-primary-hover"
                : "inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#B45309] transition-colors group-hover:text-[#2B241D]"
            }
          >
            <span>Explore Path</span>
            <ArrowRight
              size={14}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </Link>
  );
  return preview ? (
    link
  ) : (
    <HoverCard className="h-full overflow-hidden">{link}</HoverCard>
  );
};

export default PathCategoryCard;
