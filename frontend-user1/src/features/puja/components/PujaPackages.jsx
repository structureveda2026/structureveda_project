import {
  AlertCircle,
  ArrowRight,
  Check,
  CircleCheck,
  Package,
  Users,
} from "lucide-react";

const getGridClass = (count) => {
  if (count === 1) return "max-w-[520px] mx-auto grid-cols-1";
  if (count === 2) return "max-w-[920px] mx-auto grid-cols-1 md:grid-cols-2";
  if (count === 3) return "max-w-[1180px] mx-auto grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
  return "max-w-[1320px] mx-auto grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
};

const PujaPackages = ({
  packages = [],
  selectedPackageId,
  onSelectPackage,
  onProceed,
  isBookingOpen = true,
}) => {
  const selectedPackage =
    packages.find((p) => String(p.id) === String(selectedPackageId)) || null;

  return (
    <section
      id="packages"
      className="scroll-mt-20 sm:scroll-mt-24 border-b border-veda-border bg-veda-surface-tint px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
    >
      <div className="mx-auto max-w-[1340px]">
        {/* Section Header */}
        <div className="mx-auto mb-9 max-w-[680px] text-center sm:mb-11">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.28em] text-veda-warning">
            <Package size={13} className="text-veda-primary" />
            <span>PARTICIPATION PACKAGES</span>
          </p>
          <h2 className="mt-2 font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-[38px]">
            Select Your Puja Package
          </h2>
          <p className="mt-2 text-[14.5px] text-veda-muted">
            Choose a Sankalp package below and click Proceed to continue to
            your dedicated booking checkout.
          </p>
        </div>

        {!packages || packages.length === 0 ? (
          <div className="mx-auto max-w-[560px] rounded-2xl border border-veda-border bg-veda-surface p-8 text-center">
            <AlertCircle size={28} className="mx-auto mb-2.5 text-veda-primary" />
            <h3 className="font-serif text-[20px] font-semibold text-veda-text">
              Packages Currently Unavailable
            </h3>
            <p className="mt-1.5 text-[13.5px] text-veda-muted">
              Participation tiers have not been configured for this ceremony yet.
            </p>
          </div>
        ) : (
          <>
            {/* Horizontal Package Cards */}
            <div className={`grid gap-4 sm:gap-5 ${getGridClass(packages.length)}`}>
              {packages.map((pkg) => {
                const isSelected = String(selectedPackageId) === String(pkg.id);
                const pkgImage = pkg.image || pkg.imageUrl || pkg.thumbnail || null;
                const devoteeLabel =
                  Number(pkg.maxDevotees) === 1
                    ? "1 Devotee"
                    : `Up to ${pkg.maxDevotees} Devotees`;

                return (
                  <div
                    key={pkg.id}
                    role="button"
                    tabIndex={isBookingOpen ? 0 : -1}
                    aria-pressed={isSelected}
                    onClick={() => isBookingOpen && onSelectPackage(pkg.id)}
                    onKeyDown={(e) => {
                      if (
                        isBookingOpen &&
                        (e.key === "Enter" || e.key === " ")
                      ) {
                        e.preventDefault();
                        onSelectPackage(pkg.id);
                      }
                    }}
                    className={`group relative flex h-full flex-col justify-between rounded-2xl border p-4 sm:p-5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus ${
                      isBookingOpen
                        ? "cursor-pointer"
                        : "cursor-default opacity-80"
                    } ${
                      isSelected
                        ? "border-veda-primary bg-veda-surface ring-2 ring-veda-focus/45 shadow-[0_10px_26px_rgba(252,163,18,0.16)]"
                        : "border-veda-border bg-veda-surface hover:border-veda-primary/70 hover:shadow-sm"
                    }`}
                  >
                    {/* Top Horizontal Row: Optional Image + Main Info + Price & Selection Indicator */}
                    <div className="flex items-start justify-between gap-3.5">
                      <div className="flex min-w-0 items-start gap-3.5">
                        {pkgImage && (
                          <img
                            src={pkgImage}
                            alt={pkg.name}
                            className="h-14 w-14 shrink-0 rounded-xl border border-veda-border object-cover sm:h-16 sm:w-16"
                          />
                        )}
                        <div className="min-w-0">
                          <h3 className="font-serif text-[18px] font-bold leading-snug text-veda-text sm:text-[19px]">
                            {pkg.name}
                          </h3>
                          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface-tint px-2.5 py-0.5 text-[11px] font-semibold text-veda-warning">
                            <Users size={11} className="text-veda-primary" />
                            <span>{devoteeLabel}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-start gap-3">
                        <div className="text-right">
                          <p className="font-serif text-[22px] font-bold leading-none text-veda-text sm:text-[24px]">
                            {pkg.formattedPrice}
                          </p>
                          <p className="mt-1 text-[11px] text-veda-muted">
                            per Sankalp
                          </p>
                        </div>

                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                            isSelected
                              ? "border-veda-primary bg-veda-primary text-veda-text"
                              : "border-veda-border bg-veda-surface group-hover:border-veda-primary"
                          }`}
                        >
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </div>
                      </div>
                    </div>

                    {/* Optional Description & Inclusions */}
                    {(pkg.description ||
                      (Array.isArray(pkg.includes) && pkg.includes.length > 0)) && (
                      <div className="mt-3.5 border-t border-veda-border pt-3">
                        {pkg.description && (
                          <p className="text-[12.5px] leading-relaxed text-veda-muted">
                            {pkg.description}
                          </p>
                        )}

                        {Array.isArray(pkg.includes) && pkg.includes.length > 0 && (
                          <ul className="mt-2.5 space-y-1.5">
                            {pkg.includes.slice(0, 4).map((inc, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-[12px] text-veda-text"
                              >
                                <CircleCheck
                                  size={14}
                                  className="mt-0.5 shrink-0 text-veda-primary"
                                />
                                <span>{inc}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected Package Summary & Prominent Proceed Button */}
            <div className="mx-auto mt-7 max-w-[780px] rounded-2xl border border-veda-border bg-veda-surface p-4 shadow-[0_10px_30px_rgba(62,40,14,0.06)] sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  {selectedPackage ? (
                    <>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-veda-warning">
                        Selected Package
                      </p>
                      <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="font-serif text-[19px] font-bold text-veda-text">
                          {selectedPackage.name}
                        </span>
                        <span className="text-[13px] font-medium text-veda-muted">
                          •{" "}
                          {Number(selectedPackage.maxDevotees) === 1
                            ? "1 Devotee"
                            : `Up to ${selectedPackage.maxDevotees} Devotees`}
                        </span>
                        <span className="font-serif text-[20px] font-bold text-veda-warning">
                          {selectedPackage.formattedPrice}
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="text-[13.5px] font-medium text-veda-muted">
                      Select a participation package above to proceed.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isBookingOpen || !selectedPackage}
                  onClick={() => selectedPackage && onProceed?.(selectedPackage.id)}
                  className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-[0_8px_22px_rgba(252,163,18,0.28)] transition-all hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto cursor-pointer"
                >
                  <span>
                    {isBookingOpen ? "Proceed to Booking" : "Bookings Closed"}
                  </span>
                  {isBookingOpen && <ArrowRight size={16} />}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default PujaPackages;
