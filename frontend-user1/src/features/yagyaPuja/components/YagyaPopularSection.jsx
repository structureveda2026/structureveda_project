
import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import yagyaCatalogueService from "../../../services/yagyaCatalogueService";
import { getFeaturedYagyaServices } from "../data/yagyaCatalogueData";
import YagyaServiceCard from "./YagyaServiceCard";

/**
 * YagyaPopularSection Component
 * Displays a curated preview of maximum 3 featured Yagya services.
 */
const YagyaPopularSection = () => {
  const [popularServices, setPopularServices] = useState(() => {
    return getFeaturedYagyaServices().slice(0, 3);
  });

  useEffect(() => {
    let isMounted = true;

    yagyaCatalogueService
      .getYagyaServices({ isFeatured: true, limit: 3 })
      .then((res) => {
        if (isMounted && res?.services?.length > 0) {
          setPopularServices(res.services.slice(0, 3));
        }
      })
      .catch((err) => {
        console.error("Could not load featured yagya preview:", err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (popularServices.length === 0) return null;

  return (
    <section className="border-b border-veda-border bg-[#fffff] px-5 py-5 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
      <div className="mx-auto max-w-[1400px]">

        {/* Centered Section Header */}
        <div className="mx-auto max-w-[760px] text-center">

          {/* Heading */}
          <h2
            className="font-serif text-[30px] font-semibold leading-[1.14] tracking-[-0.02em] text-veda-text sm:text-[36px] lg:text-[42px]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            Popular{" "}
            <span className="text-veda-primary-hover">
              Yagya
            </span>
          </h2>

          {/* Description */}
          <p className="mx-auto mt-3 max-w-[650px] text-[14px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Explore our most requested multi-day Vedic Yagyas, performed
            with prescribed Shastric Vidhi, sacred Agni Ahutis, and
            personalized Gotra Sankalpa.
          </p>

          {/* Decorative Divider */}
          <div className="mx-auto mt-5 flex items-center justify-center gap-2">
            <span className="h-px w-10 bg-veda-secondary/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-veda-primary" />
            <span className="h-px w-10 bg-veda-secondary/60" />
          </div>
        </div>

        {/* Three Featured Yagya Cards - Single Row on Desktop */}
        <div className="mt-9 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:gap-7">
          {popularServices.slice(0, 3).map((service) => (
            <YagyaServiceCard
              key={`popular-yagya-${service.id || service.slug}`}
              service={service}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default YagyaPopularSection;
