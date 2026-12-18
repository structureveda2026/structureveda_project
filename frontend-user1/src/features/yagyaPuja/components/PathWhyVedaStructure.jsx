import { useRef } from "react";
import { Check } from "lucide-react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import whyKashiImg from "../../../assets/images/path/why-kashi-ghat.webp";
import { Reveal, Stagger, StaggerItem, PathImage } from "./motion/PathMotion";

const REASONS = [
  {
    title: "Authentic Scripture Selection",
    desc: "Traditional Granth editions, verified chapter divisions, and classical Samput arrangements.",
  },
  {
    title: "Structured Scheduling",
    desc: "Clear single-session or multi-day chapter plans tailored to the length of the chosen text.",
  },
  {
    title: "Trained Vedic Scholars",
    desc: "Pandits experienced in Sanskrit pronunciation, Swara, and traditional recitation discipline.",
  },
  {
    title: "Personal & Family Sankalpa",
    desc: "Formal inclusion of your name, Gotra, and family members in the opening Sankalpa.",
  },
  {
    title: "Performed in Kashi",
    desc: "Coordinated in Varanasi with options to attend in person or participate remotely.",
  },
  {
    title: "Clear Coordination",
    desc: "Transparent Dakshina, inclusions, and completion updates from booking to Aarti.",
  },
];

const PathWhyVedaStructure = () => {
  const sectionRef = useRef(null);
  const shouldReduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  return (
    <section
      ref={sectionRef}
      className="border-b border-[#F1E4CC] bg-white px-5 py-10 sm:px-8 lg:px-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div className="max-w-[680px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
              OUR APPROACH
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
              Why Participate Through Veda Structure
            </h2>
          </div>
        </Reveal>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: 6 Bullets in 2 Columns (No Cards) */}
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:col-span-6">
            {REASONS.map((item) => (
              <StaggerItem key={item.title} distance={12}>
                <div className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FCA312]/20 text-[#B45309]">
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                  <div>
                    <h3 className="font-sans text-[18px] font-semibold text-[#2B241D]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-[#685C4F]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          {/* Right: One Wide 16:9 Kashi Image with subtle parallax (max 24px) */}
          <div className="lg:col-span-6">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#F1E4CC] bg-[#FFF8EB] shadow-sm">
              <motion.div
                style={shouldReduce ? undefined : { y: imageParallaxY }}
                className="h-full w-full scale-[1.06]"
              >
                <PathImage
                  src={whyKashiImg}
                  alt="Historic Kashi stone ghats along the calm Ganga river at golden hour"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PathWhyVedaStructure;
