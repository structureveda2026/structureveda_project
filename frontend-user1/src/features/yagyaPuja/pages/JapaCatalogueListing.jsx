import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import catalogue from "../../../services/japaCatalogueService";
import JapaHero from "../components/japa/JapaHero";
import JapaCategorySection from "../components/japa/JapaCategorySection";
import JapaAnushthanPlanner from "../components/japa/JapaAnushthanPlanner";
import JapaJourneySection from "../components/japa/JapaJourneySection";
import JapaParticipationSection from "../components/japa/JapaParticipationSection";
import JapaArrangementsSection from "../components/japa/JapaArrangementsSection";
import JapaFAQAndCTA from "../components/japa/JapaFAQAndCTA";
import PujaKashiSection from "../components/PujaKashiSection";

export default function JapaCatalogueListing() {
  const [params] = useSearchParams();
  const [categories, setCategories] = useState(null);
  const [services, setServices] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    document.title = "Japa & Mantra Chanting in Kashi | Veda Structure";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let active = true;
    catalogue
      .getJapaCategories()
      .then((items) => {
        if (active) setCategories(Array.isArray(items) ? items : []);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    catalogue
      .getJapaServices({ limit: 50 })
      .then((result) => {
        if (!result?.success || !Array.isArray(result.services))
          throw new Error("Invalid Japa catalogue");
        if (active)
          setServices(result.services.filter((item) => item.slug && item.name));
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <div className="bg-veda-background text-veda-text">
      <JapaHero />
      <JapaCategorySection categories={categories}>
        {/* <JapaAnushthanPlanner
          key={params.get("search") || ""}
          initialSearch={params.get("search") || ""}
          services={services}
          failed={failed}
          retry={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        /> */}
      </JapaCategorySection>
      <JapaJourneySection />
      <JapaParticipationSection />
      <PujaKashiSection />
      {/* <JapaArrangementsSection /> */}
      <JapaFAQAndCTA />
    </div>
  );
}
