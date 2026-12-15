import { motion, useReducedMotion } from "framer-motion";
import stepSankalpImg from "../../../assets/images/path/step-sankalp.webp";
import stepPothiImg from "../../../assets/images/path/step-pothi.webp";
import stepRecitationImg from "../../../assets/images/path/step-recitation.webp";
import stepAartiImg from "../../../assets/images/path/step-aarti.webp";
import stepPrasadImg from "../../../assets/images/path/step-prasad.webp";
import { Reveal, PathImage, PATH_EASE, VIEWPORT_ONCE } from "./motion/PathMotion";

const STEPS = [
  {
    step: "1",
    title: "Sankalpa",
    desc: "Personal or family intention is consecrated with name, Gotra, and purpose before beginning.",
    image: stepSankalpImg,
    alt: "Hands holding sacred water, rice grains, and marigold petals for Sankalpa",
  },
  {
    step: "2",
    title: "Pothi Preparation",
    desc: "The sacred Granth, wooden stand, lamp, and traditional offerings are prepared cleanly.",
    image: stepPothiImg,
    alt: "Traditional pothi wrapped in saffron cloth on a carved wooden stand with flowers",
  },
  {
    step: "3",
    title: "Recitation",
    desc: "Trained Vedic scholars chant the chosen text with classical Swara, meter, and steady focus.",
    image: stepRecitationImg,
    alt: "Priest hands holding a traditional pothi page beside a glowing brass diya",
  },
  {
    step: "4",
    title: "Aarti",
    desc: "Concluding prayer and brass lamp Aarti mark the completion of the prescribed chapters.",
    image: stepAartiImg,
    alt: "Lit brass multi-wick aarti lamp held before a softly lit temple sanctum",
  },
  {
    step: "5",
    title: "Prasad & Completion",
    desc: "Sacred Prasad tokens and completion updates are shared according to the arrangement.",
    image: stepPrasadImg,
    alt: "Brass thali with traditional temple prasad, raksha sutra thread, and marigold petals",
  },
];

const PathStepsSection = () => {
  const shouldReduce = useReducedMotion();

  return (
    <section
      id="how-path-is-performed"
      className="scroll-mt-16 border-b border-[#F1E4CC] bg-white px-5 py-10 sm:px-8 lg:px-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div className="max-w-[680px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
              TRADITIONAL PROCESS
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
              How Path Is Performed
            </h2>
          </div>
        </Reveal>

        <div className="relative mt-8">
          {/* Desktop horizontal SVG connecting line (left -> right) */}
          <svg
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute left-[10%] right-[10%] top-[100px] z-0 h-2 w-[80%]"
            viewBox="0 0 800 4"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="2"
              x2="800"
              y2="2"
              stroke="#F1E4CC"
              strokeWidth="2"
            />
            <motion.line
              x1="0"
              y1="2"
              x2="800"
              y2="2"
              stroke="#FCA312"
              strokeWidth="2"
              initial={shouldReduce ? { pathLength: 1 } : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: shouldReduce ? 0 : 0.9, ease: PATH_EASE }}
            />
          </svg>

          {/* Mobile vertical SVG connecting line */}
          <svg
            aria-hidden="true"
            className="pointer-events-none block sm:hidden absolute left-6 top-6 bottom-6 z-0 w-1 h-[calc(100%-3rem)]"
            viewBox="0 0 4 500"
            preserveAspectRatio="none"
          >
            <line
              x1="2"
              y1="0"
              x2="2"
              y2="500"
              stroke="#F1E4CC"
              strokeWidth="2"
            />
            <motion.line
              x1="2"
              y1="0"
              x2="2"
              y2="500"
              stroke="#FCA312"
              strokeWidth="2"
              initial={shouldReduce ? { pathLength: 1 } : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: shouldReduce ? 0 : 0.9, ease: PATH_EASE }}
            />
          </svg>

          {/* 5 Steps */}
          <div className="relative z-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={shouldReduce ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: shouldReduce ? 0 : 0.45,
                  delay: shouldReduce ? 0 : idx * 0.14,
                  ease: PATH_EASE,
                }}
                className="overflow-hidden rounded-2xl border border-[#F1E4CC] bg-white shadow-sm"
              >
                <div className="aspect-square w-full overflow-hidden rounded-t-2xl bg-[#FFF8EB]">
                  <PathImage
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#B45309]">
                    Step {item.step}
                  </p>
                  <h3 className="mt-1 font-sans text-[18px] font-semibold text-[#2B241D]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#685C4F]">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PathStepsSection;
