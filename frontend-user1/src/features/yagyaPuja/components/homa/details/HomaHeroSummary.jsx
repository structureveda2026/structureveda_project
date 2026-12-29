import { Flame, ArrowRight } from "lucide-react";
import RitualRichTextDescription from "../../RitualRichTextDescription";
import HomaSpecifications from "./HomaSpecifications";
export default function HomaHeroSummary({ service, price, onBook }) {
  const words = service.name.trim().split(/\s+/);
  const accent = words.pop();
  return (
    <div className="lg:col-span-6 space-y-4 sm:space-y-5">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-veda-surface-tint border border-veda-border text-[11px] font-bold uppercase tracking-[0.2em] text-veda-warning mb-2.5">
          <Flame size={19} fill="currentColor" className="text-veda-primary" />
          <span>{service.homaType || "Vedic Fire Ceremony"}</span>
        </div>
        <h1 className="font-serif text-[30px] sm:text-[34px] lg:text-[clamp(40px,3.8vw,56px)] font-bold text-veda-text leading-[1.2] tracking-tight mb-1.5">
          {words.join(" ")} <span className="text-veda-primary">{accent}</span>
        </h1>
        <RitualRichTextDescription
          content={service.shortDescription || service.description}
          className="text-sm! sm:text-base! leading-relaxed! line-clamp-3 mb-4"
        />
        <HomaSpecifications service={service} />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-veda-border pt-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-veda-muted">
              Starting Dakshina
            </p>
            <strong className="font-serif text-4xl">{price}</strong>
          </div>
          <button
            type="button"
            onClick={onBook}
            className="inline-flex w-full justify-center sm:w-auto items-center gap-2 rounded-full bg-veda-primary px-7 py-3.5 font-bold cursor-pointer shadow-lg shadow-orange-500/20 transition hover:brightness-105"
          >
            Book This Homa <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
