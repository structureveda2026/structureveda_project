import { useState } from "react";
import { ChevronDown, HelpCircle, ArrowRight, Sparkles, MessageSquare } from "lucide-react";

const JAPA_FAQS = [
  {
    q: "What is Mantra Japa and how does it differ from a standard Puja?",
    a: "While a Puja consists primarily of ritual offerings (Upacharas) to deities, Mantra Japa is a disciplined meditation practice involving the rhythmic, focused recitation of sacred Vedic or Tantric shlokas for a fixed count (Anushthan), generating concentrated spiritual resonance for the devotee's specific Sankalpa.",
  },
  {
    q: "Which Japa recitation counts are available?",
    a: "Standard Anushthan tiers supported across our services include 11,000 (Laghu Japa), 21,000 (Madhyama), 51,000 (Maha Japa), and 1,25,000 (Vedic Purascharana). Note that available counts are tailored to the specific Shastric rules of each individual deity mantra.",
  },
  {
    q: "How is the completion duration determined?",
    a: "Duration is mathematically governed by Shastric recitation quotas: typically 2,000 to 2,500 recitations per Pandit per day across a 4-hour chanting session. Dividing the total count by the squad's daily chanting capacity yields the required number of days.",
  },
  {
    q: "How many Pandits are required for a Japa Anushthan?",
    a: "Depending on the total count and complexity of the mantra Chandas, team sizes range from a minimum of 2 Purohits (for 11k counts) up to 11 senior Vedic scholars for a 1,25,000 Purascharana ceremony.",
  },
  {
    q: "Can Mantra Japa be performed remotely on my behalf?",
    a: "Yes. In the Remote Sankalpa mode, the Purohits recite your specific Gotra, Janma Nakshatra, and intention at the beginning of each session on your behalf, with the same spiritual efficacy as in-person presence.",
  },
  {
    q: "Is Kashi Kshetra Japa available?",
    a: "Yes. All canonical Japa ceremonies offer the option to be arranged directly in Varanasi (Kashi) at sanctified temple mandaps along the sacred Ganga kshetra by verified Gurukul Acharyas.",
  },
  {
    q: "What Prasad and consecrated items are included?",
    a: "Upon completion, the rosary (Mala) energized during recitation, consecrated protective Raksha Sutra thread, and sanctum-touched dry Prasad (Vibhuti, Kumkum, Akshat) are carefully packaged and couriered to your mailing address.",
  },
  {
    q: "Can I request a custom Japa count or rare Vedic mantra?",
    a: "Yes. If your family tradition or Jyotish consultation recommends a specific unlisted mantra or custom recitation count, our Vedic coordination team can arrange a tailored Anushthan.",
  },
];

/**
 * Section 08: FAQs & Final Restrained Booking CTA
 * Consolidates scriptural FAQs and conversion banner in the warm ivory design system.
 */
const JapaFAQAndCTA = ({ onExploreClick, onCustomClick }) => {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleFaq = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  return (
    <section className="border-b border-veda-border bg-veda-surface-tint py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="text-center max-w-[700px] mx-auto">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-warning">
            <HelpCircle size={12} className="text-veda-primary-hover" />
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="mt-3 font-serif text-[28px] sm:text-[34px] font-bold text-veda-text">
            Questions About Vedic Mantra Japa
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-veda-muted">
            Everything you need to know about counts, duration, Pandit qualifications, and Prasad delivery.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="mt-10 mx-auto max-w-[840px] space-y-3">
          {JAPA_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-veda-border bg-veda-surface transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="flex w-full items-center justify-between p-5 text-left transition-colors hover:bg-veda-surface-tint/60 cursor-pointer"
                >
                  <span className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text pr-4">
                    {faq.q}
                  </span>
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ${
                      isOpen
                        ? "rotate-180 bg-veda-primary text-veda-text"
                        : "bg-veda-surface-tint text-veda-warning"
                    }`}
                  >
                    <ChevronDown size={15} />
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-veda-border bg-veda-surface-tint/60 p-5 pt-4 text-[13.5px] leading-relaxed text-veda-muted">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Final Conversion Banner (Restrained Warm Palette) */}
        <div className="mt-16 mx-auto max-w-[960px] overflow-hidden rounded-[26px] border border-veda-border bg-veda-surface p-8 sm:p-12 text-center shadow-xs">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface-tint px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-warning">
            <Sparkles size={12} className="text-veda-primary-hover" />
            <span>Begin Your Sacred Sankalpa</span>
          </div>

          <h2 className="mt-4 font-serif text-[28px] sm:text-[36px] font-bold text-veda-text">
            Begin Your Mantra Japa With Sankalpa
          </h2>

          <p className="mx-auto mt-3 max-w-[620px] text-[14.5px] sm:text-[15.5px] leading-relaxed text-veda-muted">
            Select from our authentic Vedic ceremonies performed by initiated scholars with rigorous
            anushthan counts, personalized Sankalpa, and consecrated sanctum Prasad.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onExploreClick}
              className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-xs transition-all hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
            >
              <span>Explore All Japa Ceremonies</span>
              <ArrowRight size={14} />
            </button>

            <button
              type="button"
              onClick={onCustomClick}
              className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-6 py-3 text-[13.5px] font-bold text-veda-text transition-all hover:border-veda-primary hover:bg-veda-surface-tint focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer"
            >
              <MessageSquare size={14} className="text-veda-primary-hover" />
              <span>Request Custom Japa Enquiry</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default JapaFAQAndCTA;

