import { ClipboardList, MailCheck, ShoppingBag } from "lucide-react";

import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import KundaliIcon from "../ui/KundaliIcon";
import {
  HOW_IT_WORKS_CONTENT,
  HOW_IT_WORKS_STEPS,
} from "../../data/astroReportSections";

const STEP_ICONS = {
  order: ShoppingBag,
  details: ClipboardList,
  analysis: KundaliIcon,
  receive: MailCheck,
};

const HowItWorksSection = () => (
  <section
    aria-labelledby="ar-how-heading"
    className="relative overflow-hidden bg-[#f7f3e9] pb-20 pt-12 sm:pb-24 sm:pt-16 lg:pb-32 lg:pt-20"
  >
    <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
      <Reveal>
        <SectionHeading
          id="ar-how-heading"
          eyebrow={HOW_IT_WORKS_CONTENT.eyebrow}
          title={HOW_IT_WORKS_CONTENT.heading}
        />
      </Reveal>

      <ol className="mt-16 grid gap-0 lg:mt-20 lg:grid-cols-4 lg:gap-x-8">
        {HOW_IT_WORKS_STEPS.map((step, index) => {
          const Icon = STEP_ICONS[step.id];
          const isLast = index === HOW_IT_WORKS_STEPS.length - 1;

          return (
            <li
              key={step.id}
              className="relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:items-center lg:gap-0 lg:pb-0 lg:text-center"
            >
              {/* Connector: vertical on mobile, horizontal on desktop */}
              {!isLast && (
                <>
                  <span
                    className="absolute left-[31px] top-16 h-[calc(100%-3rem)] w-px bg-gradient-to-b from-[#c5a15d] to-[#c5a15d]/30 lg:hidden"
                    aria-hidden="true"
                  />
                  <span
                    className="absolute left-1/2 top-[31px] hidden h-px w-[calc(100%+2rem)] bg-gradient-to-r from-[#c5a15d] via-[#c5a15d]/60 to-[#c5a15d]/30 lg:block"
                    aria-hidden="true"
                  />
                </>
              )}

              <Reveal delay={index * 120} className="relative z-10 shrink-0">
                <span className="relative grid h-16 w-16 place-items-center rounded-full border border-[#c5a15d] bg-[#101a35] text-[#e6cc93] shadow-[0_10px_28px_rgba(16,26,53,0.28),0_0_0_6px_#f7f3e9]">
                  <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
                  <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-[#f1ddaa] to-[#c5a15d] text-[11px] font-bold text-[#101a35]">
                    {index + 1}
                  </span>
                </span>
              </Reveal>

              <Reveal delay={index * 120 + 80} className="lg:mt-7">
                {/* <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#a8843f]">
                  Step {String(index + 1).padStart(2, "0")}
                </p> */}
                <h3 className="ar-heading mt-2 text-[1.35rem] leading-snug text-[#101a35]">
                  {step.title}
                </h3>
                <p className="mt-2.5 max-w-[19rem] text-[14.5px] leading-[1.75] text-[#101a35]/68 lg:mx-auto">
                  {step.description}
                </p>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  </section>
);

export default HowItWorksSection;