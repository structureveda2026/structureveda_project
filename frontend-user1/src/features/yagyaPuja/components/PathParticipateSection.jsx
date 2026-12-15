import participateIndividualImg from "../../../assets/images/path/participate-individual.webp";
import participateFamilyImg from "../../../assets/images/path/participate-family.webp";
import participateGroupImg from "../../../assets/images/path/participate-group.webp";
import participateOnlineImg from "../../../assets/images/path/participate-online.webp";
import { Reveal, Stagger, StaggerItem, HoverCard, PathImage } from "./motion/PathMotion";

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
    <section className="border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <div className="max-w-[680px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#B45309]">
              WAYS TO PARTICIPATE
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
              Participate in Path
            </h2>
          </div>
        </Reveal>

        {/* 3 Image Cards */}
        <Stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MODES.map((mode) => (
            <StaggerItem key={mode.title}>
              <HoverCard className="h-full overflow-hidden">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-[#FFF8EB]">
                  <PathImage
                    src={mode.image}
                    alt={mode.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-sans text-[18px] font-semibold text-[#2B241D]">
                    {mode.title}
                  </h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-[#685C4F]">
                    {mode.desc}
                  </p>
                </div>
              </HoverCard>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Online Participation One-Liner with Small Image */}
        <Reveal delay={0.1}>
          <div className="mt-6 flex flex-col items-start gap-4 rounded-2xl border border-[#F1E4CC] bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <div className="aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl border border-[#F1E4CC] bg-[#FFF8EB]">
              <PathImage
                src={participateOnlineImg}
                alt="Devotee participating remotely in a Kashi recitation from home"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <h3 className="font-sans text-[18px] font-semibold text-[#2B241D]">
                Online Participation
              </h3>
              <p className="mt-1 text-[16px] leading-relaxed text-[#685C4F]">
                Unable to travel to Kashi? Your Sankalpa is consecrated on your behalf in Kashi, and recording or live viewing is shared when included on the selected Path listing.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default PathParticipateSection;
