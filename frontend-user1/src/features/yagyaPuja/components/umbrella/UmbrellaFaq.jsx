import { useState } from "react";
import { Sparkles, ChevronDown } from "lucide-react";

/**
 * SECTION 13: FAQ
 * Responsive two-column FAQ accordion.
 * All questions are closed by default.
 */
const UmbrellaFaq = () => {
  const [openItems, setOpenItems] = useState([]);

  const faqs = [
    {
      question: "Can I book a Puja from outside India?",
      answer:
        "Yes. Devotees living in the USA, UK, Canada, Australia, UAE, and worldwide frequently book rituals through Veda Structure. You can specify your family gotra and intentions online, receive personal video recordings of your specific Gotra Sankalp, and have energized holy prasad dispatched to your international address where postal regulations permit.",
    },
    {
      question: "Can I perform a Puja in Kashi?",
      answer:
        "Yes. We facilitate rituals directly on sacred Ganga ghats and consecrated Varanasi kshetras. You can either attend in-person with our designated local Acharya team, or participate remotely through personalized live Sankalp coordination.",
    },
    {
      question: "What rituals are available?",
      answer:
        "Our ecosystem provides six core ritual streams: daily and special Pujas, multi-day ceremonial Yagyas, disciplined Japa chanting anushthans, complete scriptural Path recitations, purifying Homa/Havan fire ceremonies, and specialized Kashi Kshetra rituals.",
    },
    {
      question: "Can my family members participate?",
      answer:
        "Yes. During the booking and Sankalp coordination phase, you can provide the full names, gotras, and nakshatras of your family members so that the merit and protective blessings of the ceremony are explicitly invoked for all of them.",
    },
    {
      question: "How does Sankalp work?",
      answer:
        "A Sankalp is the solemn Vedic vow defining the devotee's spiritual intention, ancestral gotra, geographical location, and date according to the Hindu Panchang. The presiding Acharya invokes this sacred dedication before commencing the ritual, establishing your direct spiritual connection to the ceremony.",
    },
    {
      question: "How does the booking process work?",
      answer:
        "You select your required ritual, choose your preferred timing and attendance mode (in-person or remote), enter your gotra and prayer intention details, and review the transparent service deliverables. Our team then assigns qualified Vedic scholars and arranges all pure Shastric samagri.",
    },
    {
      question: "What is the difference between Puja and Yagya?",
      answer:
        "A Puja is typically a deity-centered worship involving abhishekam, archana, and offerings (usually 2 to 5 hours). A Yagya is an extensive sacred fire ceremony (Havan) involving specialized Kundas, multiple priests chanting Vedic Samhitas, and thousands of herbal ahutis, often structured over several hours or multiple consecutive days.",
    },
    {
      question: "Can I choose a specific ritual based on my purpose?",
      answer:
        "Yes. Our platform organizes rituals by life intentions, including marriage and relationship harmony, wealth and business prosperity, home purification, planetary balance (Graha Shanti), protection, education, and spiritual practice.",
    },
  ];

  const toggleFaq = (idx) => {
    setOpenItems((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  return (
    <section className="relative border-b border-veda-border bg-veda-surface-tint px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 xl:px-12">
      <div className="mx-auto max-w-[1280px]">
        <div className="mx-auto max-w-[1050px]">
          {/* Section Header */}
          <div className="text-center">
            <h2 className="mt-2 font-serif text-[26px] font-semibold leading-tight text-veda-text sm:text-[32px] lg:text-[36px]">
              Common Inquiries About{" "}
              <span className="text-veda-primary">Vedic Ceremonies</span>
            </h2>

            <p className="mx-auto mt-2 max-w-[620px] font-sans text-[13px] leading-relaxed text-veda-muted sm:text-[14px]">
              Understand how our rituals are organized, how your family Sankalp
              is taken, and what deliverables you receive.
            </p>

            <div
              aria-hidden="true"
              className="mx-auto mt-4 flex items-center justify-center gap-2 text-veda-primary/70"
            >
              <span className="h-px w-9 bg-veda-primary/40 sm:w-12" />
              <span className="text-[11px]">✦</span>
              <span className="h-px w-9 bg-veda-primary/40 sm:w-12" />
            </div>
          </div>

          {/* Two Column FAQ Grid */}
          <div className="mt-8 grid grid-cols-1 items-start gap-3 sm:grid-cols-2 sm:gap-4">
            {faqs.map((faq, idx) => {
              const isOpen = openItems.includes(idx);
              const buttonId = `umbrella-faq-btn-${idx}`;
              const panelId = `umbrella-faq-panel-${idx}`;

              return (
                <div
                  key={faq.question}
                  className={`overflow-hidden rounded-xl border bg-veda-surface transition-all duration-200 ${
                    isOpen
                      ? "border-veda-primary shadow-[0_5px_16px_rgba(252,163,18,0.09)]"
                      : "border-veda-border shadow-[0_2px_8px_rgba(43,36,29,0.03)]"
                  }`}
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left sm:px-5"
                  >
                    <span className="font-serif text-[16px] font-semibold leading-snug text-veda-text sm:text-[17px]">
                      {faq.question}
                    </span>

                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? "rotate-180 border-veda-primary bg-veda-primary text-veda-text"
                          : "border-veda-border bg-veda-surface-tint text-veda-primary-hover"
                      }`}
                    >
                      <ChevronDown size={16} />
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-veda-border/70 px-4 pb-4 pt-3 font-sans text-[13px] leading-[1.7] text-veda-muted sm:px-5"
                    >
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default UmbrellaFaq;
