import { Check, CalendarCheck, Infinity as InfinityIcon } from "lucide-react";
import { Link } from "react-router-dom";

import AstroButton from "../ui/AstroButton";
import KundaliIcon from "../ui/KundaliIcon";
import Reveal from "../ui/Reveal";
import PricingCover from "../ui/PricingCover";
import SectionHeading from "../ui/SectionHeading";
import {
  PRICING_CONTENT,
  PRICING_INCLUDES,
} from "../../data/astroReportBooking";
import { ASTRO_REPORT_IMAGES } from "../../data/astroReportImages";
import { REPORT_PRODUCT, SECTION_IDS } from "../../data/astroReportContent";
import { useBookingModal } from "../../hooks/useBookingModal";
import { useReportPrice } from "../../hooks/useReportPrice";

const BADGE_ICONS = [InfinityIcon, CalendarCheck];

const PricingSection = () => {
  const price = useReportPrice();
  const { openBooking } = useBookingModal();

  return (
  <section
    id={SECTION_IDS.booking}
    aria-labelledby="ar-pricing-heading"
    className="relative scroll-mt-28 overflow-hidden bg-[#f7f3e9] pb-24 pt-10 sm:pb-28 sm:pt-14 lg:pb-36 lg:pt-16"
  >
    <div className="relative mx-auto max-w-[1100px] px-5 sm:px-8 lg:px-12">
      <Reveal>
        <SectionHeading
          id="ar-pricing-heading"
          eyebrow={PRICING_CONTENT.eyebrow}
          title={PRICING_CONTENT.heading}
        />
      </Reveal>

      <Reveal delay={100} className="mt-14 lg:mt-16">
        <article className="overflow-hidden rounded-[30px] bg-gradient-to-br from-[#f1ddaa] via-[#c5a15d] to-[#a8843f] p-[1.5px] shadow-[0_40px_90px_rgba(16,26,53,0.28)]">
          <div className="grid overflow-hidden rounded-[29px] bg-[#fffdf8] lg:grid-cols-[1fr_1.05fr]">
            {/* Product panel */}
            <div className="ar-hero-bg relative isolate overflow-hidden p-8 text-[#f7f3e9] sm:p-11">
              <KundaliIcon
                size={300}
                strokeWidth={0.5}
                className="pointer-events-none absolute -bottom-16 -right-16 text-[#c5a15d]/[0.12]"
              />

              <p className="relative inline-flex items-center gap-2 rounded-2xl border border-[#c5a15d]/50 bg-[#c5a15d]/10 px-3.5 py-1.5 text-[10.5px] leading-snug sm:rounded-full font-semibold uppercase tracking-[0.2em] text-[#e6cc93]">
                {PRICING_CONTENT.type}
              </p>

              <h3 className="ar-heading relative mt-6 text-[1.7rem] leading-[1.2] text-white sm:text-[2rem]">
                {REPORT_PRODUCT.name}
              </h3>

              <div className="relative mt-7 flex items-end gap-3">
                <p
                  className="ar-heading ar-gold-text text-[4.2rem] font-bold leading-none sm:text-[5rem]"
                  aria-label={`Price: ${price.amount} Indian rupees`}
                >
                  {price.display}
                </p>
                {price.listDisplay && (
                  <p className="pb-2 text-[15px] text-[#f7f3e9]/55">
                    {price.offer && <span className="block text-[12px] text-[#e6cc93]">{price.offer}</span>}
                    <s>{price.listDisplay}</s>
                  </p>
                )}
                <p className="pb-2 text-[13px] font-semibold uppercase tracking-[0.2em] text-[#e6cc93]">
                  {PRICING_CONTENT.currencyLabel}
                </p>
                <PricingCover image={ASTRO_REPORT_IMAGES.pricing.reportCover} />
              </div>

              <ul className="relative mt-6 flex flex-wrap gap-2.5">
                {PRICING_CONTENT.badges.map((badge, index) => {
                  const Icon = BADGE_ICONS[index % BADGE_ICONS.length];
                  return (
                    <li
                      key={badge}
                      className="inline-flex items-center gap-2 rounded-full border border-[#c5a15d]/45 bg-white/[0.06] px-3.5 py-2 text-[12.5px] font-semibold text-[#f7f3e9]"
                    >
                      <Icon size={14} className="text-[#e6cc93]" aria-hidden="true" />
                      {badge}
                    </li>
                  );
                })}
              </ul>

              <p className="relative mt-6 max-w-[26rem] text-[14px] leading-[1.75] text-[#f7f3e9]/70">
                {PRICING_CONTENT.deliveryNote}
              </p>

              <AstroButton
                variant="primary"
                showArrow
                onClick={openBooking}
                className="relative mt-9"
              >
                {`GET YOUR REPORT – ${price.display}`}
              </AstroButton>

              <Link
                to="/astro-report/sample"
                className="relative mt-5 inline-flex min-h-[44px] items-center text-[13.5px] font-semibold text-[#a8843f] underline decoration-[#c5a15d]/50 underline-offset-4 transition hover:text-[#101a35]"
              >
                See a sample report first →
              </Link>
            </div>

            {/* Included list */}
            <div className="p-8 sm:p-11">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#a8843f]">
                {PRICING_CONTENT.includesHeading}
              </p>
              <ul className="mt-6 space-y-4">
                {PRICING_INCLUDES.map((item) => (
                  <li key={item} className="flex items-start gap-3.5">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#101a35] text-[#e6cc93]">
                      <Check size={13} strokeWidth={2.8} aria-hidden="true" />
                    </span>
                    <span className="text-[15px] leading-[1.6] text-[#101a35]">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </Reveal>
    </div>
  </section>
  );
};

export default PricingSection;