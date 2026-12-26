import { Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import kashiStoryImg from "../../../../assets/images/yagya/yagya-kashi.webp.png";

/**
 * SECTION 10: PERFORMED IN THE SACRED LAND OF KASHI
 * Split editorial storytelling honoring Varanasi's living Vedic heritage and structured facilitation.
 */
const UmbrellaKashiStory = () => {
  const highlights = [
    "Consecrated ceremonies along sanctified Ganga ghats and ancient shrines",
    "Learned Vedic Purohits trained in Shukla Yajurvedic oral traditions",
    "Authentic gotra recording and high-definition video updates for remote devotees",
  ];

  return (
    <section className="relative border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20 xl:px-12">
      <div className="mx-auto max-w-[1280px]">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Visual Showcase */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[22px] border border-veda-border shadow-[0_8px_30px_rgba(43,36,29,0.08)]">
              <img
                src={kashiStoryImg}
                alt="Sacred river banks of Kashi during Vedic ceremony"
                className="h-[320px] w-full object-cover object-center sm:h-[400px] lg:h-[440px]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute right-6 bottom-6 left-6 text-white">
                <span className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-veda-secondary">
                  ANCIENT DHAM
                </span>
                <h3 className="mt-1 font-serif text-[22px] font-bold">
                  Avimukta Kshetra Varanasi
                </h3>
                <p className="mt-1 font-sans text-[13.5px] text-white/90">
                  Continuous Vedic acoustic resonance preserved on the banks of
                  River Ganga.
                </p>
              </div>
            </div>
          </div>

          {/* Right Editorial Copy */}
          <div className="lg:col-span-6">
            <h2 className="mt-3 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[34px] lg:text-[40px]">
              Performed in the{" "}
              <span className="text-veda-primary">Sacred Land of Kashi</span>
            </h2>

            <p className="mt-4 font-sans text-[15px] leading-relaxed text-veda-text/85 sm:text-[16px]">
              Varanasi is the timeless heart of Sanatana Dharma, where sacred
              acoustic vibrations have continued unbroken for thousands of
              years. Veda Structure brings this living heritage within reach of
              every devotee worldwide.
            </p>

            <p className="mt-3 font-sans text-[14.5px] leading-relaxed text-veda-muted">
              We facilitate transparent, organized ritual execution by
              designated Kashi-based scholars versed in Shastric discipline,
              ensuring pure samagri, precise mantra chanting, and dedicated
              gotra sankalpa.
            </p>

            {/* Bullet Highlights */}
            <div className="mt-6 space-y-3">
              {highlights.map((h) => (
                <div key={h} className="flex items-start gap-3">
                  <CheckCircle2
                    size={17}
                    className="mt-0.5 shrink-0 text-veda-primary-hover"
                  />
                  <span className="font-sans text-[14px] font-medium leading-normal text-veda-text">
                    {h}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="mt-8 pt-2">
              <Link
                to="/yagya-puja/kashi"
                className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 font-sans text-[14px] font-bold text-veda-text shadow-[0_4px_18px_rgba(252,163,18,0.32)] transition-all duration-300 hover:bg-veda-primary-hover hover:shadow-[0_6px_24px_rgba(252,163,18,0.42)]"
              >
                <span>Explore Puja in Kashi</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UmbrellaKashiStory;
