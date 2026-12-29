import useAstroImage from "../../hooks/useAstroImage";

/**
 * The picture area of a card. Shows the configured image full-bleed (with a soft
 * dark gradient so overlaid text stays readable), or the built-in line
 * illustration when no image is set / the image fails to load.
 */
const CardArt = ({ image, Art, innerClassName = "px-5 py-3" }) => {
  const { src, onError } = useAstroImage(image);

  if (src) {
    return (
      <>
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={onError}
          className="ar-art-photo absolute inset-0 h-full w-full object-cover"
        />
        <span
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c1530]/45 via-transparent to-[#0c1530]/35"
          aria-hidden="true"
        />
      </>
    );
  }

  return (
    <div className={`ar-art-inner absolute inset-0 ${innerClassName}`}>
      <Art />
    </div>
  );
};

export default CardArt;