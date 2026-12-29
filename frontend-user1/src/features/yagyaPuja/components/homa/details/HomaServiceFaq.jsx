import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

export default function HomaServiceFaq({ name, serviceFaqs }) {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  return (
    <section
      className="py-14 sm:py-18 bg-veda-surface-tint border-b border-veda-border"
      id="ceremony-faqs"
      style={{ scrollMarginTop: 210 }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-veda-warning block mb-2">
            CEREMONY QUESTIONS &amp; ANSWERS
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-veda-text font-bold">
            Frequently Asked{" "}
            <span className="text-veda-primary">Questions</span>
          </h2>
          <p className="text-sm text-veda-muted mt-2 leading-relaxed">
            Common questions about {name} and participation.
          </p>
        </div>

        <div className="mx-auto grid max-w-4xl gap-4">
          {serviceFaqs.map((faq, idx) => {
            const qText = faq.question || faq.q || "";
            const aText = faq.answer || faq.a || "";
            const isOpen = openFaqIndex === idx;

            return (
              <div
                key={idx}
                className="rounded-[18px] border border-veda-border bg-veda-surface overflow-hidden transition-all shadow-2xs hover:border-veda-primary"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left cursor-pointer gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif text-lg sm:text-xl font-bold text-veda-text leading-snug">
                    {qText}
                  </span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-veda-warning">
                    {isOpen ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-[15px] leading-7 text-veda-muted border-t border-veda-border pt-3">
                    {aText}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
