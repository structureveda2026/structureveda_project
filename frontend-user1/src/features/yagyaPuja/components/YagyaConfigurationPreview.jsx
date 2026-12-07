import { useState } from "react";
import { Sparkles, Calendar, Clock, MapPin, Users, Package, Gift, ArrowRight, Info, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { YAGYA_CATALOGUE_LIST } from "../data/yagyaCatalogueData";

const YagyaConfigurationPreview = () => {
  const defaultYagya = YAGYA_CATALOGUE_LIST[0]; // Maha Mrityunjaya Yagya
  const [selectedSlug, setSelectedSlug] = useState(defaultYagya.slug);

  const activeYagya = YAGYA_CATALOGUE_LIST.find((y) => y.slug === selectedSlug) || defaultYagya;

  return (
    <section className="border-b border-veda-border bg-veda-background px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Section Header */}
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
            TRANSPARENT ARCHITECTURE
          </p>
          <h2 className="mt-2.5 font-serif text-[28px] font-semibold text-veda-text sm:text-[36px] lg:text-[40px]">
            Know Your Yagya Plan Before You Book
          </h2>
          <p className="mx-auto mt-3 max-w-[680px] text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
            Preview how your multi-day Yagya configuration parameters unite into a cohesive, disciplined plan.
          </p>
        </div>

        {/* Yagya Selector Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {YAGYA_CATALOGUE_LIST.slice(0, 4).map((yagya) => (
            <button
              key={yagya.slug}
              type="button"
              onClick={() => setSelectedSlug(yagya.slug)}
              className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium transition cursor-pointer ${
                selectedSlug === yagya.slug
                  ? "bg-veda-text text-veda-surface shadow-xs"
                  : "border border-veda-border bg-veda-surface text-veda-muted hover:border-veda-primary hover:text-veda-text"
              }`}
            >
              {yagya.name}
            </button>
          ))}
        </div>

        {/* Premium Preview Card */}
        <div className="mx-auto mt-10 max-w-[780px] overflow-hidden rounded-[28px] border border-veda-border bg-veda-surface shadow-[0_12px_36px_rgba(43,36,29,0.08)]">
          {/* Card Header */}
          <div className="border-b border-veda-border bg-gradient-to-r from-veda-surface-tint via-veda-surface-tint/70 to-veda-secondary/20 px-6 py-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-veda-primary-hover" />
                <span className="text-[11.5px] font-bold uppercase tracking-[0.2em] text-veda-warning">
                  YOUR YAGYA PLAN
                </span>
              </div>
              <span className="rounded-full bg-veda-text px-3 py-0.5 text-[11px] font-semibold text-veda-surface-tint">
                Architecture Preview
              </span>
            </div>
            <h3 className="mt-2 font-serif text-[24px] font-bold text-veda-text sm:text-[28px]">
              {activeYagya.name}
            </h3>
            <p className="text-[13px] text-veda-muted">
              Purpose: <strong className="text-veda-text">{activeYagya.purpose}</strong>
            </p>
          </div>

          {/* Configuration Grid */}
          <div className="grid gap-px bg-veda-border sm:grid-cols-2">
            {/* Duration */}
            <div className="flex items-start gap-3 bg-veda-surface p-5">
              <Calendar size={18} className="mt-0.5 shrink-0 text-veda-primary-hover" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Duration
                </span>
                <span className="text-[14.5px] font-semibold text-veda-text">
                  7 Days
                </span>
              </div>
            </div>

            {/* Daily Ritual */}
            <div className="flex items-start gap-3 bg-veda-surface p-5">
              <Clock size={18} className="mt-0.5 shrink-0 text-veda-primary-hover" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Daily Ritual
                </span>
                <span className="text-[14.5px] font-semibold text-veda-text">
                  5 Hours / Day
                </span>
              </div>
            </div>

            {/* Start Date */}
            <div className="flex items-start gap-3 bg-veda-surface p-5">
              <Calendar size={18} className="mt-0.5 shrink-0 text-veda-primary-hover" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Start Date (Sample Preview)
                </span>
                <span className="text-[14.5px] font-semibold text-veda-text">
                  12 September 2026
                </span>
              </div>
            </div>

            {/* Expected Completion */}
            <div className="flex items-start gap-3 bg-veda-surface p-5">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-veda-primary-hover" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Expected Completion (Sample Preview)
                </span>
                <span className="text-[14.5px] font-semibold text-veda-text">
                  18 September 2026
                </span>
              </div>
            </div>

            {/* Pandit Team */}
            <div className="flex items-start gap-3 bg-veda-surface p-5">
              <Users size={18} className="mt-0.5 shrink-0 text-veda-primary-hover" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Pandit Team
                </span>
                <span className="text-[14.5px] font-semibold text-veda-text">
                  As Required
                </span>
              </div>
            </div>

            {/* Samagri */}
            <div className="flex items-start gap-3 bg-veda-surface p-5">
              <Package size={18} className="mt-0.5 shrink-0 text-veda-primary-hover" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Samagri
                </span>
                <span className="text-[14.5px] font-semibold text-veda-text">
                  Included
                </span>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-start gap-3 bg-veda-surface p-5">
              <MapPin size={18} className="mt-0.5 shrink-0 text-veda-primary-hover" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Location
                </span>
                <span className="text-[14.5px] font-semibold text-veda-text">
                  Kashi
                </span>
              </div>
            </div>

            {/* Prasad */}
            <div className="flex items-start gap-3 bg-veda-surface p-5">
              <Gift size={18} className="mt-0.5 shrink-0 text-veda-primary-hover" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Prasad
                </span>
                <span className="text-[14.5px] font-semibold text-veda-text">
                  Optional
                </span>
              </div>
            </div>

            {/* Availability */}
            <div className="flex items-start gap-3 bg-veda-surface p-5 sm:col-span-2">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-veda-warning" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Availability Status (Illustrative Preview)
                </span>
                <span className="text-[14.5px] font-semibold text-veda-warning">
                  Calendar Availability Slot (To be verified during future booking engine)
                </span>
              </div>
            </div>
          </div>

          {/* Total & Action Footer */}
          <div className="border-t border-veda-border bg-veda-surface-tint p-6 sm:p-8">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-muted">
                  Illustrative Starting Price
                </span>
                <span className="font-serif text-[28px] font-bold text-veda-text">
                  {activeYagya.formattedPrice}
                </span>
              </div>

              <Link
                to={`/yagya-puja/yagya/${activeYagya.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[13.5px] font-bold text-veda-text shadow-[0_4px_16px_rgba(252,163,18,0.32)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <span>Continue Booking</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-veda-muted">
              <Info size={13} className="text-veda-warning" />
              <span>Illustrative architecture preview. Live dates, real-time priest availability, and calculated pricing will be generated by the booking engine.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YagyaConfigurationPreview;
