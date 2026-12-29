import { useState } from "react";

import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Reveal, PATH_EASE } from "./motion/PathMotion";

const CLIENT_FAQS = [
  {
    q: "What is Path or scripture recitation?",
    a: "In the Vedic tradition, Path involves the systematic reading or chanting of a selected scripture, Granth, or Stotra according to classical Sanskrit Swara, meter, and ritual procedure, initiated with a formal Sankalpa.",
  },
  {
    q: "Can a Path be performed over multiple days?",
    a: "Yes. Depending on the scripture's length, recitations can be arranged in a single session (such as Sundarkand), same-day extended sessions, or multi-day Parayans (such as 3-day Durga Saptashati or 9-day Ramcharitmanas Navah Parayan).",
  },
  {
    q: "Can I choose a specific scripture or Stotra?",
    a: "Yes. You can choose from our listed Path services or contact us with a custom scripture request.",
  },
  {
    q: "How many Vedic scholars participate in a Path?",
    a: "The number of Vedic scholars is configured based on the length of the scripture and the selected duration, and is clearly shown on each Path listing.",
  },
  {
    q: "Can I book a Path from outside Kashi or outside India?",
    a: "Yes. Devotees anywhere in the world can book a Path. Your personal Sankalpa (name, Gotra, and family details) is consecrated in Kashi on your behalf.",
  },
  {
    q: "Can family members be included in the Sankalpa?",
    a: "Yes. Names and Gotras of family members can be included in the opening Sankalpa when supported by the selected Path.",
  },
  {
    q: "Are Puja Samagri and Pothi arrangements included?",
    a: "Yes. Essential recitation items including the Granth, ghee lamp, sandalwood, akshat, and flowers are arranged as part of the Path.",
  },
  {
    q: "Is live viewing or recording included?",
    a: "Recording or live viewing is not guaranteed; if available it will be mentioned on the listing.",
  },
];

const PathFaqSection = ({ faqs = CLIENT_FAQS, landing = false }) => {
  const [openIndex, setOpenIndex] = useState(null);
  const shouldReduce = useReducedMotion();

  const toggleFaq = (index) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <section
      className={`border-b border-veda-border px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12 ${landing ? "bg-veda-surface-tint" : "bg-white"}`}
    >
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div
            className={
              landing ? "mx-auto max-w-[760px] text-center" : "max-w-[680px]"
            }
          >
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-veda-warning">
              HELP &amp; GUIDANCE
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
              {landing ? (
                <>
                  Frequently Asked{" "}
                  <span className="text-veda-primary">Questions</span>
                </>
              ) : (
                "Frequently Asked Questions"
              )}
            </h2>
            {landing && (
              <div
                aria-hidden="true"
                className="mx-auto mt-4 h-px w-28 bg-veda-border"
              >
                <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-veda-primary" />
              </div>
            )}
          </div>
        </Reveal>

        {/* Responsive 2-Column Desktop / 1-Column Mobile Accordion */}
        <Reveal delay={0.08}>
          <div
            className={
              landing
                ? "mt-10 grid items-start gap-4 md:grid-cols-2 lg:gap-6 [&_button]:font-serif [&_button]:text-[18px]"
                : "mt-8 grid grid-cols-1 items-start gap-4 lg:grid-cols-2"
            }
          >
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const faqId = `path-faq-ans-${index}`;
              const btnId = `path-faq-btn-${index}`;

              return (
                <div
                  key={faq.q}
                  className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
                    isOpen
                      ? "border-veda-primary shadow-sm"
                      : "border-veda-border/80 hover:border-veda-secondary"
                  }`}
                >
                  <button
                    type="button"
                    id={btnId}
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? faqId : undefined}
                    onClick={() => toggleFaq(index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-sans text-[15px] sm:text-[16px] font-semibold text-veda-text transition-colors hover:bg-veda-surface-tint/50 focus:outline-none focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-veda-primary cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{
                        duration: shouldReduce ? 0 : 0.25,
                        ease: PATH_EASE,
                      }}
                      className="grid size-8 shrink-0 place-items-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-warning"
                    >
                      <ChevronDown size={18} />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={faqId}
                        role="region"
                        aria-labelledby={btnId}
                        initial={
                          shouldReduce ? false : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          shouldReduce
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={{
                          duration: shouldReduce ? 0 : 0.28,
                          ease: PATH_EASE,
                        }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-veda-border/50 px-5 pb-5 pt-3 text-[15px] leading-relaxed text-veda-muted">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default PathFaqSection;
