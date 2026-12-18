import { ArrowRight } from "lucide-react";

const BASE =
  "group relative inline-flex w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 py-4 text-[12.5px] font-bold uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e6cc93] sm:w-auto sm:px-8 sm:text-[13px]";

const VARIANTS = {
  primary:
    "veda-shimmer-wrap ar-gold-surface border border-[#f1ddaa]/70 text-[#101a35] shadow-[0_10px_34px_rgba(197,161,93,0.38)] hover:-translate-y-0.5 hover:shadow-[0_16px_44px_rgba(197,161,93,0.52)] active:translate-y-0 active:scale-[0.98]",
  secondary:
    "border border-[#c5a15d]/60 bg-white/[0.04] text-[#f7f3e9] backdrop-blur-sm hover:-translate-y-0.5 hover:border-[#e6cc93] hover:bg-[#c5a15d]/15 hover:text-white active:translate-y-0 active:scale-[0.98]",
};

/**
 * Premium CTA button for the astrology report page.
 * `variant="primary"` is the solid antique-gold button, `"secondary"` the outlined one.
 */
const AstroButton = ({
  variant = "primary",
  children,
  onClick,
  showArrow = false,
  className = "",
  ...rest
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`${BASE} ${VARIANTS[variant]} ${className}`}
    {...rest}
  >
    <span className="relative z-10">{children}</span>
    {showArrow && (
      <ArrowRight
        size={16}
        strokeWidth={2.4}
        className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
        aria-hidden="true"
      />
    )}
  </button>
);

export default AstroButton;