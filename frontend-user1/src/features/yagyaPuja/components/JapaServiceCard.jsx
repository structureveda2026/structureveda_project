import {
  MapPin,
  ArrowRight,
  Clock,
  Users,
  Globe,
  CalendarDays,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getJapaFallbackImage } from "../../../services/japaCatalogueService";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";

export default function JapaServiceCard({ service }) {
  if (!service) return null;

  const fallbackImg = getJapaFallbackImage(service.slug);
  const handleImageError = (event) => {
    const image = event.currentTarget;
    if (image.getAttribute("src") !== fallbackImg) image.src = fallbackImg;
  };
  const price = Number(service.startingPrice);
  const description = service.shortDescription || service.description;
  const { minimumPandits, recommendedPandits } = service;

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[20px] border border-veda-border bg-veda-surface text-veda-text shadow-[0_4px_18px_rgba(43,36,29,0.06)] transition duration-300 hover:border-veda-primary hover:shadow-[0_12px_32px_rgba(252,163,18,0.14)] focus-within:ring-2 focus-within:ring-veda-focus motion-safe:hover:-translate-y-1">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-veda-surface-tint">
        <img
          src={service.image || fallbackImg}
          alt={service.name}
          onError={handleImageError}
          loading="lazy"
          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
        {service.featured && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-veda-secondary/50 bg-veda-text/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-veda-secondary">
            Featured Japa
          </span>
        )}
        <WishlistHeartButton
          itemType="japa"
          itemId={service.id}
          slug={service.slug}
          name={service.name}
          className="absolute right-4 top-4"
        />
        {(service.kashiAvailable || service.remoteAvailable) && (
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-4 gap-y-1 bg-gradient-to-t from-black/85 to-transparent px-5 pb-4 pt-10 text-xs font-semibold text-white">
            {service.kashiAvailable && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} className="text-veda-primary" />
                Kashi Kshetra
              </span>
            )}
            {service.remoteAvailable && (
              <span className="inline-flex items-center gap-1.5">
                <Globe size={15} className="text-veda-primary" />
                Remote
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 xl:px-6">
        <h3 className="font-serif text-[24px] font-bold leading-tight transition-colors group-hover:text-veda-primary-hover">
          <Link
            to={`/yagya-puja/japa/${service.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {service.name}
          </Link>
        </h3>
        {/* {service.mantra && (
          <p className="mt-3 line-clamp-1 border-l-2 border-veda-secondary pl-3 font-serif text-[16px] leading-7 text-veda-warning">
            {service.mantra}
          </p>
        )} */}
        {description && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-veda-muted">
            {description}
          </p>
        )}

        <div className="mt-auto pt-4">
          {(service.dailyHours ||
            service.completionWindow ||
            recommendedPandits > 0) && (
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-medium leading-5 text-veda-muted">
              {service.dailyHours && (
                <span className="flex items-start gap-2">
                  <Clock
                    size={15}
                    className="mt-0.5 shrink-0 text-veda-primary"
                  />
                  {service.dailyHours}
                </span>
              )}
              {service.completionWindow && (
                <span className="flex items-start gap-2">
                  <CalendarDays
                    size={15}
                    className="mt-0.5 shrink-0 text-veda-primary"
                  />
                  {service.completionWindow}
                </span>
              )}
              {recommendedPandits > 0 && (
                <span className="flex w-full items-center gap-2">
                  <Users size={15} className="shrink-0 text-veda-primary" />
                  {minimumPandits > 0 && minimumPandits < recommendedPandits
                    ? `${minimumPandits} to ${recommendedPandits} Vedic Purohits`
                    : `Recommended Purohits: ${recommendedPandits}`}
                </span>
              )}
            </div>
          )}
          {/* {counts.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-veda-muted">
                Japa counts
              </span>
              {counts.map((count) => (
                <span
                  key={count}
                  className="rounded-md border border-veda-border/80 bg-veda-surface-tint px-2 py-1 text-xs font-bold tabular-nums text-veda-warning"
                >
                  {formatCount(count)}
                </span>
              ))}
            </div>
          )} */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-veda-border pt-4">
            {Number.isFinite(price) && price > 0 && (
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-veda-muted">
                  Dakshina from
                </span>
                <div className="mt-0.5 text-[22px] font-bold leading-tight tabular-nums">
                  ₹{price.toLocaleString("en-IN")}
                </div>
              </div>
            )}
            <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-veda-primary px-5 py-2 text-[13px] font-bold transition-colors group-hover:bg-veda-primary-hover">
              View Japa{" "}
              <ArrowRight
                size={16}
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
