import { useState } from "react";
import { Link } from "react-router-dom";
import shivaImg from "../../../assets/images/path/deity-shiva.webp";
import vishnuImg from "../../../assets/images/path/deity-vishnu.webp";
import deviImg from "../../../assets/images/path/deity-devi.webp";
import lakshmiImg from "../../../assets/images/path/service-lakshmi.webp";
import suryaImg from "../../../assets/images/path/service-aditya-hridaya.webp";
import { useReducedMotion } from "framer-motion";
import { Reveal, Stagger, StaggerItem, PathImage } from "./motion/PathMotion";

const DEITY_TILES = [
  {
    name: "Shiva",
    subtitle: "Rudri & Shiva Mahimna",
    to: "/yagya-puja/path/category/shiva-rudri-path",
    image: shivaImg,
    alt: "Stone Shivling abhishek with bilva leaves and water in a Kashi temple",
    large: true,
  },
  {
    name: "Vishnu",
    subtitle: "Sahasranama & Purusha Suktam",
    to: "/yagya-puja/path/category/vishnu-suktam-path",
    image: vishnuImg,
    alt: "Lord Vishnu temple murti adorned with tulsi leaves and marigold garlands",
  },
  {
    name: "Devi",
    subtitle: "Durga Saptashati",
    to: "/yagya-puja/path/category/durga-shakta-path",
    image: deviImg,
    alt: "Maa Durga temple murti draped in red chunri with marigold garland and diya",
  },
  {
    name: "Lakshmi",
    subtitle: "Shri Suktam & Kanakadhara",
    to: "/yagya-puja/path/category/lakshmi-stotra-path",
    image: lakshmiImg,
    alt: "Goddess Lakshmi temple murti with pink lotus flowers and brass diya",
  },
  {
    name: "Surya",
    subtitle: "Aditya Hridaya & Solar Hymns",
    to: "/yagya-puja/path/category/surya-solar-path",
    image: suryaImg,
    alt: "Vedic pandit pouring Surya Arghya water from a copper lota at a Kashi ghat at sunrise",
  },
];

const PathDeityBentoSection = () => {
  const [featured, ...others] = DEITY_TILES;
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const shouldReduce = useReducedMotion();

  const focusClass = (idx) => {
    if (shouldReduce || hoveredIdx === null || hoveredIdx === idx) {
      return "opacity-100 blur-0";
    }
    return "opacity-85 blur-[1px]";
  };

  return (
    <section className="border-b border-[#F1E4CC] bg-white px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div className="max-w-[680px]">
            <h2 className="font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
              Explore Path by Deity
            </h2>
          </div>
        </Reveal>

        {/* Bento Grid: 1 large (1:1) + 4 small stretched to match height */}
        <Stagger className="mt-8 grid gap-4 lg:grid-cols-12 lg:items-stretch">
          {/* Large Tile */}
          <StaggerItem className="lg:col-span-6 h-full">
            <Link
              to={featured.to}
              onMouseEnter={() => setHoveredIdx(0)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`group relative block aspect-[4/3] lg:aspect-square h-full overflow-hidden rounded-2xl border border-[#F1E4CC] bg-[#2B241D] shadow-sm transition-all duration-200 ${focusClass(0)}`}
            >
              <PathImage
                src={featured.image}
                alt={featured.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.05]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent transition-colors duration-200 group-hover:from-black/75" />
              <div className="absolute inset-x-0 bottom-0 p-6 transition-transform duration-200 group-hover:-translate-y-1">
                <h3 className="font-sans text-[18px] font-semibold text-white">
                  {featured.name}
                </h3>
                <p className="mt-1 text-[14px] text-white/85">
                  {featured.subtitle}
                </p>
              </div>
            </Link>
          </StaggerItem>

          {/* 4 Small Tiles stretched 2x2 to match left tile height */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6 lg:grid-rows-2 h-full">
            {others.map((tile, idx) => {
              const tileIdx = idx + 1;
              return (
                <StaggerItem key={tile.name} className="h-full">
                  <Link
                    to={tile.to}
                    onMouseEnter={() => setHoveredIdx(tileIdx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={`group relative block aspect-[4/3] lg:aspect-auto h-full overflow-hidden rounded-2xl border border-[#F1E4CC] bg-[#2B241D] shadow-sm transition-all duration-200 ${focusClass(tileIdx)}`}
                  >
                    <PathImage
                      src={tile.image}
                      alt={tile.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.05]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent transition-colors duration-200 group-hover:from-black/75" />
                    <div className="absolute inset-x-0 bottom-0 p-4 transition-transform duration-200 group-hover:-translate-y-1">
                      <h3 className="font-sans text-[18px] font-semibold text-white">
                        {tile.name}
                      </h3>
                      <p className="mt-0.5 text-[14px] text-white/85">
                        {tile.subtitle}
                      </p>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </div>
        </Stagger>
      </div>
    </section>
  );
};

export default PathDeityBentoSection;
