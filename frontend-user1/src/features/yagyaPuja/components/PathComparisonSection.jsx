import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import comparePathImg from "../../../assets/images/path/compare-path.webp";
import compareJapaImg from "../../../assets/images/path/compare-japa.webp";
import comparePujaImg from "../../../assets/images/path/compare-puja.webp";
import compareYagyaImg from "../../../assets/images/path/compare-yagya.webp";
import { Reveal, PathImage } from "./motion/PathMotion";

const RITUAL_COLUMNS = [
  {
    name: "Path",
    focus: "Scripture & Stotra Recitation",
    method: "Continuous reading or chanting of sacred texts (e.g., Sundarkand, Gita, Rudri).",
    duration: "1.5 hours to 9 days",
    link: "/yagya-puja/path",
    linkLabel: "Explore Path",
    image: comparePathImg,
    alt: "Open sacred scripture pothi on a wooden stand",
  },
  {
    name: "Japa",
    focus: "Mantra Repetition",
    method: "Counted repetition of a specific Vedic or Beej Mantra using a Japa Mala.",
    duration: "11,000 to 1,25,000+ chants",
    link: "/yagya-puja/japa",
    linkLabel: "Explore Japa",
    image: compareJapaImg,
    alt: "Traditional rudraksha Japa Mala beads",
  },
  {
    name: "Puja",
    focus: "Deity Worship & Archana",
    method: "Shodashopachara or Panchopachara worship with offerings, lamps, and prayers.",
    duration: "1 to 3 hours",
    link: "/yagya-puja/puja",
    linkLabel: "Explore Puja",
    image: comparePujaImg,
    alt: "Brass puja thali with diya, flowers, and kalash",
  },
  {
    name: "Yagya",
    focus: "Sacred Fire Offering",
    method: "Havan and Ahuti offerings into consecrated Agni with Vedic mantras.",
    duration: "Half day to multi-day",
    link: "/yagya-puja/yagya",
    linkLabel: "Explore Yagya",
    image: compareYagyaImg,
    alt: "Traditional havan kund with sacred fire offerings",
  },
];

const PathComparisonSection = () => {
  const [hoveredCol, setHoveredCol] = useState(null);

  const colBg = (idx) =>
    hoveredCol === idx ? "bg-[#FFF8EB]/70" : "bg-transparent";

  return (
    <section className="border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div className="max-w-[680px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
              VEDIC RITUALS COMPARED
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
              Path vs Japa vs Puja vs Yagya
            </h2>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#F1E4CC] bg-white shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F1E4CC] bg-[#FFF8EB]/60">
                  {RITUAL_COLUMNS.map((col, idx) => (
                    <th
                      key={col.name}
                      onMouseEnter={() => setHoveredCol(idx)}
                      onMouseLeave={() => setHoveredCol(null)}
                      className={`w-1/4 p-5 align-top transition-colors duration-200 ${
                        hoveredCol === idx ? "bg-[#FFF8EB]" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#F1E4CC]">
                          <PathImage
                            src={col.image}
                            alt={col.alt}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <span className="block font-sans text-[18px] font-semibold text-[#2B241D]">
                            {col.name}
                          </span>
                          <span className="block text-[12px] font-medium text-[#B45309]">
                            {col.focus}
                          </span>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E4CC] text-[14px] text-[#685C4F]">
                <tr>
                  {RITUAL_COLUMNS.map((col, idx) => (
                    <td
                      key={col.name}
                      onMouseEnter={() => setHoveredCol(idx)}
                      onMouseLeave={() => setHoveredCol(null)}
                      className={`p-5 align-top leading-relaxed transition-colors duration-200 ${colBg(idx)}`}
                    >
                      {col.method}
                    </td>
                  ))}
                </tr>
                <tr>
                  {RITUAL_COLUMNS.map((col, idx) => (
                    <td
                      key={col.name}
                      onMouseEnter={() => setHoveredCol(idx)}
                      onMouseLeave={() => setHoveredCol(null)}
                      className={`p-5 align-top font-medium text-[#2B241D] transition-colors duration-200 ${colBg(idx)}`}
                    >
                      {col.duration}
                    </td>
                  ))}
                </tr>
                <tr>
                  {RITUAL_COLUMNS.map((col, idx) => (
                    <td
                      key={col.name}
                      onMouseEnter={() => setHoveredCol(idx)}
                      onMouseLeave={() => setHoveredCol(null)}
                      className={`p-5 align-top transition-colors duration-200 ${colBg(idx)}`}
                    >
                      <Link
                        to={col.link}
                        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#B45309] hover:text-[#2B241D] transition-colors"
                      >
                        <span>{col.linkLabel}</span>
                        <ArrowRight size={14} />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default PathComparisonSection;
