import { MapPin, Compass, ArrowRight, ShieldCheck, Waves } from "lucide-react";
import pujaKashiImg from "../../../assets/images/puja-kashi.jpg";

const JapaKashiSection = ({ onSelectMode }) => {
  return (
    <section className="relative overflow-hidden border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Header */}
        <div className="mx-auto max-w-[760px] text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
            <MapPin size={12} className="text-veda-primary-hover" />
            <span>KASHI • VARANASI</span>
          </div>
          <h2 className="mt-3 font-serif text-[28px] font-semibold text-veda-text sm:text-[36px] lg:text-[40px]">
            Perform Your Mantra Japa in Kashi
          </h2>
          <p className="mx-auto mt-3 max-w-[640px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            For devotees who wish to undertake a structured Mantra Japa in Kashi, selected Japa services can be arranged according to the available Mantra, Sankalpa, schedule and location.
          </p>
        </div>

        {/* 2 Modes Grid: Visiting Kashi vs Cannot Visit Kashi */}
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {/* Card 1: Visiting Kashi */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-veda-border bg-veda-surface p-7 shadow-[0_8px_25px_rgba(43,36,29,0.06)] transition duration-300 hover:border-veda-primary hover:shadow-[0_12px_32px_rgba(252,163,18,0.12)]">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-veda-surface-tint px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-warning">
                  IN-PERSON DEVOTION
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary-hover">
                  <Waves size={18} />
                </div>
              </div>

              <h3 className="mt-5 font-serif text-[24px] font-bold text-veda-text">
                Visiting Kashi
              </h3>

              <p className="mt-2.5 text-[14px] leading-relaxed text-veda-muted">
                Plan your Japa around your Kashi visit. Participate in the preliminary Sankalpa along the sacred ghats and witness dedicated Acharyas conducting the prescribed recitations.
              </p>

              <ul className="mt-5 space-y-2 text-[12.5px] text-veda-muted">
                <li className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-veda-primary-hover" />
                  <span>Physical presence at commencement and Purnahuti</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-veda-primary-hover" />
                  <span>Arranged at traditional Kashi ritual centers</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-veda-border">
              <button
                type="button"
                onClick={() => onSelectMode && onSelectMode("kashi")}
                className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-6 py-3 text-[13px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover cursor-pointer"
              >
                <span>Plan My Kashi Japa</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Card 2: Cannot Visit Kashi */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-veda-border bg-veda-surface p-7 shadow-[0_8px_25px_rgba(43,36,29,0.06)] transition duration-300 hover:border-veda-primary hover:shadow-[0_12px_32px_rgba(252,163,18,0.12)]">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-veda-surface-tint px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-veda-warning">
                  SERVICE-SPECIFIC REMOTE PARTICIPATION
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-veda-surface-tint text-veda-primary-hover">
                  <Compass size={18} />
                </div>
              </div>

              <h3 className="mt-5 font-serif text-[24px] font-bold text-veda-text">
                Cannot Visit Kashi
              </h3>

              <p className="mt-2.5 text-[14px] leading-relaxed text-veda-muted">
                Explore selected Japa services that may be arranged remotely. Your Sankalpa is formally taken by proxy in your name and Gotra with rigorous tracking and daily updates.
              </p>

              <ul className="mt-5 space-y-2 text-[12.5px] text-veda-muted">
                <li className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-veda-primary-hover" />
                  <span>Formal Sankalpa by Gotra & Name</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-veda-primary-hover" />
                  <span>Applicable documentation and optional dispatch where supported</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-veda-border">
              <button
                type="button"
                onClick={() => onSelectMode && onSelectMode("remote")}
                className="inline-flex items-center gap-2 rounded-full border border-veda-primary bg-veda-surface px-6 py-3 text-[13px] font-bold text-veda-text transition hover:bg-veda-primary cursor-pointer"
              >
                <span>Explore Remote Japa</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Shastric Rule Clarification */}
        <div className="mx-auto mt-8 max-w-[800px] text-center text-[12.5px] text-veda-muted">
          <p>
            * Remote availability is service-specific and dependent on scholar scheduling. Veda Structure maintains authentic ritual execution without making speculative claims of guaranteed physical temple tie-ups.
          </p>
        </div>
      </div>
    </section>
  );
};

export default JapaKashiSection;
