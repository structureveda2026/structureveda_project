import { Check } from "lucide-react";
import aboutPriestImg from "../../../assets/images/path/about-kashi-priest.webp";
import { Reveal, Stagger, StaggerItem, PathImage } from "./motion/PathMotion";

const ABOUT_BULLETS = [
  {
    title: "Authentic Scripture & Swara",
    desc: "Verified Granth editions recited with classical Sanskrit pronunciation and meter.",
  },
  {
    title: "Personal & Family Sankalpa",
    desc: "Formal inclusion of your name, Gotra, and intention from Sankalpa to Aarti.",
  },
  {
    title: "Flexible Formats",
    desc: "Single-session, same-day extended, or multi-day Parayan schedules.",
  },
  {
    title: "Kashi or Remote",
    desc: "Performed in Varanasi with options to attend in person or participate remotely.",
  },
];

const PathAboutSection = () => {
  return (
    <section className="border-b border-[#F1E4CC] bg-[#FFF8EB] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-[1280px]">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Client Copy & 4 Merged Points */}
          <div className="lg:col-span-7">
            <Reveal direction="left" distance={16}>
              <h2 className="font-serif text-[28px] font-semibold leading-tight text-[#2B241D] lg:text-[40px]">
                About Path &amp; Why Participate
              </h2>

              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#685C4F]">
                <p>
                  In the Vedic tradition, Path refers to the disciplined, unbroken recitation of scriptures, Stotras, and Puranic hymns following prescribed rules of pronunciation, meter, and devotion.
                </p>
                <p>
                  From a focused Aditya Hridaya or Sundarkand session to a nine-day Ramcharitmanas Navah Parayan, each recitation is structured from Sankalpa to completion.
                </p>
              </div>
            </Reveal>

            <Stagger className="mt-6 grid grid-cols-2 gap-4">
              {ABOUT_BULLETS.map((bullet) => (
                <StaggerItem key={bullet.title} distance={10}>
                  <div className="flex items-start gap-2.5">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FCA312]/20 text-[#B45309]">
                      <Check size={13} strokeWidth={2.5} />
                    </span>
                    <div>
                      <h3 className="font-sans text-[15px] sm:text-[16px] font-semibold text-[#2B241D]">
                        {bullet.title}
                      </h3>
                      <p className="mt-0.5 text-[14px] leading-relaxed text-[#685C4F]">
                        {bullet.desc}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          {/* Right: Tall 3:4 Kashi Ghat Priest Image */}
          <div className="lg:col-span-5">
            <Reveal direction="right" distance={16}>
              <div className="mx-auto max-w-[440px] aspect-[3/4] overflow-hidden rounded-2xl border border-[#F1E4CC] bg-white shadow-sm">
                <PathImage
                  src={aboutPriestImg}
                  alt="Traditional Vedic priest seated with a pothi on a wooden stand at a Kashi ghat at dawn"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PathAboutSection;
