import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import shivaImg from "../../../assets/images/path/deity-shiva.webp";
import vishnuImg from "../../../assets/images/path/deity-vishnu.webp";
import deviImg from "../../../assets/images/path/deity-devi.webp";
import lakshmiImg from "../../../assets/images/path/service-lakshmi.webp";
import suryaImg from "../../../assets/images/path/service-aditya-hridaya.webp";

import { Stagger, StaggerItem, PathImage } from "./motion/PathMotion";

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
  return (
    <section className="relative border-b border-veda-border bg-veda-surface-tint px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12">
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Section Heading (matching YagyaCategoryDiscovery) */}
        <div className="mb-10 text-center lg:mb-12">
          <h2 className="font-serif text-[28px] font-semibold text-veda-text sm:text-[34px] lg:text-[38px]">
            Explore Path by{" "}
            <span className="text-veda-primary-hover">Category</span>
          </h2>
          <p className="mx-auto mt-2.5 max-w-[640px] text-[14.5px] leading-relaxed text-veda-muted">
            Discover sacred Vedic scriptures, Stotras, and Parayan recitations
            organized by deity tradition and spiritual purpose.
          </p>
          <div
            aria-hidden="true"
            className="mx-auto mt-4 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
            <span className="text-[13px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/35 sm:w-14" />
          </div>
        </div>

        <Stagger className="flex flex-wrap justify-center gap-6">
          {DEITY_TILES.map((tile) => (
            <StaggerItem
              key={tile.to}
              className="w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
            >
              <Link
                to={tile.to}
                className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-veda-border bg-white text-center shadow-sm transition hover:border-veda-primary hover:shadow-md focus-visible:ring-2 focus-visible:ring-veda-focus motion-safe:hover:-translate-y-1"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <PathImage
                    src={tile.image}
                    alt={tile.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-[22px] font-semibold text-veda-text group-hover:text-veda-primary-hover">
                    {tile.name}
                  </h3>
                  <p className="mb-4 mt-1 text-sm leading-relaxed text-veda-muted">
                    {tile.subtitle}
                  </p>
                  <span className="mt-auto flex items-center justify-center gap-2 border-t border-veda-border pt-4 text-sm font-semibold text-veda-warning">
                    Explore Path <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
};
export default PathDeityBentoSection;
