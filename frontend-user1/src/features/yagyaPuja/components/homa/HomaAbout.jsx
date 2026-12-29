import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Band from "./Band";
export default function HomaAbout() {
  const [expanded, expand] = useState(false);
  return (
    <Band title="About" accent="Homa & Havan">
      <div className="mx-auto max-w-5xl space-y-4 leading-8 text-veda-muted">
        <h3 className="font-serif text-2xl font-semibold text-veda-text">
          What is Homa?
        </h3>
        <p>
          Homa, also called Havan in many traditions, is a Vedic fire ritual. A
          priest prepares the Homa Kund, kindles Agni and recites the mantras
          prescribed for the ceremony.
        </p>
        <p>
          Each offering into the fire is an Ahuti. The devotee's Sankalp gives
          the ceremony its intention, while the text and tradition guide the
          choice of offerings.
        </p>
        {expanded && (
          <p>
            A Yagya may bring together several forms of worship, recitations and
            offerings. Homa focuses on the fire offering itself and can also
            form part of a larger Yagya.
          </p>
        )}
        <button
          aria-expanded={expanded}
          className="mx-auto flex items-center gap-2 text-sm font-semibold text-veda-warning"
          onClick={() => expand(!expanded)}
        >
          {expanded ? "See Less" : "See More"}
          <ChevronDown size={16} className={expanded ? "rotate-180" : ""} />
        </button>
      </div>
    </Band>
  );
}
