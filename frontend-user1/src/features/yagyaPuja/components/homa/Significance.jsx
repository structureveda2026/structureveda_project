import { Flower2, Flame, BookOpen, HandHeart } from "lucide-react";
import Band from "./Band";
import fire from "../../../../assets/images/homa/homa-hero-morning-sanctum.jpg";
export default function Significance() {
  return (
    <Band title="Significance of" accent="Homa">
      <div className="grid gap-7 lg:grid-cols-[2fr_3fr]">
        <img
          src={fire}
          loading="lazy"
          alt="Sacred fire in a Homa Kund"
          className="h-64 w-full rounded-3xl object-cover lg:h-full lg:max-h-96"
        />
        <div className="grid gap-5 sm:grid-cols-2">
          {[
            [
              Flame,
              "Agni",
              "The sacred fire is the focus of the ritual. In Vedic tradition, Agni carries the offerings to the deity.",
            ],
            [
              BookOpen,
              "Mantra",
              "The chosen mantras guide the rhythm of the ceremony and the timing of each offering.",
            ],
            [
              Flower2,
              "Ahuti",
              "An Ahuti is an offering placed into the fire. Its ingredients depend on the tradition and deity.",
            ],
            [
              HandHeart,
              "Sankalp",
              "The devotee's intention gives the recitation and offerings a personal purpose.",
            ],
          ].map(([Icon, title, text]) => (
            <article
              key={title}
              className="rounded-2xl border border-veda-border bg-veda-surface-tint p-6"
            >
              <h3 className="flex items-center gap-3 font-serif text-2xl font-semibold">
                <Icon className="text-veda-warning" />
                {title}
              </h3>
              <p className="mt-3 leading-relaxed text-veda-muted">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </Band>
  );
}
