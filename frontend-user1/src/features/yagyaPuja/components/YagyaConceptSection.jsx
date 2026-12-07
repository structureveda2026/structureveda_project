import sankalpaImg from "../../../assets/images/homa/how-booking-works/step-4-yajman-sankalpa.jpg";
import mantraImg from "../../../assets/images/japa-hero-bg.jpg";
import agniImg from "../../../assets/images/yagya_sacred_fire_card.jpg";
import ahutiImg from "../../../assets/images/samagri/samagri-havan-mix.jpg";
import vidhiImg from "../../../assets/images/homa/navagraha-ritual-showcase.jpg";
import completionImg from "../../../assets/images/samagri/samagri-purnahuti-coconut.jpg";

// Subtle sacred geometry mandala motif for edge decoration
const SacredGeometryMotif = ({ className = "" }) => (
  <svg
    viewBox="0 0 320 320"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <circle cx="160" cy="160" r="142" stroke="#D4AF63" strokeWidth="0.9" />
    <circle cx="160" cy="160" r="112" stroke="#D4AF63" strokeWidth="0.8" />
    <circle cx="160" cy="160" r="78" stroke="#D4AF63" strokeWidth="0.8" />
    <circle cx="160" cy="160" r="42" stroke="#D4AF63" strokeWidth="0.7" />
    <polygon points="160,24 278,228 42,228" stroke="#D4AF63" strokeWidth="0.85" />
    <polygon points="160,296 42,92 278,92" stroke="#D4AF63" strokeWidth="0.85" />
    <polygon points="160,48 258,216 62,216" stroke="#D4AF63" strokeWidth="0.7" />
    <polygon points="160,272 62,104 258,104" stroke="#D4AF63" strokeWidth="0.7" />
  </svg>
);

const YagyaConceptSection = () => {
  const progression = [
    {
      step: "01",
      label: "Sankalpa",
      sanskrit: "संकल्प",
      title: "Defined Intention",
      description: "Personal or family dedication establishing Gotra, Nakshatra, and spiritual objective.",
      image: sankalpaImg,
      imagePosition: "object-[center_45%]",
    },
    {
      step: "02",
      label: "Mantra",
      sanskrit: "मन्त्र",
      title: "Vedic Acoustic Japa",
      description: "Disciplined recitation with committed count commitments performed by designated priests.",
      image: mantraImg,
      imagePosition: "object-[center_62%]",
    },
    {
      step: "03",
      label: "Agni",
      sanskrit: "अग्नि",
      title: "Consecrated Fire",
      description: "Invocation of the sacred havan kund representing divine cosmic mouth.",
      image: agniImg,
      imagePosition: "object-[center_52%]",
    },
    {
      step: "04",
      label: "Ahuti",
      sanskrit: "आहुति",
      title: "Prescribed Offerings",
      description: "Pure herbal samagri, desi cow ghee, navadhanya, and sacred dravyas offered with svaha.",
      image: ahutiImg,
      imagePosition: "object-[center_50%]",
    },
    {
      step: "05",
      label: "Vidhi",
      sanskrit: "विधि",
      title: "Shastric Sequence",
      description: "Multi-day adherence to Mandap puja, Kalash sthapana, and continuous ritual discipline.",
      image: vidhiImg,
      imagePosition: "object-[center_55%]",
    },
    {
      step: "06",
      label: "Completion",
      sanskrit: "पूर्णाहुति",
      title: "Purnahuti & Dedication",
      description: "Final sacred offering, Vasordhara continuous stream, and formal ritual completion.",
      image: completionImg,
      imagePosition: "object-[center_48%]",
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-veda-border bg-gradient-to-b from-veda-surface-tint/70 via-[#FFFBF3] to-veda-surface-tint/50 px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20">
      {/* Subtle Sacred Geometric Decorative Patterns */}
      <SacredGeometryMotif className="absolute -left-28 -top-24 h-[290px] w-[290px] opacity-[0.20] sm:-left-20 sm:-top-20 sm:h-[340px] sm:w-[340px]" />
      <SacredGeometryMotif className="absolute -right-28 -top-24 h-[290px] w-[290px] opacity-[0.22] sm:-right-20 sm:-top-20 sm:h-[340px] sm:w-[340px]" />
      <SacredGeometryMotif className="absolute -bottom-28 -left-28 hidden h-[300px] w-[300px] opacity-[0.14] lg:block" />

      <div className="relative z-10 mx-auto max-w-[1200px]">
        {/* Section Header */}

        <div className="mx-auto max-w-[780px] text-center">
          <h2
            className="font-serif text-[30px] font-semibold leading-[1.14] tracking-[-0.02em] text-veda-text sm:text-[38px] lg:text-[42px]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            A Yagya Is More Than a{" "}
            <span className="relative inline-block text-veda-primary-hover">
              Single Ritual
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-1/2 h-[2px] w-2/3 -translate-x-1/2 rounded-full bg-veda-secondary/70"
              />
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-[740px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            A Yagya is a structured Vedic ritual involving Sankalpa, Mantra, Agni,
            prescribed offerings and a defined sequence of ritual procedures.
            Depending on the selected Yagya, the ritual may be performed over
            multiple days with a defined daily schedule.
          </p>
        </div>


        {/* 3x2 Desktop / 2-Col Tablet / 1-Col Mobile Image Card Grid */}
        <div className="mt-9 grid grid-cols-1 items-stretch gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
          {progression.map((item) => (
            <article
              key={item.label}
              className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-[#EAD8B8] bg-veda-surface shadow-[0_4px_18px_rgba(43,36,29,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C9A45C] hover:shadow-[0_12px_28px_rgba(183,121,32,0.11)]"
            >
              {/* Wide Landscape Image Header */}
              <div className="relative aspect-[2/1] w-full overflow-hidden rounded-t-[17px] bg-[#21170E]">
                <img
                  src={item.image}
                  alt={`${item.label} — ${item.title}`}
                  loading="lazy"
                  className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${item.imagePosition}`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#140D07]/62 via-[#140D07]/10 to-[#140D07]/16"
                />

                {/* Top-Left Step Badge & Top-Right Gold Sanskrit Label */}
                <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
                  <span className="inline-flex h-7 min-w-[30px] items-center justify-center rounded-lg border border-[#FFF8EB]/30 bg-[#1B1209]/55 px-2 text-[11px] font-bold tracking-[0.06em] text-[#FFF8EB] backdrop-blur-xs">
                    {item.step}
                  </span>
                  <span
                    className="font-serif text-[14.5px] font-semibold tracking-[0.02em] text-[#F4D078] drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] sm:text-[15.5px]"
                    style={{ fontFamily: '"Cormorant Garamond", serif' }}
                  >
                    {item.sanskrit}
                  </span>
                </div>
              </div>

              {/* Card Content Area */}
              <div className="flex flex-1 flex-col bg-veda-surface p-5 sm:px-6 sm:pb-6 sm:pt-5">
                <h3
                  className="font-serif text-[22px] font-semibold leading-tight text-veda-text transition-colors duration-200 group-hover:text-[#8A4B08] sm:text-[23px]"
                  style={{ fontFamily: '"Cormorant Garamond", serif' }}
                >
                  {item.label}
                </h3>
                <p className="mt-0.5 text-[12.5px] font-semibold tracking-[0.01em] text-[#B4690E]">
                  {item.title}
                </p>
                <p className="mt-2.5 text-[13.5px] leading-[1.62] text-veda-muted sm:text-[14px]">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default YagyaConceptSection;
