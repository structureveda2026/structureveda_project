import { MapPin, Landmark, ScrollText, BookOpen, Globe } from "lucide-react";
import kashiPilgrimageImg from "../../../assets/images/puja-kashi.jpg";

const KASHI_FEATURES = [
  {
    id: "traditional-practices",
    title: "Traditional Ritual Practices",
    description:
      "Ceremonies conducted according to the relevant ritual tradition.",
    Icon: Landmark,
  },
  {
    id: "sankalp-participation",
    title: "Sankalp-Based Participation",
    description:
      "Where available, participant details and sankalp information may be included in the ceremony.",
    Icon: ScrollText,
  },
  {
    id: "clear-information",
    title: "Clear Ritual Information",
    description:
      "Understand the purpose, process, duration, and participation options before booking.",
    Icon: BookOpen,
  },
  {
    id: "online-participation",
    title: "Online Participation",
    description:
      "Selected Yagya ceremonies offer participation options for devotees who cannot travel to Kashi.",
    Icon: Globe,
  },
];

export default function YagyaWhyChooseKashiSection() {
  return (
    <section
      id="why-choose-yagya-in-kashi"
      aria-labelledby="kashi-heading"
      className="border-b border-veda-border bg-veda-background px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 xl:px-12"
    >
      <div className="mx-auto grid max-w-[1280px] items-center gap-7 lg:grid-cols-[3fr_2fr] lg:gap-x-12 lg:gap-y-6 xl:gap-x-16">
        <header>
          <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8F6518]">
            <span aria-hidden="true" className="flex shrink-0 items-center">
              <span className="h-px w-8 bg-veda-secondary" />
              <span className="size-1.5 rotate-45 bg-veda-primary" />
            </span>
            Participate in a Sacred Vedic Tradition
          </div>

          <h2
            id="kashi-heading"
            className="mt-3 text-balance font-serif text-3xl font-bold tracking-tight text-veda-text sm:text-4xl md:text-[42px] md:leading-[1.16]"
          >
            Why Choose Yagya in <em className="text-veda-primary">Kashi?</em>
          </h2>

          <div className="mt-4 space-y-2 text-[15px] leading-relaxed text-veda-muted sm:text-base">
            <p>
              Kashi, also known as Varanasi, is one of the most revered
              pilgrimage destinations in Hindu tradition. Devotees visit the
              city to participate in worship, pilgrimage, and sacred ceremonies.
            </p>
            <p>
              Veda Structure helps devotees explore traditional Yagya
              offerings performed in this spiritual setting.
            </p>
          </div>
        </header>

        <figure className="relative isolate h-56 overflow-hidden rounded-2xl rounded-tl-[88px] sm:h-72 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-full lg:rounded-tl-[150px]">
          <img
            src={kashiPilgrimageImg}
            alt="Temple architecture and ceremonial marigold garlands in Kashi, Varanasi"
            className="absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#2B180A]/80 via-transparent to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-2 rounded-xl rounded-tl-[80px] border border-white/50 lg:rounded-tl-[142px]"
          />
          <figcaption className="absolute inset-x-7 bottom-6 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white sm:bottom-8">
            <MapPin size={17} className="text-veda-secondary" aria-hidden="true" />
            Kashi • Varanasi
            <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-veda-secondary/80 to-transparent" />
          </figcaption>
        </figure>

        <ul className="grid gap-x-7 gap-y-5 border-t border-veda-border pt-6 sm:grid-cols-2 lg:col-start-1">
          {KASHI_FEATURES.map(({ id, title, description, Icon }) => (
            <li key={id} className="flex items-start gap-3">
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-warning">
                <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-serif text-[19px] font-bold leading-tight text-veda-text">
                  {title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-veda-muted">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
