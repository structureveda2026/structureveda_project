
import pujaSankalpaImg from "../../../assets/images/puja/puja-sankalpa.webp.png";
import pujaRitualSetupImg from "../../../assets/images/puja/puja-ritual-setup.webp.png";
import pujaSamagriImg from "../../../assets/images/puja/puja-samagri.webp.png";
import pujaPanditImg from "../../../assets/images/puja/puja-pandit.webp.png";
import pujaPrasadImg from "../../../assets/images/puja/puja-prasad.webp.png";

const steps = [
  {
    num: "01",
    label: "Sankalpa",
    sanskrit: "संकल्प",
    title: "Defined Intention",
    description:
      "Declare your personal or family Gotra, Janma Nakshatra, and devotional purpose before the deity. This conscious act of dedication anchors the entire ritual to a living, named intention.",
    image: pujaSankalpaImg,
    imageAlt: "Devotee taking Sankalpa holding flowers and holy water during a Vedic ceremony",
    imageCaption: "The Sankalpa is the soul of every Vedic ritual",
  },
  {
    num: "02",
    label: "Selection",
    sanskrit: "चयन",
    title: "Ritual Choice",
    description:
      "Choose the specific Vedic Puja, presiding deity, and prescribed duration that aligns with your spiritual objective — whether for protection, prosperity, peace, or planetary remedy.",
    image: pujaRitualSetupImg,
    imageAlt: "Sacred Puja ritual arrangement with deity, lamp and flowers",
    imageCaption: "Each Puja is matched to its specific spiritual purpose",
  },
  {
    num: "03",
    label: "Arrangement",
    sanskrit: "आयोजन",
    title: "Purohit & Samagri",
    description:
      "Coordination of qualified Vedic priests, pure Shastric offerings, holy Gangajal, and the auspicious muhurta. Every element is sourced and arranged according to tradition.",
    image: pujaSamagriImg,
    imageAlt: "Traditional Vedic Samagri puja offerings arranged on a ritual plate",
    imageCaption: "Shastric samagri prepared with precision and purity",
  },
  {
    num: "04",
    label: "Puja",
    sanskrit: "पूजा",
    title: "Devotional Vidhi",
    description:
      "Avahan, panchamrit abhishekam, acoustic Vedic chanting, archana, and dedicated aarti — performed with uninterrupted Shastric discipline from invocation through to conclusion.",
    image: pujaPanditImg,
    imageAlt: "Vedic Pandit performing puja ritual with fire and offerings",
    imageCaption: "Continuous Vedic chanting through every stage of the vidhi",
  },
  {
    num: "05",
    label: "Completion",
    sanskrit: "पूर्णाहुति",
    title: "Concluding Prayers",
    description:
      "Concluding prayers, formal dedication of merit, and the ceremonial close of the ritual cycle. Applicable consecrated prasad arrangements are coordinated where the ritual permits.",
    image: pujaPrasadImg,
    imageAlt: "Consecrated prasad and sacred offerings at the conclusion of a Puja ceremony",
    imageCaption: "Merit formally dedicated and prayers concluded",
  },
];

const PujaSankalpaProcess = () => {
  return (
    <section className="relative border-b border-veda-border bg-veda-surface-tint px-5 pt-10 pb-16 sm:px-8 sm:pt-11 sm:pb-20 lg:px-12 lg:pt-12 lg:pb-20">

      <div className="mx-auto max-w-[1200px]">

        {/* Section Header */}
        <div className="mb-12 text-center sm:mb-14 lg:mb-16">

          {/* Two-color heading */}
          <h2 className="mt-2 font-serif leading-[1.18] text-veda-text">

            <span className="block text-[28px] font-semibold sm:text-[34px] lg:text-[42px]">
              Every Puja Begins With a
            </span>

            <span
              className="block text-[36px] font-bold text-veda-primary sm:text-[44px] lg:text-[52px]"
            >
              Sankalpa

              {/* Gold underline ornament */}
              <span
                aria-hidden="true"
                className="mx-auto mt-1 block h-[2px] w-16 rounded-full bg-veda-primary/50 sm:w-20"
              />
            </span>

          </h2>

          {/* Section Description */}
          <p className="mx-auto mt-4 max-w-[640px] text-[14.5px] leading-[1.75] text-veda-muted sm:text-[15.5px]">
            In the Vedic tradition, every Puja begins with a conscious{" "}
            <strong className="font-semibold text-veda-text">
              Sankalpa
            </strong>{" "}
            — defining the devotee's intention, identity, and sacred purpose
            before the ritual begins.
          </p>

          {/* Decorative Divider */}
          <div
            aria-hidden="true"
            className="mx-auto mt-6 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
            <span className="text-[13px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
          </div>

        </div>

        {/* Alternating Editorial Steps */}
        <div className="space-y-16 lg:space-y-20">

          {steps.map((step, idx) => {
            const isEven = idx % 2 === 0;

            return (
              <div
                key={step.label}
                className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-20 ${!isEven ? "lg:[direction:rtl]" : ""
                  }`}
              >

                {/* Image Column */}
                <div className={`${!isEven ? "lg:[direction:ltr]" : ""}`}>

                  <div className="group relative">

                    {/* Step Badge */}
                    <div className="absolute -left-3 -top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-veda-background bg-veda-primary shadow-lg">
                      <span className="font-serif text-[13px] font-bold text-veda-text">
                        {step.num}
                      </span>
                    </div>

                    {/* Image Frame */}
                    <div className="overflow-hidden rounded-2xl border border-veda-border shadow-[0_12px_36px_rgba(43,36,29,0.10)]">

                      <div className="relative h-[280px] w-full sm:h-[340px] lg:h-[360px] xl:h-[400px]">

                        <img
                          src={step.image}
                          alt={step.imageAlt}
                          className="h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                          loading="lazy"
                        />

                        {/* Bottom Gradient Caption */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#1a120b]/75 to-transparent px-5 py-5 pt-10">
                          <p className="font-serif text-[13px] font-semibold italic text-white/95">
                            {step.imageCaption}
                          </p>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>

                {/* Content Column */}
                <div className={`${!isEven ? "lg:[direction:ltr]" : ""}`}>

                  {/* Sanskrit Label */}
                  <p className="font-serif text-[22px] font-semibold text-veda-primary-hover sm:text-[26px]">
                    {step.sanskrit}
                  </p>

                  {/* English Label and Subtitle */}
                  <h3 className="mt-1 font-serif text-[24px] font-bold leading-snug text-veda-text sm:text-[28px] lg:text-[30px]">
                    {step.label}

                    <span className="ml-3 font-sans text-[15px] font-normal text-veda-muted">
                      — {step.title}
                    </span>
                  </h3>

                  {/* Divider */}
                  <div className="mt-4 h-px w-12 bg-veda-primary/50" />

                  {/* Description */}
                  <p className="mt-4 text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
                    {step.description}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

        {/* Flow Summary Strip */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-veda-border bg-veda-surface px-6 py-5 lg:mt-20">

          {steps.map((step, idx) => (
            <span
              key={step.label}
              className="flex items-center gap-2"
            >
              <span className="font-serif text-[13.5px] font-semibold text-veda-text">
                {step.label}
              </span>

              <span className="font-serif text-[12px] text-veda-primary-hover">
                ({step.sanskrit})
              </span>

              {idx < steps.length - 1 && (
                <span className="mx-1 text-veda-muted/60">
                  →
                </span>
              )}
            </span>
          ))}

        </div>

      </div>
    </section>
  );
};

export default PujaSankalpaProcess;
