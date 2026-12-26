import useAstroImage from "../../hooks/useAstroImage";

/**
 * One sample report page.
 *
 * - With a working `item.image`: shows the real image.
 * - Without one (or if it fails to load): shows a clearly-labelled placeholder
 *   (illustration + category), never a fabricated report page.
 *
 * `fit="cover"` suits thumbnails; `fit="contain"` suits the lightbox.
 */
const SamplePageFrame = ({ item, Art, fit = "cover", large = false }) => {
  const { src, onError } = useAstroImage(item.image);

  if (src) {
    return (
      <img
        src={src}
        alt={item.alt}
        loading="lazy"
        decoding="async"
        draggable="false"
        onError={onError}
        className={`h-full w-full bg-white ${
          fit === "contain" ? "object-contain" : "object-cover object-top"
        }`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`${item.title} — sample page image to be added`}
      className="relative flex h-full w-full flex-col items-center justify-between bg-[#fbf8f0] p-5 sm:p-6"
    >
      <div className="pointer-events-none absolute inset-3 rounded-lg border border-dashed border-[#c5a15d]/55" aria-hidden="true" />

      <p className="relative px-8 text-center text-[9px] font-semibold uppercase leading-relaxed tracking-[0.24em] text-[#a8843f]">
        Veda Structure · Annual Report 2027
      </p>

      <div className="relative my-4 w-full max-w-[78%] overflow-hidden rounded-xl bg-gradient-to-b from-[#111d3d] to-[#0c1530] p-3 text-[#e6cc93]">
        <div className="aspect-[200/140] w-full">{Art ? <Art /> : null}</div>
      </div>

      <div className="relative text-center">
        <p
          className={`ar-heading leading-snug text-[#101a35] ${
            large ? "text-[1.6rem]" : "text-[1.1rem] sm:text-[1.2rem]"
          }`}
        >
          {item.title}
        </p>
        <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#101a35]/45">
          Sample page image to be added
        </p>
      </div>
    </div>
  );
};

export default SamplePageFrame;