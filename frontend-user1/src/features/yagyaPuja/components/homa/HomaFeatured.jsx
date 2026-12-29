import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { all, primary } from "./catalogueConfig";
import Band from "./Band";
import Services from "./Services";
export default function HomaFeatured({ services, status }) {
  const featured = services.filter((s) => s.isFeatured).slice(0, 6);
  return (
    <Band id="homa-services" title="Featured Homa" accent="Ceremonies" tint>
      {status ||
        (featured.length ? (
          <Services items={featured} />
        ) : (
          <p className="text-center">No featured ceremonies at present.</p>
        ))}
      <div className="mt-9 text-center">
        <Link to={all} className={primary}>
          View All Homa Services <ArrowRight size={16} />
        </Link>
      </div>
    </Band>
  );
}
