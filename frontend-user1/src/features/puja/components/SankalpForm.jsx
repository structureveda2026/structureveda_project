import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import upcomingPujaService from "../../../services/upcomingPujaService";

const createPrimaryMember = () => ({
  id: "mem-primary",
  relationship: "Primary Devotee",
  fullName: "",
  mobileNumber: "",
  email: "",
  gotra: "",
});

const createAdditionalMember = (index) => ({
  id: `mem-${Date.now()}-${index}`,
  relationship: "Family Member",
  fullName: "",
  gotra: "",
});

const INPUT_CLASS =
  "w-full h-11 rounded-xl border border-veda-border bg-veda-surface px-3.5 text-[14px] text-veda-text placeholder:text-veda-muted/70 outline-none transition focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/25 disabled:bg-veda-surface-tint disabled:text-veda-muted";

const LABEL_CLASS =
  "block text-[12px] font-semibold uppercase tracking-[0.06em] text-veda-muted mb-1.5";

const SankalpForm = ({
  selectedPackage,
  pujaTitle,
  puja,
  onChangePackage,
}) => {
  const maxDevotees = Math.max(1, Number(selectedPackage?.maxDevotees) || 1);
  const isBookingOpen = Boolean(puja?.isBookingOpen);
  const ceremonyTitle = pujaTitle || puja?.name || "Sacred Puja";
  const ceremonyImage =
    puja?.bannerImage || puja?.carouselImages?.[0] || null;
  const ceremonyLocation =
    puja?.templeName || puja?.location || "Kashi Sacred Sanctum";

  const [members, setMembers] = useState([createPrimaryMember()]);
  const [commonData, setCommonData] = useState({
    city: "",
    country: "India",
    sankalpPurpose: "",
  });
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  const handleMemberChange = (index, field, value) => {
    setMembers((prev) =>
      prev.map((m, idx) => (idx === index ? { ...m, [field]: value } : m))
    );
    if (formError) setFormError(null);
  };

  const handleAddDevotee = () => {
    if (members.length >= maxDevotees) return;
    setMembers((prev) => [...prev, createAdditionalMember(prev.length + 1)]);
  };

  const handleRemoveDevotee = (index) => {
    if (index === 0) return;
    setMembers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const validateForm = () => {
    setFormError(null);

    if (!selectedPackage?.id) {
      setFormError("Please select a participation package before booking.");
      return false;
    }

    if (!isBookingOpen) {
      setFormError("Bookings are currently closed for this ceremony.");
      return false;
    }

    const primary = members[0];
    if (!primary?.fullName?.trim()) {
      setFormError("Primary devotee full name is required.");
      return false;
    }

    const phoneDigits = String(primary.mobileNumber || "").replace(/\D/g, "");
    if (!primary.mobileNumber?.trim() || phoneDigits.length < 10) {
      setFormError(
        "Please enter a valid 10-digit WhatsApp / Mobile number for the primary devotee."
      );
      return false;
    }

    for (let i = 1; i < members.length; i++) {
      if (!members[i]?.fullName?.trim()) {
        setFormError(`Full name is required for Additional Devotee #${i}.`);
        return false;
      }
    }

    if (!commonData.city?.trim()) {
      setFormError("Please enter your City / Town for the Sankalp record.");
      return false;
    }

    return true;
  };

  const handleSubmitBooking = async (e) => {
    if (e) e.preventDefault();
    if (submitting || !validateForm()) return;

    setSubmitting(true);
    setFormError(null);

    try {
      const payload = {
        pujaId: puja?.id,
        packageId: selectedPackage?.id,
        members: members.map((m, idx) => ({
          relationship: idx === 0 ? "Primary Devotee" : "Family Member",
          fullName: m.fullName.trim(),
          gotra: m.gotra?.trim() || "",
          mobileNumber: m.mobileNumber?.trim() || "",
          email: m.email?.trim() || "",
        })),
        city: commonData.city.trim(),
        country: commonData.country?.trim() || "India",
        sankalpPurpose: commonData.sankalpPurpose?.trim() || "",
      };

      const res = await upcomingPujaService.bookUpcomingPuja(payload);
      if (res && (res.success || res.data)) {
        setBookingResult(res.data || res);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setFormError(res?.message || "Unable to record your Sankalp booking.");
      }
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        err.message ||
        "An unexpected error occurred while booking. Please try again.";
      setFormError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookAnother = () => {
    setBookingResult(null);
    setMembers([createPrimaryMember()]);
    setCommonData({ city: "", country: "India", sankalpPurpose: "" });
    setFormError(null);
  };

  if (bookingResult) {
    const bookingRef =
      bookingResult.bookingReference || bookingResult.id || "Recorded";
    const paymentStatus = bookingResult.paymentStatus || "Pending";

    return (
      <section className="bg-veda-surface-tint px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-[680px] rounded-[24px] border border-veda-border bg-veda-surface p-7 sm:p-10 shadow-[0_12px_36px_rgba(62,40,14,0.06)]">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-veda-success/10 text-veda-success">
              <CheckCircle2 size={30} />
            </div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.26em] text-veda-warning">
              SANKALP RECORDED
            </p>
            <h1 className="mt-1.5 font-serif text-[28px] font-semibold text-veda-text sm:text-[32px]">
              Sankalp Booking Recorded
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
              Your devotee details for{" "}
              <strong className="text-veda-text">{ceremonyTitle}</strong> have
              been recorded. Payment verification is currently{" "}
              <strong className="text-veda-warning">{paymentStatus}</strong>.
            </p>
          </div>

          <div className="mt-7 space-y-3 rounded-2xl border border-veda-border bg-veda-surface-tint p-5 text-[13.5px]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-veda-border pb-2.5">
              <span className="text-veda-muted">Booking Reference</span>
              <span className="font-mono font-bold text-veda-text">
                {bookingRef}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-veda-border pb-2.5">
              <span className="text-veda-muted">Selected Package</span>
              <span className="font-semibold text-veda-text">
                {selectedPackage.name} ({selectedPackage.formattedPrice})
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-veda-border pb-2.5">
              <span className="text-veda-muted">Devotees</span>
              <span className="font-semibold text-veda-text">
                {members.map((m) => m.fullName.trim()).join(", ")}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-veda-muted">Payment Status</span>
              <span className="inline-flex items-center rounded-full border border-veda-border bg-veda-surface px-3 py-0.5 text-[12px] font-bold text-veda-warning">
                Payment Status: {paymentStatus}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {onChangePackage && (
              <button
                type="button"
                onClick={onChangePackage}
                className="rounded-full border border-veda-border bg-veda-surface px-6 py-2.5 text-[13px] font-bold text-veda-text transition hover:border-veda-primary cursor-pointer"
              >
                Back to Ceremony
              </button>
            )}
            <button
              type="button"
              onClick={handleBookAnother}
              className="rounded-full bg-veda-primary px-6 py-2.5 text-[13px] font-bold text-veda-text transition hover:bg-veda-primary-hover cursor-pointer"
            >
              Book Another Sankalp
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="sankalp-details"
      className="bg-veda-surface-tint px-4 py-8 sm:px-8 sm:py-10 lg:px-10"
    >
      <div className="mx-auto max-w-[1160px]">
        {/* Page Heading */}
        <div className="mb-7 sm:mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-veda-warning">
            SACRED SANKALP CHECKOUT
          </p>
          <h1 className="mt-1.5 font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[34px]">
            Complete Your Puja Booking
          </h1>
          <p className="mt-1.5 text-[14px] text-veda-muted">
            Enter devotee details below for{" "}
            <span className="font-semibold text-veda-text">{ceremonyTitle}</span>.
          </p>
        </div>

        {/* Closed Ceremony Guard */}
        {!isBookingOpen && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-veda-error/30 bg-veda-error/5 p-4 text-[13.5px] text-veda-error">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Bookings Currently Closed</p>
              <p className="mt-0.5 text-[13px]">
                Registrations for this ceremony have closed or reached capacity.
              </p>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmitBooking}
          noValidate
          className="grid items-start gap-7 lg:grid-cols-12"
        >
          {/* LEFT COLUMN (~67%): Compact Single-Page Form Sections */}
          <div className="space-y-5 lg:col-span-8">
            {/* 1. Primary Devotee */}
            <div className="rounded-[22px] border border-veda-border bg-veda-surface p-5 sm:p-7 shadow-[0_8px_28px_rgba(80,60,30,0.04)]">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-veda-border pb-3.5">
                <div>
                  <h2 className="font-serif text-[21px] font-semibold text-veda-text">
                    1. Primary Devotee
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-veda-muted">
                    Main participant for Sankalp chanting and WhatsApp updates.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="primary-full-name" className={LABEL_CLASS}>
                    Full Name *
                  </label>
                  <input
                    id="primary-full-name"
                    type="text"
                    required
                    disabled={!isBookingOpen}
                    placeholder="e.g. Ramesh Chandra Sharma"
                    value={members[0]?.fullName || ""}
                    onChange={(e) =>
                      handleMemberChange(0, "fullName", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="primary-mobile" className={LABEL_CLASS}>
                    WhatsApp / Mobile Number *
                  </label>
                  <input
                    id="primary-mobile"
                    type="tel"
                    required
                    disabled={!isBookingOpen}
                    placeholder="e.g. 9876543210"
                    value={members[0]?.mobileNumber || ""}
                    onChange={(e) =>
                      handleMemberChange(0, "mobileNumber", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="primary-email" className={LABEL_CLASS}>
                    Email (Optional)
                  </label>
                  <input
                    id="primary-email"
                    type="email"
                    disabled={!isBookingOpen}
                    placeholder="e.g. devotee@example.com"
                    value={members[0]?.email || ""}
                    onChange={(e) =>
                      handleMemberChange(0, "email", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="primary-gotra" className={LABEL_CLASS}>
                    Gotra (Optional)
                  </label>
                  <input
                    id="primary-gotra"
                    type="text"
                    disabled={!isBookingOpen}
                    placeholder="Leave blank if unknown"
                    value={members[0]?.gotra || ""}
                    onChange={(e) =>
                      handleMemberChange(0, "gotra", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>

            {/* 2. Additional Devotees (Only when package supports multiple devotees) */}
            {maxDevotees > 1 && (
              <div className="rounded-[22px] border border-veda-border bg-veda-surface p-5 sm:p-7 shadow-[0_8px_28px_rgba(80,60,30,0.04)]">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-veda-border pb-3.5">
                  <div>
                    <h2 className="font-serif text-[21px] font-semibold text-veda-text">
                      2. Additional Devotees
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-veda-muted">
                      Add up to {maxDevotees - 1} additional family{" "}
                      {maxDevotees - 1 === 1 ? "member" : "members"} included in{" "}
                      {selectedPackage.name}.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full border border-veda-border bg-veda-surface-tint px-3 py-1 text-[11.5px] font-bold text-veda-warning">
                      {members.length} / {maxDevotees} Devotees
                    </span>
                    {members.length < maxDevotees && isBookingOpen && (
                      <button
                        type="button"
                        onClick={handleAddDevotee}
                        className="inline-flex items-center gap-1.5 rounded-full border border-veda-primary bg-veda-surface-tint px-3.5 py-1.5 text-[12px] font-bold text-veda-warning transition hover:bg-veda-secondary/20 cursor-pointer"
                      >
                        <Plus size={14} />
                        <span>Add Devotee</span>
                      </button>
                    )}
                  </div>
                </div>

                {members.length === 1 ? (
                  <p className="rounded-xl border border-dashed border-veda-border bg-veda-surface-tint px-4 py-3 text-[13px] text-veda-muted">
                    No additional devotees added yet. Click{" "}
                    <strong className="text-veda-warning">Add Devotee</strong> above
                    if you wish to include family members in this Sankalp.
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {members.slice(1).map((member, idx) => {
                      const memberIndex = idx + 1;
                      return (
                        <div
                          key={member.id}
                          className="rounded-xl border border-veda-border bg-veda-surface-tint p-4"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-veda-warning">
                              Additional Devotee #{memberIndex}
                            </span>
                            {isBookingOpen && (
                              <button
                                type="button"
                                onClick={() => handleRemoveDevotee(memberIndex)}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-veda-error hover:underline cursor-pointer"
                              >
                                <Trash2 size={13} />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>

                          <div className="grid gap-3.5 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor={`member-name-${memberIndex}`}
                                className={LABEL_CLASS}
                              >
                                Full Name *
                              </label>
                              <input
                                id={`member-name-${memberIndex}`}
                                type="text"
                                required
                                disabled={!isBookingOpen}
                                placeholder="Devotee full name"
                                value={member.fullName}
                                onChange={(e) =>
                                  handleMemberChange(
                                    memberIndex,
                                    "fullName",
                                    e.target.value
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`member-gotra-${memberIndex}`}
                                className={LABEL_CLASS}
                              >
                                Gotra (Optional)
                              </label>
                              <input
                                id={`member-gotra-${memberIndex}`}
                                type="text"
                                disabled={!isBookingOpen}
                                placeholder="Same as primary or specify"
                                value={member.gotra}
                                onChange={(e) =>
                                  handleMemberChange(
                                    memberIndex,
                                    "gotra",
                                    e.target.value
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 3. Location & Sankalp */}
            <div className="rounded-[22px] border border-veda-border bg-veda-surface p-5 sm:p-7 shadow-[0_8px_28px_rgba(80,60,30,0.04)]">
              <div className="mb-5 border-b border-veda-border pb-3.5">
                <h2 className="font-serif text-[21px] font-semibold text-veda-text">
                  {maxDevotees > 1
                    ? "3. Location & Sankalp"
                    : "2. Location & Sankalp"}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-veda-muted">
                  Used by the Acharya during Sankalp recitation.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sankalp-city" className={LABEL_CLASS}>
                    City / Town *
                  </label>
                  <input
                    id="sankalp-city"
                    type="text"
                    required
                    disabled={!isBookingOpen}
                    placeholder="e.g. Varanasi"
                    value={commonData.city}
                    onChange={(e) => {
                      setCommonData((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }));
                      if (formError) setFormError(null);
                    }}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="sankalp-country" className={LABEL_CLASS}>
                    Country
                  </label>
                  <input
                    id="sankalp-country"
                    type="text"
                    disabled={!isBookingOpen}
                    placeholder="India"
                    value={commonData.country}
                    onChange={(e) =>
                      setCommonData((prev) => ({
                        ...prev,
                        country: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="sankalp-intention" className={LABEL_CLASS}>
                    Sankalp Intention (Optional)
                  </label>
                  <textarea
                    id="sankalp-intention"
                    rows={3}
                    disabled={!isBookingOpen}
                    placeholder="Any specific prayer, health, peace, or family wish for the Sankalp..."
                    value={commonData.sankalpPurpose}
                    onChange={(e) =>
                      setCommonData((prev) => ({
                        ...prev,
                        sankalpPurpose: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2.5 text-[14px] text-veda-text placeholder:text-veda-muted/70 outline-none transition focus:border-veda-focus focus:ring-2 focus:ring-veda-focus/25 disabled:bg-veda-surface-tint disabled:text-veda-muted"
                  />
                </div>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-veda-error/30 bg-veda-error/5 px-4 py-3 text-[13px] font-medium text-veda-error"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (~33%): Sticky Booking Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface shadow-[0_10px_32px_rgba(80,60,30,0.06)]">
              {ceremonyImage && (
                <div className="relative h-44 w-full overflow-hidden border-b border-veda-border bg-veda-surface-tint">
                  <img
                    src={ceremonyImage}
                    alt={ceremonyTitle}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-veda-warning">
                      BOOKING SUMMARY
                    </p>
                    <h3 className="mt-1 font-serif text-[20px] font-bold leading-snug text-veda-text">
                      {ceremonyTitle}
                    </h3>
                  </div>
                </div>

                {/* Selected Package */}
                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-veda-border bg-veda-surface-tint px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-veda-muted">
                      Selected Package
                    </p>
                    <p className="truncate text-[14px] font-bold text-veda-text">
                      {selectedPackage.name}
                    </p>
                  </div>
                  {onChangePackage && (
                    <button
                      type="button"
                      onClick={onChangePackage}
                      className="shrink-0 text-[12px] font-bold text-veda-warning underline underline-offset-2 hover:text-veda-text cursor-pointer"
                    >
                      Change
                    </button>
                  )}
                </div>

                {/* Ceremony Meta */}
                <div className="mt-4 space-y-2.5 border-b border-veda-border pb-4 text-[13px] text-veda-muted">
                  <div className="flex items-center gap-2.5">
                    <Calendar size={15} className="shrink-0 text-veda-primary" />
                    <span>{puja?.formattedDate || "Upcoming Ceremony"}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-veda-primary" />
                    <span>{ceremonyLocation}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Users size={15} className="shrink-0 text-veda-primary" />
                    <span>
                      {maxDevotees === 1
                        ? "1 Devotee Included"
                        : `${members.length} of ${maxDevotees} Devotees`}
                    </span>
                  </div>
                </div>

                {/* Actual Package Inclusions */}
                {Array.isArray(selectedPackage.includes) &&
                  selectedPackage.includes.length > 0 && (
                    <div className="mt-4 border-b border-veda-border pb-4">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-veda-muted">
                        Package Inclusions
                      </p>
                      <ul className="space-y-1.5">
                        {selectedPackage.includes.map((inc, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-[12.5px] text-veda-text"
                          >
                            <CheckCircle2
                              size={14}
                              className="mt-0.5 shrink-0 text-veda-primary"
                            />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                {/* Total Payable */}
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-veda-muted">
                    Total Payable Amount
                  </span>
                  <span className="font-serif text-[26px] font-bold text-veda-text">
                    {selectedPackage.formattedPrice}
                  </span>
                </div>

                {/* Prominent Confirm Booking Button */}
                <button
                  type="submit"
                  disabled={submitting || !isBookingOpen}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-veda-primary px-6 py-3.5 text-[14.5px] font-bold text-veda-text shadow-[0_10px_24px_rgba(252,163,18,0.28)] transition hover:bg-veda-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      <span>Recording Booking...</span>
                    </>
                  ) : (
                    <span>
                      {isBookingOpen ? "Confirm Booking" : "Bookings Closed"}
                    </span>
                  )}
                </button>

                <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[11.5px] text-veda-muted">
                  <ShieldCheck size={14} className="text-veda-primary" />
                  <span>Authentic Kashi Vedic Sankalp</span>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
};

export default SankalpForm;
