import { useState, useEffect } from "react";
import { MapPin, Sparkles, ArrowRight, Clock, Users, Hash } from "lucide-react";
import { Link } from "react-router-dom";
import { getJapaFallbackImage } from "../../../services/japaCatalogueService";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";

const formatCount = (count) => {
  if (count >= 100000) return `${(count / 100000).toLocaleString("en-IN")} Lakh`;
  if (count >= 1000) return `${(count / 1000).toLocaleString("en-IN")}K`;
  return count.toLocaleString("en-IN");
};

const JapaServiceCard = ({ service }) => {
  if (!service) return null;

  const fallbackImg = getJapaFallbackImage(service.slug);
  const [imgSrc, setImgSrc] = useState(service.image || fallbackImg);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImgSrc(service.image || fallbackImg);
    setHasError(false);
  }, [service.image, service.slug, fallbackImg]);

  const handleImageError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallbackImg);
    }
  };

  const startingPrice = Number(service.startingPrice) || 18000;

  return (
    <Link
      to={`/yagya-puja/japa/${service.slug}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:bg-veda-surface-tint/40 hover:shadow-[0_12px_28px_rgba(252,163,18,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
    >
      {/* Image Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-veda-surface-tint">
        <img
          src={imgSrc}
          alt={service.name}
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241a12]/75 via-[#241a12]/15 to-transparent" />

        {/* Featured Pill */}
        {service.featured && (
          <div className="absolute left-3.5 top-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary/35 bg-[#2b1f14]/85 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-md shadow-xs">
              <Sparkles size={11} className="text-veda-primary" />
              Featured Japa
            </span>
          </div>
        )}

        {/* Wishlist Heart */}
        <WishlistHeartButton
          itemType="japa"
          itemId={service.id}
          slug={service.slug}
          name={service.name}
          className="absolute right-3.5 top-3.5"
        />

        {/* Location / Remote Indicator */}
        <div className="absolute bottom-3 right-3.5 flex items-center gap-1.5">
          {service.kashiAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1e150d]/80 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-xs border border-white/10">
              <MapPin size={11} className="text-veda-primary" />
              Kashi Kshetra
            </span>
          )}
          {service.remoteAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1e150d]/80 px-2.5 py-0.5 text-[11px] font-medium text-white/85 backdrop-blur-xs border border-white/10">
              Remote
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          {/* Daily Hours / Window */}
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-veda-warning">
            <div className="flex items-center gap-1">
              <Clock size={12} className="text-veda-primary-hover" />
              <span>{service.dailyHours || "4 Hours Daily"}</span>
            </div>
            <span>•</span>
            <span className="text-veda-muted">{service.completionWindow || "Vedic Schedule"}</span>
          </div>

          {/* Japa Service Name */}
          <h3 className="mt-2 font-serif text-[19px] sm:text-[20px] font-bold leading-snug text-veda-text transition-colors duration-300 group-hover:text-veda-primary-hover">
            {service.name}
          </h3>

          {/* Mantra Excerpt Inset */}
          {service.mantra && (
            <div className="mt-2.5 rounded-xl border border-veda-border bg-veda-surface-tint px-3 py-1.5">
              <p className="font-serif text-[12px] italic text-veda-text line-clamp-1">
                {service.mantra}
              </p>
            </div>
          )}

          {/* Description */}
          <p className="mt-2.5 text-[13px] leading-relaxed text-veda-muted line-clamp-2">
            {service.shortDescription || service.description}
          </p>

          {/* Service-Specific Available Counts Pills */}
          <div className="mt-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-veda-muted">
              Available Anushthan Counts:
            </span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {(service.availableCounts || [11000, 21000, 51000]).map((cnt) => (
                <span
                  key={cnt}
                  className="inline-flex items-center gap-1 rounded-md border border-veda-border bg-veda-surface-tint px-2 py-0.5 text-[11px] font-semibold text-veda-text"
                >
                  <Hash size={10} className="text-veda-primary-hover" />
                  {formatCount(cnt)}
                </span>
              ))}
            </div>
          </div>

          {/* Pandit Requirement Summary */}
          {service.recommendedPandits && (
            <div className="mt-3 flex items-center gap-1.5 text-[11.5px] font-medium text-veda-muted">
              <Users size={12} className="text-veda-primary-hover" />
              <span>Purohits: {service.minimumPandits || 2} to {service.recommendedPandits} Vedic Scholars</span>
            </div>
          )}
        </div>

        {/* Footer: Starting Price & CTA */}
        <div className="mt-5 flex items-end justify-between border-t border-veda-border/70 pt-4">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-veda-muted/85">
              Dakshina From
            </span>
            <div className="text-[18px] sm:text-[19px] font-bold text-veda-text">
              ₹{startingPrice.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-veda-primary px-4 py-2 text-[12px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition-all duration-300 group-hover:bg-veda-primary-hover group-hover:shadow-[0_6px_20px_rgba(252,163,18,0.38)]">
            <span>View Japa</span>
            <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default JapaServiceCard;
