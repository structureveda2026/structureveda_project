/**
 * Small heading that sits above a section title.
 *
 * Replaces the old boxed "pill" label with a lighter, more editorial treatment:
 * thin gold rules with diamond ends around the English label, and the Sanskrit
 * line underneath in serif. No border, no background, so it never competes with
 * the section heading below it.
 *
 *   <SectionEyebrow sanskrit="पावन वैदिक संकलन">Where would you like to begin?</SectionEyebrow>
 *   <SectionEyebrow align="left">Upcoming Puja</SectionEyebrow>
 */
const Diamond = () => (
  <span aria-hidden="true" className="block h-[5px] w-[5px] shrink-0 rotate-45 bg-[#c98a2b]" />
);

const SectionEyebrow = ({ children, sanskrit, align = "center", className = "" }) => {
  const centered = align === "center";

  return (
    <div
      className={`mb-3 flex flex-col ${centered ? "items-center text-center" : "items-start text-left"} ${className}`}
    >
      <div className="flex max-w-full items-center gap-2.5 sm:gap-3">
        {centered ? (
          <span
            aria-hidden="true"
            className="h-px w-6 bg-gradient-to-r from-transparent to-[#c98a2b]/70 sm:w-14"
          />
        ) : null}
        <Diamond />
        <span className="text-[11px] font-bold uppercase leading-snug tracking-[0.24em] text-[#a8651a] sm:text-[11.5px] sm:tracking-[0.28em]">
          {children}
        </span>
        <Diamond />
        <span
          aria-hidden="true"
          className={`h-px bg-gradient-to-r from-[#c98a2b]/70 to-transparent ${centered ? "w-6 sm:w-14" : "w-10 sm:w-16"}`}
        />
      </div>

      {sanskrit ? (
        <span className="mt-1.5 font-serif text-[15px] font-semibold leading-snug text-[#945305] sm:text-[16px]">
          {sanskrit}
        </span>
      ) : null}
    </div>
  );
};

export default SectionEyebrow;