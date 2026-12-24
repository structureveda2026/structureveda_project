import { useState } from "react";
import { Sparkles } from "lucide-react";

import pujaDevotionalAltarImg from "../../../../assets/images/puja/puja-devotional-altar.webp.png";
import yagyaFireRitualImg from "../../../../assets/images/yagya/yagya-fire-ritual.webp.png";
import pujaPanditImg from "../../../../assets/images/puja/puja-pandit.webp.png";
import pujaSankalpaImg from "../../../../assets/images/puja/puja-sankalpa.webp.png";
import pujaPrasadImg from "../../../../assets/images/puja/puja-prasad.webp.png";
import pujaGangaImg from "../../../../assets/images/puja-ganga.jpg";

/**
 * SECTION 11: RITUAL GALLERY
 * Balanced visual showcase of existing ritual arrangements, fire offerings, Acharyas, and prasad.
 */
const GALLERY_CATEGORIES = [
  { id: "all", label: "All Moments" },
  { id: "rituals", label: "Rituals & Sacred Fire" },
  { id: "tradition", label: "Acharyas & Prasad" },
];

const GALLERY_ITEMS = [
  {
    id: "consecrated-temple-altar",
    title: "Consecrated Temple Altar",
    category: "rituals",
    categoryLabel: "Rituals & Sacred Fire",
    image: pujaDevotionalAltarImg,
  },
  {
    id: "sacred-fire-havan-kund",
    title: "Sacred Fire Havan Kund",
    category: "rituals",
    categoryLabel: "Rituals & Sacred Fire",
    image: yagyaFireRitualImg,
  },
  {
    id: "learned-vedic-acharyas",
    title: "Learned Vedic Acharyas",
    category: "tradition",
    categoryLabel: "Acharyas & Prasad",
    image: pujaPanditImg,
  },
  {
    id: "personal-gotra-sankalpa",
    title: "Personal Gotra Sankalpa",
    category: "tradition",
    categoryLabel: "Acharyas & Prasad",
    image: pujaSankalpaImg,
  },
  {
    id: "sanctified-prasadam-bhasma",
    title: "Sanctified Prasadam & Bhasma",
    category: "tradition",
    categoryLabel: "Acharyas & Prasad",
    image: pujaPrasadImg,
  },
  {
    id: "kashi-ganga-tirtha-aradhana",
    title: "Kashi Ganga Tirtha Aradhana",
    category: "rituals",
    categoryLabel: "Rituals & Sacred Fire",
    image: pujaGangaImg,
  },
];

const UmbrellaGallery = () => {
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredItems =
    activeCategory === "all"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const gridColumnsClass =
    filteredItems.length <= 2
      ? "mx-auto max-w-[840px] sm:grid-cols-2"
      : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section className="relative border-b border-veda-border bg-veda-background px-5 py-10 sm:px-8 sm:py-10 lg:px-10 lg:py-10 xl:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Section Header */}
        <div className="text-center">
          <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[34px] lg:text-[40px]">
            Ritual <span className="text-veda-primary">Gallery</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-[660px] font-sans text-[15px] leading-relaxed text-veda-muted sm:text-[16px]">
            Visual glimpses of consecrated ritual setups, learned Vedic
            purohits, and sacred offerings across Varanasi and holy kshetras.
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-6 flex items-center justify-center gap-3 text-veda-primary/70"
          >
            <span className="h-px w-10 bg-veda-primary/40 sm:w-14" />
            <span className="text-[12px]">✦</span>
            <span className="h-px w-10 bg-veda-primary/40 sm:w-14" />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
          role="group"
          aria-label="Filter ritual gallery by category"
        >
          {GALLERY_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`cursor-pointer rounded-full px-5 py-2.5 font-sans text-[13px] font-bold transition-all duration-200 ${
                  isActive
                    ? "bg-veda-primary text-veda-text shadow-[0_3px_12px_rgba(252,163,18,0.3)]"
                    : "border border-veda-border bg-veda-surface-tint text-veda-muted hover:border-veda-primary hover:text-veda-text"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        <div className={`mt-10 grid gap-6 ${gridColumnsClass}`}>
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-[20px] border border-veda-border bg-[#1c1209] shadow-[0_4px_16px_rgba(43,36,29,0.06)]"
            >
              <div className="relative h-64 w-full overflow-hidden sm:h-72">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                <div className="absolute right-5 bottom-5 left-5 text-white">
                  <span className="mb-2 inline-block rounded-full border border-veda-secondary/50 bg-[#180f08]/80 px-3 py-0.5 font-sans text-[10.5px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-xs">
                    {item.categoryLabel}
                  </span>
                  <h3 className="font-serif text-[19px] font-bold leading-snug">
                    {item.title}
                  </h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UmbrellaGallery;
