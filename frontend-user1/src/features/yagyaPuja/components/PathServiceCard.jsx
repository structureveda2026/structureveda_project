import { MapPin, ArrowRight, Clock, Users } from "lucide-react";
import { Link } from "react-router-dom";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";
import { HoverCard, PathImage } from "./motion/PathMotion";

const formatBadge = (fmt) => {
  if (fmt === "single_session") return "Single Session";
  if (fmt === "same_day") return "Same-Day";
  if (fmt === "multi_day") return "Multi-Day";
  if (fmt === "custom_request") return "Custom";
  return fmt;
};

const formatScholarsLabel = (min, rec) => {
  const minNum = Number(min) || 0;
  const recNum = Number(rec) || minNum;
  if (!minNum && !recNum) return null;
  if (minNum === recNum || !minNum) return `${recNum} Vedic scholars`;
  return `${minNum}–${recNum} Vedic scholars`;
};

const PathServiceCard = ({ service }) => {
  if (!service) return null;

  const scholarsLabel = formatScholarsLabel(
    service.minimumPandits,
    service.recommendedPandits
  );

  return (
    <HoverCard className="relative flex h-full flex-col justify-between overflow-hidden">
      <Link
        to={`/yagya-puja/path/${service.slug}`}
        className="flex h-full flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA312] cursor-pointer"
      >
        {/* Top 4:3 Image Frame */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-[#FFF8EB]">
          <PathImage
            src={service.image}
            alt={service.imageAlt || service.name}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.04]"
            loading="lazy"
          />
          <WishlistHeartButton
            itemType="path"
            itemId={service.id}
            slug={service.slug}
            name={service.name}
            className="absolute right-3 top-3 z-10"
          />
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[12px] font-semibold text-[#B45309]">
              <span className="truncate">{service.pathType}</span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[#685C4F]">
                <Clock size={12} className="text-[#B45309]" />
                About {service.estimatedRecitationHours} hrs
              </span>
            </div>

            <h3 className="mt-1.5 font-sans text-[18px] font-semibold leading-snug text-[#2B241D] line-clamp-2 transition-colors duration-200 group-hover:text-[#B45309]">
              {service.name}
            </h3>

            <p className="mt-1 text-[14px] leading-snug text-[#685C4F] line-clamp-2">
              {service.shortDescription || service.description}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {(service.availableFormats || []).slice(0, 2).map((fmt) => (
                <span
                  key={fmt}
                  className="rounded-md border border-[#F1E4CC] bg-[#FFF8EB] px-2 py-0.5 text-[12px] font-medium text-[#2B241D]"
                >
                  {formatBadge(fmt)}
                </span>
              ))}
              {service.kashiAvailable && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#F1E4CC] bg-white px-2 py-0.5 text-[12px] font-medium text-[#685C4F]">
                  <MapPin size={11} className="text-[#B45309]" />
                  Kashi
                </span>
              )}
            </div>

            {scholarsLabel && (
              <div className="mt-2 flex items-center gap-1.5 text-[14px] text-[#685C4F]">
                <Users size={13} className="text-[#B45309] shrink-0" />
                <span>{scholarsLabel}</span>
              </div>
            )}
          </div>

          <div className="mt-3.5 flex items-center justify-between border-t border-[#F1E4CC] pt-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[12px] font-medium text-[#685C4F]">
                From
              </span>
              <span className="font-sans text-[18px] font-bold text-[#2B241D]">
                ₹{service.startingPrice?.toLocaleString("en-IN")}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCA312] px-3.5 py-1.5 text-[14px] font-semibold text-[#2B241D] transition-colors duration-200 group-hover:bg-[#E9950B]">
              <span>View Path</span>
              <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </HoverCard>
  );
};

export default PathServiceCard;
