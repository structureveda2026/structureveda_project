import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import participateIndividualImg from "../../../assets/images/path/participate-individual.webp";
import participateFamilyImg from "../../../assets/images/path/participate-family.webp";
import participateGroupImg from "../../../assets/images/path/participate-group.webp";
import participateOnlineImg from "../../../assets/images/path/participate-online.webp";
import { Reveal, Stagger, StaggerItem, PathImage } from "./motion/PathMotion";

const MODES = [
  {
    title: "Individual Sankalpa",
    desc: "Arranged for personal devotion, focused study, or an individual Sankalpa recited in your name and Gotra.",
    image: participateIndividualImg,
    alt: "Single devotee seated in quiet prayer before a small brass diya",
  },
  {
    title: "Family Sankalpa",
    desc: "Names and Gotras of family members are included together in the opening Sankalpa for shared harmony and peace.",
    image: participateFamilyImg,
    alt: "Indian family seated together with a Vedic priest performing Sankalpa",
  },
  {
    title: "Group & Community",
    desc: "Structured multi-scholar recitations for larger family gatherings, special occasions, and extended Parayans.",
    image: participateGroupImg,
    alt: "Group of Vedic scholars reciting scriptures together in a traditional hall",
  },
];

const PathParticipateSection = () => {
  return (
    <section className="border-b border-veda-border bg-veda-background px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div className="mx-auto max-w-[860px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-veda-warning">
              SANKALPA &amp; PARTICIPATION
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]">
              Participate in <span className="text-veda-primary">Path</span>
            </h2>
            <div
              aria-hidden="true"
              className="mx-auto mt-5 h-px w-28 bg-veda-border"
            >
              <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-veda-primary" />
            </div>
          </div>
        </Reveal>

        {/* 3 Image Cards */}
        <Stagger className="mt-10 grid gap-6 md:grid-cols-3">
          {MODES.map((mode) => (
            <StaggerItem key={mode.title}>
              <Link
                to="/yagya-puja/path/all-services"
                className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-veda-border bg-white shadow-sm transition hover:border-veda-primary hover:shadow-md focus-visible:ring-2 focus-visible:ring-veda-focus motion-safe:hover:-translate-y-1"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-t-2xl bg-veda-surface-tint">
                  <PathImage
                    src={mode.image}
                    alt={mode.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5 text-center">
                  <h3 className="font-serif text-[21px] font-semibold text-veda-text">
                    {mode.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-veda-muted">
                    {mode.desc}
                  </p>
                  <span className="mt-auto pt-5">
                    <span className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-veda-border text-sm font-semibold text-veda-warning group-hover:bg-veda-surface-tint">
                      Explore Paths <ArrowRight size={15} aria-hidden="true" />
                    </span>
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>

        {/* <Reveal delay={0.1}>
          <div className="mt-10 grid items-center gap-6 border-t border-veda-border pt-8 sm:grid-cols-[2fr_3fr] lg:gap-12">
            <div className="aspect-[2/1] overflow-hidden rounded-2xl rounded-tl-[80px] border border-veda-border">
              <PathImage
                src={participateOnlineImg}
                alt="Devotee participating remotely in a Kashi recitation from home"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <h3 className="font-serif text-[28px] leading-tight sm:text-[34px] font-semibold text-veda-text">
                Online <span className="text-veda-primary">Participation</span>
              </h3>
              <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-veda-muted">
                Unable to travel to Kashi? Your Sankalpa is consecrated on your
                behalf in Kashi, and recording or live viewing is shared when
                included on the selected Path listing.
              </p>
              <Link
                to="/yagya-puja/path/all-services?mode=remote"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-veda-primary px-6 py-3 text-sm font-semibold text-veda-text hover:bg-veda-secondary focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                Explore Online Paths <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal> */}
      </div>
    </section>
  );
};

export default PathParticipateSection;
