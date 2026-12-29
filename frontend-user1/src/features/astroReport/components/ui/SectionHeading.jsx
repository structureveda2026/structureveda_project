/**
 * Shared section header: eyebrow label, Playfair heading and gold rule.
 * `tone="dark"` is for navy backgrounds, `tone="light"` for ivory.
 */
const SectionHeading = ({
  eyebrow,
  title,
  align = "center",
  tone = "light",
  id,
}) => {
  const isCenter = align === "center";
  const dark = tone === "dark";

  return (
    <div className={isCenter ? "mx-auto max-w-[44rem] text-center" : "max-w-[40rem]"}>
      {/* <div
        className={`inline-flex items-center gap-3 ${isCenter ? "justify-center" : ""}`}
      >
        <span className="block h-px w-8 bg-gradient-to-r from-transparent to-[#c5a15d]" aria-hidden="true" />
        <p
          className={`text-[11px] font-semibold uppercase tracking-[0.26em] sm:text-[11.5px] ${
            dark ? "text-[#e6cc93]" : "text-[#a8843f]"
          }`}
        >
          {eyebrow}
        </p>
        <span
          className={`block h-px w-8 bg-gradient-to-l from-transparent to-[#c5a15d] ${isCenter ? "" : "sm:hidden"}`}
          aria-hidden="true"
        />
      </div> */}

      <h2
        id={id}
        className={`ar-heading mt-5 text-balance text-[2rem] leading-[1.12] sm:text-[2.6rem] lg:text-[3rem] ${
          dark ? "text-white" : "text-[#101a35]"
        }`}
      >
        {title}
      </h2>

      <div
        className={`mt-6 flex items-center gap-3 ${isCenter ? "justify-center" : ""}`}
        aria-hidden="true"
      >
        <span className="h-px w-12 bg-gradient-to-r from-[#c5a15d] to-transparent" />
        <span className="block h-2 w-2 rotate-45 bg-[#c5a15d]" />
        <span className="h-px w-12 bg-gradient-to-l from-[#c5a15d] to-transparent" />
      </div>
    </div>
  );
};

export default SectionHeading;