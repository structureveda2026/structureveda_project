import { useState } from "react";
import { ChevronDown } from "lucide-react";

const YagyaFaqSection = () => {
  const [openIndices, setOpenIndices] = useState([]);

  const faqs = [
    {
      question: "What is the difference between Puja and Yagya?",
      answer:
        "A Puja is a focused ritual involving prayers, stotram recitations, and direct deity archana, often completed in 1 to 3 hours. A Yagya is a multi-day ceremonial Vedic fire sacrifice centered around consecrated Agni, disciplined mantra commitments (anushthan), continuous ahutis (herbal offerings), and a dedicated team of Vedic Purohits working systematically across multiple days.",
    },
    {
      question: "How many days is a Yagya?",
      answer:
        "Duration depends upon the prescribed Shastric requirements of the specific Yagya. Standard Vedic Yagyas are arranged for 3, 5, 7, 9, or 11 days according to the target mantra count and seeker Sankalpa.",
    },
    {
      question: "How many hours per day?",
      answer:
        "A typical multi-day Yagya entails approximately 5 hours of dedicated ritual per day, including morning altar consecration, continuous mantra japa, havan ahutis, and evening mangal aarti.",
    },
    {
      question: "How many Pandits are required?",
      answer:
        "The number of Pandits depends on the selected Yagya, duration, and configured ritual requirements. For instance, a 3-day anushthan typically requires 3 to 5 Acharyas, while a 7 or 11-day Mahayagya requires 7 to 11 trained Vedic scholars.",
    },
    {
      question: "Can I choose the start date?",
      answer:
        "Yes. You can select your preferred auspicious start date during the configuration step, subject to priest team scheduling and astrological tithi coordination.",
    },
    {
      question: "Can I perform Yagya in Kashi?",
      answer:
        "Yes. Veda Structure coordinates selected Yagya ceremonies directly in Kashi (Varanasi) on sacred Ganga ghats and consecrated Yagya Shalas, whether you are attending in person or dedicating through remote Gotra Sankalpa.",
    },
    {
      question: "Can I book from outside India?",
      answer:
        "Yes. Devotees worldwide can arrange multi-day Yagyas remotely. Our priests invoke your exact Name, Gotra, Nakshatra, and family members during the daily Sankalpa, accompanied by video updates and dispatched energized prasad.",
    },
    {
      question: "Is Samagri included?",
      answer:
        "Applicable ceremonial wood (samidha), pure cow ghee, herbs, lotus seeds, and grains required for the prescribed Yagya are fully coordinated by Veda Structure. Exact inclusions are reviewed transparently prior to confirmation.",
    },
    {
      question: "Can my family participate?",
      answer:
        "Yes. Family members can be included in the formal Sankalpa. In-person ceremonies welcome family attendance, while remote arrangements invoke family members' names during the daily ritual dedications.",
    },
  ];

  const toggleAccordion = (idx) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  return (
    <section className="border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Section Header */}
        <div className="mx-auto max-w-[660px] text-center">

          <h2
            className="mt-3.5 font-serif text-[30px] font-semibold leading-[1.14] text-veda-text sm:text-[38px] lg:text-[42px]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Clear, honest answers regarding multi-day Yagya ceremonies, scheduling, duration, and Pandit requirements.
          </p>
        </div>

        {/* Two-Column Desktop / Single-Column Mobile Accordion Grid */}
        <div className="mt-10 grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:gap-6">
          {faqs.map((faq, idx) => {
            const isOpen = openIndices.includes(idx);
            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${isOpen
                  ? "border-[#C9A45C] bg-veda-surface shadow-[0_8px_24px_rgba(43,36,29,0.06)]"
                  : "border-veda-border bg-veda-surface/95 shadow-2xs hover:border-[#C9A45C]/80 hover:shadow-[0_4px_16px_rgba(43,36,29,0.04)]"
                  }`}
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(idx)}
                  className={`flex min-h-[72px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200 sm:px-6 ${isOpen ? "bg-[#FDF6E9]/70" : "hover:bg-veda-surface-tint/60"
                    } cursor-pointer`}
                  aria-expanded={isOpen}
                >
                  <span
                    className="font-serif text-[18px] font-semibold leading-snug text-veda-text sm:text-[18.5px]"
                    style={{ fontFamily: '"Cormorant Garamond", serif' }}
                  >
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${isOpen
                      ? "border-veda-primary/50 bg-[#FDE7B0]/60 text-[#8A4B08]"
                      : "border-veda-border bg-veda-surface-tint text-[#9A6310]"
                      }`}
                  >
                    <ChevronDown
                      size={17}
                      className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                        }`}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-veda-border/70 bg-veda-surface px-5 pb-5 pt-4 sm:px-6">
                    <p className="text-[14px] leading-[1.68] text-veda-muted">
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

export default YagyaFaqSection;
