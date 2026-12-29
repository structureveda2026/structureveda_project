import { Gift } from "lucide-react";
import offerings from "../../../../../assets/images/path/step-prasad.webp";

export default function HomaPrasad({ prasad }) {
  if (!prasad) return null;

  return (
    <section
      id="consecrated-prasad"
      aria-labelledby="prasad-title"
      className="border-b border-veda-border bg-white py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface-tint shadow-sm md:grid-cols-[1fr_34%]">
          <div className="self-center px-6 py-7 sm:px-10 sm:py-9">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-veda-warning">
              <Gift size={19} strokeWidth={1.7} aria-hidden="true" />
              Consecrated Shastric Prasad
              <span className="hidden h-px w-12 bg-veda-border sm:block" />
            </div>
            <h2
              id="prasad-title"
              className="mt-3 font-serif text-3xl font-semibold leading-tight text-veda-text sm:text-4xl"
            >
              <span className="text-veda-primary">Prasad</span> for this ceremony
            </h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-veda-muted">
              {prasad}
            </p>
          </div>
          <div className="relative row-start-1 h-36 sm:h-44 md:col-start-2 md:h-auto">
            <img
              src={offerings}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover object-[center_78%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-veda-surface-tint via-transparent to-transparent md:bg-gradient-to-r" />
          </div>
        </div>
      </div>
    </section>
  );
}
