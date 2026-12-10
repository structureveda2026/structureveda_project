import { useState } from "react";
import { ChevronDown } from "lucide-react";

const PujaFaqSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: "What is a Vedic Puja?",
      answer:
        "A Vedic Puja is a traditional ceremony rooted in the sacred shastras, performed by offering prayers, mantras, and sanctified materials (samagri) to invoke divine presence and dedicated blessings for personal or family wellbeing.",
    },
    {
      question: "How long does a Puja take?",
      answer:
        "Duration depends upon the specific Puja selected and its prescribed ritual requirements. Essential services typically take around 2 hours, detailed arrangements take 3 hours, and extended procedures or multi-priest anushthan take 5 hours or more.",
    },
    {
      question: "Can I choose the date?",
      answer:
        "Yes. Unlike event-based collective ceremonies with fixed calendar schedules, our Puja services allow you to request your preferred auspicious date, subject to operational coordination and priest availability.",
    },
    {
      question: "How many Pandits will perform my Puja?",
      answer:
        "The required Pandit team is coordinated according to the specific ritual vidhi. Standard pujas are conducted by a principal Acharya with supporting assistants, while complex anushthans involve multiple trained Purohits.",
    },
    {
      question: "Can I book from outside Varanasi?",
      answer:
        "Yes. Devotees worldwide can arrange remote Puja services. Your Name and Gotra are invoked during the primary Sankalpa by our priests on the holy banks of River Ganga or in consecrated temples, accompanied by completion updates and prasad delivery.",
    },
    {
      question: "Can my family members be included?",
      answer:
        "Yes. Family-oriented Pujas allow you to include the names, Gotra, and Nakshatra of your spouse, children, or parents within the formal Sankalpa so all members receive divine blessings.",
    },
    {
      question: "Is Puja Samagri included?",
      answer:
        "Applicable ritual materials according to your selected service are arranged by Veda Structure. Exact inclusions for your chosen variant and location are clearly presented before booking confirmation.",
    },
    {
      question: "Can I perform Puja in Kashi?",
      answer:
        "Yes. We coordinate selected Pujas directly at iconic locations in Kashi (Varanasi), including Dashashwamedh and Manikarnika Ghats or traditional mandirs, whether you are visiting physically or participating remotely.",
    },
  ];

  const toggleAccordion = (idx) => {
    setOpenIndex((current) => (current === idx ? -1 : idx));
  };

  return (
    <section
      id="puja-faqs"
      className="border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10 xl:px-12"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Section Header */}
        <div className="mb-10 text-center lg:mb-12">
          <h2 className="mt-2.5 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
            Frequently Asked{" "}
            <span className="text-veda-primary">Questions</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[620px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Clear, honest answers regarding our Vedic Puja services, scheduling,
            samagri, and Sankalpa arrangements.
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-5 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
            <span className="text-[12px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
          </div>
        </div>

        {/* Two-Column FAQ Grid */}
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const answerId = `puja-faq-answer-${idx}`;

            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-[16px] border border-veda-border bg-veda-surface shadow-2xs transition-colors duration-200 hover:border-veda-primary/60"
              >
                {/* FAQ Question */}
                <button
                  type="button"
                  onClick={() => toggleAccordion(idx)}
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors duration-200 hover:bg-veda-surface-tint/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-veda-focus sm:px-5"
                >
                  <span className="font-serif text-[16px] font-bold leading-snug text-veda-text sm:text-[16.5px]">
                    {faq.question}
                  </span>

                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-veda-primary transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* FAQ Answer */}
                {isOpen && (
                  <div
                    id={answerId}
                    className="border-t border-veda-border/60 px-4 pb-4 pt-3 sm:px-5"
                  >
                    <p className="text-[13.5px] leading-[1.75] text-veda-muted sm:text-[14px]">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PujaFaqSection;
