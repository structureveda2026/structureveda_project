import { MapPin, Sparkles, ArrowRight, Calendar, Clock, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getYagyaFallbackImage } from "../../../services/yagyaCatalogueService";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";

const YagyaServiceCard = ({ service }) => {
  if (!service) return null;

  const fallbackImg = getYagyaFallbackImage(service.slug);

  return (
    <Link
      to={`/yagya-puja/yagya/${service.slug}`}
      className="group relative flex flex-col justify-between h-full overflow-hidden rounded-[24px] border border-veda-border bg-veda-surface shadow-[0_8px_25px_rgba(43,36,29,0.06)] transition-all duration-500 hover:-translate-y-1.5 hover:border-veda-primary hover:shadow-[0_18px_40px_rgba(252,163,18,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
    >
      {/* Top Image Frame */}
      <div className="relative h-[230px] w-full overflow-hidden bg-[#241a12]">
        <img
          src={service.image || fallbackImg}
          alt={service.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallbackImg;
          }}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1c130b]/80 via-[#1c130b]/20 to-transparent" />

        {/* Featured Badge */}
        {service.isFeatured && (
          <div className="absolute left-4 top-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary/35 bg-[#1f160e]/85 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-md shadow-xs">
              <Sparkles size={11} className="text-veda-primary" />
              Multi-Day Yagya
            </span>
          </div>
        )}

        {/* Wishlist Heart */}
        <WishlistHeartButton
          itemType="yagya"
          itemId={service.id}
          slug={service.slug}
          name={service.name}
          className="absolute right-4 top-4"
        />

        {/* Location Pill */}
        <div className="absolute bottom-3 right-4">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-xs border border-white/10">
            <MapPin size={12} className="text-veda-primary" />
            Kashi & Sacred Shrines
          </span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          {/* Metadata Row: Duration & Daily Hours */}
          <div className="flex flex-wrap items-center gap-2.5 text-[12px] font-semibold text-veda-warning">
            <div className="flex items-center gap-1 text-veda-warning">
              <Calendar size={13} className="text-veda-primary-hover" />
              <span>{service.durationDisplay || "Multi-Day"}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1 text-veda-muted">
              <Clock size={12} className="text-veda-primary-hover" />
              <span>{service.dailyHoursDisplay || "5 Hours / Day"}</span>
            </div>
          </div>

          {/* Yagya Name */}
          <h3 className="mt-2.5 font-serif text-[21px] font-bold leading-snug text-veda-text transition-colors duration-300 group-hover:text-veda-primary-hover">
            {service.name}
          </h3>

          {/* Short Description */}
          <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-veda-muted">
            {service.shortDescription || service.description}
          </p>

          {/* Pandit Requirement Pill */}
          {service.panditRequirement && (
            <div className="mt-3.5 flex items-center gap-1.5 text-[11.5px] font-medium text-veda-muted">
              <Users size={13} className="text-veda-primary-hover" />
              <span>Team: {service.panditRequirement.recommendedPandits} Vedic Purohits</span>
            </div>
          )}
        </div>

        {/* Bottom Price & CTA Row */}
        <div className="mt-6 flex items-center justify-between border-t border-veda-border/70 pt-4">
          <div>
            <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-veda-muted/85">
              Starting From
            </span>
            <span className="font-serif text-[22px] font-bold text-veda-text">
              {service.formattedPrice}
            </span>
          </div>

          <span className="group/btn inline-flex items-center gap-1.5 rounded-full bg-veda-primary px-5 py-2.5 text-[12.5px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition-all duration-300 group-hover:bg-veda-primary-hover group-hover:shadow-[0_6px_20px_rgba(252,163,18,0.38)]">
            <span>View Yagya</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>

      {/* Bottom Gold Accent Line */}
      <span className="absolute bottom-0 left-0 h-[3px] w-0 bg-gradient-to-r from-veda-primary via-veda-secondary to-transparent transition-all duration-500 group-hover:w-full" />
    </Link>
  );
};

export default YagyaServiceCard;
