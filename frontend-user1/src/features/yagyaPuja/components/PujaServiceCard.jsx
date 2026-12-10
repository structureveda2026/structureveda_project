import { MapPin, Sparkles, ArrowRight, Clock, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import defaultPujaImg from "../../../assets/images/puja-kashi.jpg";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";

const PujaServiceCard = ({ service }) => {
  if (!service) return null;

  return (
    <Link
      to={`/yagya-puja/puja/${service.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface shadow-[0_4px_18px_rgba(43,36,29,0.06)] transition-all duration-300 hover:border-veda-primary hover:shadow-[0_12px_36px_rgba(252,163,18,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
    >
      {/* ── Image ── */}
      <div
        className="relative w-full overflow-hidden bg-[#1f1510]"
        style={{ aspectRatio: "4/3" }}
      >
        <img
          src={service.image || service.bannerImage || defaultPujaImg}
          alt={service.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = defaultPujaImg;
          }}
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          loading="lazy"
        />

        {/* Ambient scrim — gradient only at bottom */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a120b]/75 via-[#1a120b]/10 to-transparent" />

        {/* Featured badge — top left, smaller & refined */}
        {service.isFeatured && (
          <div className="absolute left-3 top-3">
            <span className="inline-flex items-center gap-1 rounded-full border border-veda-primary/35 bg-[#1c130b]/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-veda-secondary backdrop-blur-sm shadow-sm">
              Featured
            </span>
          </div>
        )}

        {/* Wishlist Heart */}
        <WishlistHeartButton
          itemType="puja"
          itemId={service.id}
          slug={service.slug}
          name={service.name}
          className="absolute right-3 top-3"
        />

        {/* Location badge — bottom right, slim */}
        <div className="absolute bottom-3 right-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10.5px] font-medium text-white/90 backdrop-blur-sm border border-white/10">
            <MapPin size={9} className="text-veda-primary" />
            {service.locationType || "Kashi & Sacred Dhams"}
          </span>
        </div>
      </div>

      {/* ── Card Content ── */}
      <div className="flex flex-1 flex-col justify-between px-5 py-5 sm:px-6 sm:py-5">
        <div>
          {/* Deity + Category + Duration row */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="rounded-full bg-veda-surface-tint px-2.5 py-0.5 text-veda-text border border-veda-border">
              {service.deity}
            </span>
            {service.category?.name && (
              <>
                <span className="text-veda-muted/60">·</span>
                <span className="rounded-full bg-veda-secondary/20 px-2.5 py-0.5 text-veda-text border border-veda-secondary/45">
                  {service.category.name}
                </span>
              </>
            )}
            <span className="text-veda-muted/60">·</span>
            <span className="flex items-center gap-1 text-veda-muted">
              <Clock size={11} className="text-veda-primary" />
              {service.duration ||
                (service.availableDurations
                  ? service.availableDurations.join(", ")
                  : "2–3 Hours")}
            </span>
          </div>

          {/* Service name */}
          <h3 className="mt-3 font-serif text-[19px] font-bold leading-snug text-veda-text transition-colors duration-300 group-hover:text-veda-primary-hover sm:text-[20px]">
            {service.name}
          </h3>

          {/* Short description */}
          <p className="mt-2 line-clamp-2 text-[12.5px] leading-[1.65] text-veda-muted">
            {service.shortDescription || service.purpose}
          </p>

          {/* Mode line */}
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-veda-muted">
            <ShieldCheck size={12} className="shrink-0 text-veda-primary" />
            <span>
              {service.availableMode || "In-Person or Remote Sankalpa"}
            </span>
          </div>
        </div>

        {/* ── Price + CTA ── */}
        <div className="mt-5 flex items-end justify-between border-t border-veda-border/60 pt-4">
          {/* Price block */}
          <div>
            <span className="block text-[9.5px] font-bold uppercase tracking-[0.18em] text-veda-muted/85">
              Starting From
            </span>
            <span className="mt-0.5 block font-serif text-[22px] font-bold leading-none text-veda-text">
              {service.formattedPrice}
            </span>
          </div>

          {/* CTA */}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary px-4 py-2 text-[12px] font-bold text-veda-text transition-all duration-300 group-hover:bg-veda-primary group-hover:shadow-[0_4px_14px_rgba(252,163,18,0.30)]">
            <span>View Puja</span>
            <ArrowRight
              size={12}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>

      {/* Bottom gold accent bar */}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-veda-primary via-veda-secondary to-transparent transition-all duration-500 group-hover:w-full"
      />
    </Link>
  );
};

export default PujaServiceCard;
