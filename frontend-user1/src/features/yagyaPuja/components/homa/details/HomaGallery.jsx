import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  getHomaFallbackImage,
  getHomaServiceGallery,
  isUnresolvableAsset,
} from "../../../../../services/homaCatalogueService";
import cardYagyaFireImg from "../../../../../assets/images/library/cards/card-yagya-fire.jpg";
export default function HomaGallery({ service }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [galleryImgErrors, setGalleryImgErrors] = useState({}); // Safe visual asset resolution with fallback guarantee
  const fallbackImg =
    (service.slug ? getHomaFallbackImage(service.slug) : null) ||
    cardYagyaFireImg;

  const rawGallery =
    Array.isArray(service.gallery) && service.gallery.length > 0
      ? service.gallery
      : Array.isArray(service.galleryImages) && service.galleryImages.length > 0
        ? service.galleryImages
        : getHomaServiceGallery(service.slug, service.image || fallbackImg);

  const galleryImages = (
    rawGallery.length > 0 ? rawGallery : [service.image || fallbackImg]
  ).map((img, idx) => {
    if (galleryImgErrors[idx]) return fallbackImg;
    if (isUnresolvableAsset(img)) {
      return fallbackImg;
    }
    return img || fallbackImg;
  });

  const displayThumbnails = galleryImages.slice(0, 3);
  const totalSlides = displayThumbnails.length;

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };
  return (
    <div className="relative lg:col-span-6">
      <div className="relative overflow-hidden rounded-[24px] bg-veda-surface-tint shadow-md">
        <div className="relative aspect-[4/3] rounded-[16px] w-full overflow-hidden">
          <img
            src={
              displayThumbnails[currentSlide] || galleryImages[0] || fallbackImg
            }
            alt={`${service.name} - Ceremony View ${currentSlide + 1}`}
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            loading="eager"
            onError={() =>
              setGalleryImgErrors((prev) => ({
                ...prev,
                [currentSlide]: true,
              }))
            }
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevSlide}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs transition hover:bg-black/85 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                aria-label="Previous ceremony image"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs transition hover:bg-black/85 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                aria-label="Next ceremony image"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>
      </div>

      {totalSlides > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2 sm:bottom-5 sm:gap-3">
          {displayThumbnails.map((img, idx) => {
            const isActive = currentSlide === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                className={`group relative overflow-hidden rounded-[16px] border-2 transition-all duration-300 cursor-pointer w-1/4 max-w-24 aspect-[16/10] bg-[#241A12] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus ${
                  isActive
                    ? "border-white shadow-md ring-2 ring-veda-primary"
                    : "border-white opacity-90 hover:opacity-100 hover:border-veda-primary/60"
                }`}
                aria-pressed={isActive}
                aria-label={`View ceremony image ${idx + 1}`}
              >
                <img
                  src={img}
                  alt={`${service.name} view ${idx + 1}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={() =>
                    setGalleryImgErrors((prev) => ({
                      ...prev,
                      [idx]: true,
                    }))
                  }
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
