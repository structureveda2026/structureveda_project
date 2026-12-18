import content from "../../data/japaLanding.json";
import JapaSection from "./JapaSection";
import { ScrollText, Flame, Flower2, Sparkles, BadgeCheck } from "lucide-react";
import JapaSignificanceSection from "./JapaSignificanceSection";

const icons = [ScrollText, Flame, Flower2, Sparkles, BadgeCheck];

export default function JapaJourneySection() {
  return (
    <>
      <JapaSignificanceSection />
    </>
  );
}
