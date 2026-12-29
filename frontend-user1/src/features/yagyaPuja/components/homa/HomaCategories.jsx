import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { base } from "./catalogueConfig";
import Band from "./Band";
import HomaCategoryCard from "../HomaCategoryCard";
export default function HomaCategories({
  matching,
  status,
  directory = false,
}) {
  return (
    <Band
      id="homa-categories-showcase"
      tint
      title="Explore Homa by"
      accent={directory ? "Category" : "Deity"}
      intro="Browse the traditions and deities represented in the current Homa catalogue."
    >
      {status ||
        (matching.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {matching.slice(0, directory ? matching.length : 6).map((c) => (
              <HomaCategoryCard key={c.slug} category={c} />
            ))}
          </div>
        ) : (
          <p className="text-center">No categories available.</p>
        ))}
      {!directory && matching.length >= 6 && (
        <div className="mt-9 text-center">
          <Link
            to={base + "/all"}
            className="inline-flex items-center gap-2 rounded-full border border-veda-primary bg-white px-6 py-3 text-sm font-bold hover:bg-amber-50"
          >
            View All Homa Categories <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </Band>
  );
}
