import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Flame, MapPin, Sparkles, ArrowRight } from "lucide-react";

import cardYagyaFireImg from "../../../assets/images/library/cards/card-yagya-fire.jpg";
import {
  getHomaFallbackImage,
  isUnresolvableAsset,
} from "../../../services/homaCatalogueService";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";

/** Grid and related ceremony cards share catalogue data and image fallbacks. */
const HomaServiceCard = ({ service, mode = "grid", customImage = null }) => {
  const [imgError, setImgError] = useState(false);

  if (!service) return null;

  // Visual resolution with graceful fallbacks
  const fallbackImg =
    (service.slug ? getHomaFallbackImage(service.slug) : null) ||
    cardYagyaFireImg;
  const isBrokenPath = isUnresolvableAsset(service.image);
  const imgSrc =
    !imgError && customImage
      ? customImage
      : !imgError && service.image && !isBrokenPath
        ? service.image
        : fallbackImg;

  // Ceremony specifications
  const slug = service.slug || "";
  const name = service.name || "Vedic Fire Ceremony";
  const homaType = service.homaType || "Vedic Fire Ceremony";
  const dailyHours = service.dailyHours || "3 – 4 Hours Daily";
  const description = service.shortDescription || service.description || "";

  const formattedPrice =
    service.formattedPrice ||
    (service.startingPrice
      ? `₹${Number(service.startingPrice).toLocaleString("en-IN")}`
      : "₹9,500");

  const featured = Boolean(service.featured);
  const kashiAvailable = service.kashiAvailable !== false;
  const remoteAvailable = service.remoteAvailable !== false;

  if (mode === "related") {
    return (
      <Link
        to={`/yagya-puja/homa/${service.slug}`}
        className="group flex flex-col justify-between overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
      >
        <div>
          {/* Top Image Frame */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#241A12]">
            <img
              src={imgSrc}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
              onError={() => setImgError(true)}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

            {/* Small Category Label Pill */}
            <div className="absolute left-3.5 top-3.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#1F160E]/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-md">
                <Flame size={10} className="text-veda-primary" />
                {homaType}
              </span>
            </div>

            {/* Wishlist Heart */}
            <WishlistHeartButton
              itemType="homa"
              itemId={service.id}
              slug={slug}
              name={name}
              className="absolute right-3.5 top-3.5"
            />

            {/* Location Pill */}
            <div className="absolute bottom-3 right-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-0.5 text-[10.5px] font-medium text-[#F0E3CE] backdrop-blur-xs">
                <MapPin size={10} className="text-veda-primary" />
                {kashiAvailable && remoteAvailable
                  ? "Kashi & Remote"
                  : kashiAvailable
                    ? "Kashi"
                    : "Remote"}
              </span>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-5 sm:p-6">
            <h3 className="font-serif text-[18px] sm:text-[19px] font-bold text-veda-text transition-colors duration-200 group-hover:text-veda-primary-hover">
              {name}
            </h3>

            <p className="mt-2 text-[13px] leading-relaxed text-veda-muted line-clamp-2">
              {description}
            </p>
          </div>
        </div>

        {/* Footer: Starting Dakshina & Single Full-Width CTA */}
        <div className="border-t border-veda-border bg-veda-surface-tint p-5">
          <div className="mb-3.5 flex items-baseline justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-veda-muted">
              Starting Dakshina
            </span>
            <span className="font-serif text-[19px] font-bold text-veda-warning">
              {formattedPrice}
            </span>
          </div>

          {/* Single full-width CTA */}
          <div className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-veda-primary bg-veda-surface py-2.5 text-[12.5px] font-bold text-veda-text shadow-2xs transition-all duration-300 group-hover:bg-veda-primary group-hover:text-veda-text group-hover:border-veda-primary group-hover:shadow-md">
            <span>View Homa</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </div>
        </div>
      </Link>
    );
  }

  /* ═════════════════════════════════════════════════════════════
     MODE B: RESPONSIVE GRID CARD (Multi-service categories)
  ══════════════════════════════════════════════════════════════ */
  const detailsUrl = "/yagya-puja/homa/" + slug;
  const location = [kashiAvailable && "Kashi", remoteAvailable && "Remote"]
    .filter(Boolean)
    .join(" & ");
  const spotlight = mode === "spotlight";
  return (
    <article
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[20px] border border-veda-border bg-white shadow-[0_4px_18px_rgba(68,35,9,0.06)] transition duration-300 hover:border-veda-primary/70 hover:shadow-lg motion-safe:hover:-translate-y-1 ${spotlight ? "md:grid md:grid-cols-[42%_1fr]" : ""}`}
    >
      <div
        className={
          spotlight
            ? "relative aspect-video overflow-hidden md:aspect-auto md:min-h-72"
            : "relative aspect-video overflow-hidden"
        }
      >
        <img
          src={imgSrc}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
        />

        {featured && (
          <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-amber-100">
            <Sparkles size={13} className="text-veda-primary" /> Featured
          </span>
        )}
        <WishlistHeartButton
          itemType="homa"
          itemId={service.id}
          slug={slug}
          name={name}
          className="absolute right-4 top-4"
        />
      </div>
      <div
        className={
          spotlight
            ? "flex min-w-0 flex-1 flex-col p-6 lg:p-9"
            : "flex flex-1 flex-col p-5 xl:p-6"
        }
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-veda-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock size={14} className="text-veda-warning" /> {dailyHours}
          </span>
          {location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={14} className="text-veda-warning" /> {location}
            </span>
          )}
        </div>
        <h3
          className={`mt-3 font-serif text-[23px] group-hover:text-veda-warning font-bold leading-tight text-veda-text ${spotlight ? "md:text-3xl lg:text-4xl" : ""}`}
        >
          {name}
        </h3>
        <p
          className={
            spotlight
              ? "mt-3 text-[15px] leading-7 text-veda-muted"
              : "mb-3 mt-2 line-clamp-2 text-sm leading-relaxed text-veda-muted"
          }
        >
          {description}
        </p>
        {spotlight && (
          <div className="my-5 flex flex-wrap gap-2">
            {[
              service.availableHavanCounts?.length &&
                service.availableHavanCounts
                  .map((n) => n + (n === 1 ? " Havan" : " Havans"))
                  .join(" / "),
              service.availableDays?.length &&
                service.availableDays
                  .map((n) => n + (n === 1 ? " day" : " days"))
                  .join(" / "),
            ]
              .filter(Boolean)
              .map((label) => (
                <span
                  key={label}
                  className="rounded-lg border border-veda-border bg-veda-surface-tint px-3 py-1.5 text-sm font-medium"
                >
                  {label}
                </span>
              ))}
          </div>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-veda-border/70 pt-4">
          <div>
            <span className="block text-xs text-veda-muted">
              Starting Dakshina
            </span>
            <p className="mt-0.5 text-2xl font-bold leading-tight text-veda-text">
              {formattedPrice}
            </p>
          </div>
          <Link
            to={detailsUrl}
            aria-label={"View Homa: " + name}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-veda-primary px-5 text-sm font-bold text-veda-text after:absolute after:inset-0 hover:bg-veda-secondary focus-visible:ring-2 focus-visible:ring-veda-focus"
          >
            View Homa <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default HomaServiceCard;
