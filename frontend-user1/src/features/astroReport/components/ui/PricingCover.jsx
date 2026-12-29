import useAstroImage from "../../hooks/useAstroImage";

/**
 * Optional PDF cover mock-up shown beside the price. Renders nothing when no
 * image is set (data/astroReportImages.js → pricing.reportCover).
 */
const PricingCover = ({ image }) => {
  const { src, onError } = useAstroImage(image);
  if (!src) return null;

  return (
    <img
      src={src}
      alt="Cover of the Annual Astrology Report 2027 PDF"
      loading="lazy"
      decoding="async"
      draggable="false"
      onError={onError}
      className="ml-auto hidden aspect-[3/4] w-[96px] shrink-0 -rotate-3 rounded-md border border-[#c5a15d]/70 object-cover shadow-[0_14px_30px_rgba(0,0,0,0.45)] sm:block lg:w-[108px]"
    />
  );
};

export default PricingCover;