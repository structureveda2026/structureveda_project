import { MapPin, ArrowRight, Clock, Users } from "lucide-react";
import { Link } from "react-router-dom";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";
import { PathImage } from "./motion/PathMotion";

const formatBadge = (fmt) => {
  if (fmt === "single_session") return "Single Session";
  if (fmt === "same_day") return "Same-Day";
  if (fmt === "multi_day") return "Multi-Day";
  if (fmt === "custom_request") return "Custom";
  return fmt;
};

const formatScholarsLabel = (min, rec) => {
  const count = Number(rec) || Number(min) || 0;
  if (!count) return null;
  return `${count} Vedic scholars`;
};

const PathServiceCard = ({ service, showcase = false }) => {
  if (!service) return null;

  const scholarsLabel = formatScholarsLabel(
    service.minimumPandits,
    service.recommendedPandits,
  );

  return (
    <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] border border-veda-border bg-veda-surface shadow-[0_8px_25px_rgba(43,36,29,0.06)] transition-all duration-500 motion-safe:hover:-translate-y-1 hover:border-veda-primary hover:shadow-[0_18px_40px_rgba(252,163,18,0.16)] focus-within:ring-2 focus-within:ring-veda-focus">
      {/* Top Image Frame (matching YagyaServiceCard height) */}
      <div className="relative h-[230px] w-full overflow-hidden bg-[#241a12]">
        <PathImage
          src={service.image}
          alt={service.imageAlt || service.name}
          className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1c130b]/80 via-[#1c130b]/20 to-transparent" />

        {showcase && service.pathType && (
          <span className="absolute left-4 top-4 max-w-[calc(100%-5rem)] truncate rounded-full border border-veda-primary/35 bg-[#1f160e]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-secondary">
            {service.pathType}
          </span>
        )}
        <WishlistHeartButton
          itemType="path"
          itemId={service.id}
          slug={service.slug}
          name={service.name}
          className="absolute right-4 top-4 z-10"
        />

        {service.kashiAvailable && (
          <div className="absolute bottom-3 right-4">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-xs">
              <MapPin size={12} className="text-veda-primary" />
              Kashi &amp; Sacred Shrines
            </span>
          </div>
        )}
      </div>

      {/* Card Body (matching YagyaServiceCard padding & hierarchy) */}
      <div className="flex flex-1 flex-col justify-between p-5 xl:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-veda-warning">
            {!showcase && (
              <>
                <span className="truncate">{service.pathType}</span>
                <span>&bull;</span>
              </>
            )}
            <span className="inline-flex items-center gap-1 text-veda-muted">
              <Clock size={12} className="text-veda-primary-hover" />
              About {service.estimatedRecitationHours} hrs
            </span>
          </div>

          <h3 className="mt-2.5 font-serif text-[21px] font-bold leading-snug text-veda-text line-clamp-2 transition-colors duration-300 group-hover:text-veda-primary-hover">
            {service.name}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-veda-muted line-clamp-2">
            {service.shortDescription || service.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {(service.availableFormats || []).slice(0, 2).map((fmt) => (
              <span
                key={fmt}
                className="rounded-md border border-veda-border bg-veda-surface-tint px-2.5 py-0.5 text-[12px] font-medium text-veda-text"
              >
                {formatBadge(fmt)}
              </span>
            ))}
          </div>

          {scholarsLabel && (
            <div className="mt-2.5 flex items-center gap-1.5 text-[13px] text-veda-muted">
              <Users size={13} className="shrink-0 text-veda-primary-hover" />
              <span>{scholarsLabel}</span>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2 items-center justify-between border-t border-veda-border pt-4">
          <div
            className={
              showcase ? "flex flex-col" : "flex items-baseline gap-1.5"
            }
          >
            <span className="text-[12px] font-medium text-veda-muted">
              {showcase ? "STARTING FROM" : "From"}
            </span>
            <span className="font-sans text-[19px] font-bold text-veda-text">
              ₹{service.startingPrice?.toLocaleString("en-IN")}
            </span>
          </div>

          <Link
            to={"/yagya-puja/path/" + service.slug}
            aria-label={"View Path: " + service.name}
            className="after:absolute after:inset-0 after:z-[1] focus:outline-none inline-flex items-center gap-1.5 rounded-full bg-veda-primary px-4 py-2 text-[13.5px] font-semibold text-veda-text transition-colors duration-200 group-hover:bg-veda-secondary"
          >
            <span>View Path</span>
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PathServiceCard;
