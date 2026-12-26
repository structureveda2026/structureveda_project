import useAstroImage from "../../hooks/useAstroImage";

/**
 * Optional photo/texture behind the hero (data/astroReportImages.js → hero.background).
 * Rendered softly under a navy overlay so the headline and CTAs stay readable.
 * Renders nothing when no image is set, so the hero is unchanged by default.
 */
const HeroBackdropImage = ({ image }) => {
  const { src, onError } = useAstroImage(image);
  if (!src) return null;

  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <img
        src={src}
        alt=""
        decoding="async"
        draggable="false"
        onError={onError}
        className="h-full w-full object-cover opacity-40"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1330]/75 via-[#101a35]/65 to-[#0c1530]/90" />
    </div>
  );
};

export default HeroBackdropImage;