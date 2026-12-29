import { ChevronDown } from "lucide-react";
import Band from "./Band";
const questions = [
  [
    "What is Homa?",
    "Homa is a sacred fire ceremony in which a priest offers prescribed materials into Agni while reciting mantras.",
  ],
  [
    "Is Homa the same as Havan?",
    "The two names often refer to the same fire offering. Regional usage and ritual traditions vary.",
  ],
  [
    "What is Ahuti?",
    "Each offering placed into the sacred fire with a mantra is called an Ahuti.",
  ],
  [
    "Is Samagri included?",
    "Check the materials listed for the ceremony. Optional items may require separate arrangements.",
  ],
  [
    "Can I book online?",
    "Yes. Open a ceremony and select Book This Homa. For participation from home, choose a service with a remote option.",
  ],
  [
    "Can I select a date?",
    "Choose from the dates available during booking. The schedule depends on the ceremony and the availability of the priests.",
  ],
];

export default function HomaFaq() {
  return (
    <Band title="Frequently Asked" accent="Questions" tint>
      <div className="mx-auto  grid max-w-6xl  items-start gap-4 md:grid-cols-2">
        {questions.map(([q, a]) => (
          <details
            key={q}
            className="group bg-[#ffff] rounded-2xl border border-veda-border p-5 open:bg-veda-surface-tint"
          >
            <summary className="flex cursor-pointer  list-none items-center justify-between gap-3 font-semibold">
              {q}
              <ChevronDown
                className="shrink-0 text-veda-warning group-open:rotate-180"
                size={18}
              />
            </summary>
            <p className="mt-4 leading-relaxed text-veda-muted">{a}</p>
          </details>
        ))}
      </div>
    </Band>
  );
}
