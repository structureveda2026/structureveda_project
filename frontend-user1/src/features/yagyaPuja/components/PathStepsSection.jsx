import { motion, useReducedMotion } from "framer-motion";
import stepSankalpImg from "../../../assets/images/path/step-sankalp.webp";
import stepPothiImg from "../../../assets/images/path/step-pothi.webp";
import stepRecitationImg from "../../../assets/images/path/step-recitation.webp";
import stepAartiImg from "../../../assets/images/path/step-aarti.webp";
import stepPrasadImg from "../../../assets/images/path/step-prasad.webp";
import {
  Reveal,
  PathImage,
  PATH_EASE,
  VIEWPORT_ONCE,
} from "./motion/PathMotion";

const STEPS = [
  {
    step: "1",
    title: "Sankalpa",
    desc: "Personal or family intention is consecrated with name, Gotra, and purpose before beginning.",
    image: stepSankalpImg,
    alt: "Hands holding water, rice grains, and marigold petals for Sankalpa",
  },
  {
    step: "2",
    title: "Pothi Preparation",
    desc: "The Granth, wooden stand, lamp, and traditional offerings are prepared cleanly.",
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
    desc: "Prasad tokens and completion updates are shared according to the arrangement.",
    image: stepPrasadImg,
    alt: "Brass thali with traditional temple prasad, raksha sutra thread, and marigold petals",
  },
];

const PathStepsSection = () => {
  const shouldReduce = useReducedMotion();

  return (
    <section
      id="how-path-is-performed"
      className="scroll-mt-44 border-b border-veda-border bg-veda-surface-tint px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12"
    >
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div className="mx-auto max-w-[860px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-veda-warning">
              STEP-BY-STEP PROCESS
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
              How Path Is <span className="text-veda-primary">Performed</span>
            </h2>
            <div
              aria-hidden="true"
              className="mx-auto mt-5 h-px w-28 bg-veda-border"
            >
              <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-veda-primary" />
            </div>
          </div>
        </Reveal>

        <div className="mt-10 lg:pb-4">
          <div className="relative z-10 flex flex-wrap justify-center gap-5">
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
                className="relative w-full rounded-2xl border border-veda-border bg-white px-4 py-5 text-center shadow-sm sm:w-[calc(50%-10px)] md:w-[calc(33.333%-14px)] lg:w-[calc(20%-16px)] lg:even:translate-y-4"
              >
                <div className="mx-auto size-28 xl:size-32 overflow-hidden rounded-full border-4 border-white ring-1 ring-veda-border">
                  <PathImage
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-4">
                  <p className="inline-flex rounded-full bg-veda-surface-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-veda-warning">
                    Step {String(item.step).padStart(2, "0")}
                  </p>
                  <h3 className="mt-3 font-serif text-[20px] font-semibold text-veda-text">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-veda-muted">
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
