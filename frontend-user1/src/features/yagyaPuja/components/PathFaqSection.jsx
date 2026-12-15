import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ArrowRight } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Reveal, PATH_EASE } from "./motion/PathMotion";

const CLIENT_FAQS = [
  {
    q: "What is Path or sacred recitation?",
    a: "In the Vedic tradition, Path involves the systematic reading or chanting of a selected sacred scripture, Granth, or Stotra according to classical Sanskrit Swara, meter, and ritual procedure, initiated with a formal Sankalpa.",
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
    a: "Yes. Essential recitation items including the sacred Granth, ghee lamp, sandalwood, akshat, and flowers are arranged as part of the Path.",
  },
  {
    q: "Is live viewing or recording included?",
    a: "Recording or live viewing is not guaranteed; if available it will be mentioned on the listing.",
  },
];

const PathFaqSection = ({ faqs = CLIENT_FAQS, showCustomStrip = true }) => {
  const [openIndex, setOpenIndex] = useState(0);
  const shouldReduce = useReducedMotion();

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="border-b border-[#F1E4CC] bg-white px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-[920px]">
        <Reveal>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
              QUESTIONS &amp; ANSWERS
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
              Frequently Asked Questions
            </h2>
          </div>
        </Reveal>

        {/* Framer-Motion Accordion */}
        <Reveal delay={0.08}>
          <div className="mt-8 divide-y divide-[#F1E4CC] rounded-2xl border border-[#F1E4CC] bg-white shadow-sm">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const faqId = `path-faq-ans-${index}`;
              const btnId = `path-faq-btn-${index}`;

              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    id={btnId}
                    aria-expanded={isOpen}
                    aria-controls={faqId}
                    onClick={() => toggleFaq(index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-sans text-[16px] font-semibold text-[#2B241D] transition-colors hover:bg-[#FFF8EB]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA312] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: shouldReduce ? 0 : 0.25, ease: PATH_EASE }}
                      className="shrink-0 text-[#B45309]"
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
                        initial={shouldReduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={shouldReduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: shouldReduce ? 0 : 0.28, ease: PATH_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 text-[16px] leading-relaxed text-[#685C4F]">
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

        {/* Slim Request Custom Path Strip */}
        {showCustomStrip && (
          <Reveal delay={0.12}>
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB] px-6 py-4 sm:flex-row sm:items-center">
              <p className="font-sans text-[16px] font-medium text-[#2B241D]">
                Have a specific Path in mind?
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#FCA312] px-5 py-2.5 text-[14px] font-semibold text-[#2B241D] transition-colors duration-200 hover:bg-[#E9950B]"
              >
                <span>Request Custom Path</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
};

export default PathFaqSection;
