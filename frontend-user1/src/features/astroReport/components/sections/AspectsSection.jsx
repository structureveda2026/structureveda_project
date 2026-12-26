import Reveal from "../ui/Reveal";
import CardArt from "../ui/CardArt";
import SectionHeading from "../ui/SectionHeading";
import {
  BusinessArt,
  CareerArt,
  DharmaArt,
  FamilyArt,
  FinancialArt,
  HealthArt,
  JobArt,
  LoveArt,
} from "../illustrations/AspectArt";
import { ASTRO_REPORT_IMAGES } from "../../data/astroReportImages";
import {
  ASPECTS_CONTENT,
  LIFE_ASPECTS,
} from "../../data/astroReportSections";

const ASPECT_ART = {
  career: CareerArt,
  financial: FinancialArt,
  business: BusinessArt,
  health: HealthArt,
  love: LoveArt,
  family: FamilyArt,
  job: JobArt,
  dharma: DharmaArt,
};

const AspectCard = ({ aspect }) => {
  const Art = ASPECT_ART[aspect.id];

  return (
    <article className="ar-aspect-card group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-[#e6d9bb] bg-white">
      <div className="ar-art-panel relative h-[150px] overflow-hidden text-[#e6cc93]">
        <CardArt image={ASTRO_REPORT_IMAGES.aspects[aspect.id]} Art={Art} innerClassName="px-5 py-2" />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="ar-heading text-[1.25rem] leading-snug text-[#101a35]">
          {aspect.title}
        </h3>
        <p className="mt-2.5 text-[14px] leading-[1.7] text-[#101a35]/68">
          {aspect.description}
        </p>
        <span className="mt-auto block pt-5" aria-hidden="true">
          <span className="block h-0.5 w-8 rounded-full bg-[#c5a15d] transition-all duration-500 group-hover:w-16" />
        </span>
      </div>
    </article>
  );
};

const AspectsSection = () => (
  <section
    aria-labelledby="ar-aspects-heading"
    className="relative overflow-hidden bg-[#f7f3e9] pb-20 pt-16 sm:pb-24 sm:pt-20 lg:pb-32 lg:pt-24"
  >
    <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
      <Reveal>
        <SectionHeading
          id="ar-aspects-heading"
          eyebrow={ASPECTS_CONTENT.eyebrow}
          title={ASPECTS_CONTENT.heading}
        />
      </Reveal>

      <div className="mt-14 grid gap-5 sm:auto-rows-fr sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
        {LIFE_ASPECTS.map((aspect, index) => (
          <Reveal key={aspect.id} delay={(index % 4) * 80} className="h-full">
            <AspectCard aspect={aspect} />
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default AspectsSection;