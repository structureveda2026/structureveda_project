import AboutArt from "../illustrations/AboutArt";
import useAstroImage from "../../hooks/useAstroImage";

/**
 * The arch-shaped picture in the About section: your photo (cropped into the
 * arch with a gold frame) or, when none is set, the built-in arch illustration.
 */
const AboutVisual = ({ image }) => {
  const { src, onError } = useAstroImage(image);

  if (!src) return <AboutArt />;

  return (
    <div className="h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[18px] border-[3px] border-[#c5a15d]/80 bg-[#101a35] p-[5px]">
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        draggable="false"
        onError={onError}
        className="h-full w-full rounded-t-[999px] rounded-b-[12px] object-cover"
      />
    </div>
  );
};

export default AboutVisual;