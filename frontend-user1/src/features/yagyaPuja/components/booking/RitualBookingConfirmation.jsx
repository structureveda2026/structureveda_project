import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Sparkles,
  Calendar,
  Clock,
  Users,
  MapPin,
  CreditCard,
  Copy,
  Check,
  Printer,
  ArrowRight,
  Home,
  BookOpen,
  ShieldCheck,
  User,
} from "lucide-react";
import { useRitualBooking } from "../../context/RitualBookingContext";

const RitualBookingConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    serviceType,
    service,
    configuration,
    yajmanDetails,
    confirmedBooking,
    bookingReference,
    priceBreakdown,
    resetBooking,
  } = useRitualBooking();

  const [copied, setCopied] = useState(false);

  // Authoritative reference and data from backend response
  const activeRef =
    confirmedBooking?.bookingReference || bookingReference || "VEDA-PUJA-CONFIRMED";
  const isJapa =
    serviceType === "JAPA" ||
    activeRef.startsWith("VEDA-JAPA-") ||
    confirmedBooking?.serviceType === "JAPA";
  const isYagya =
    serviceType === "YAGYA" ||
    activeRef.startsWith("VEDA-YAGYA-") ||
    confirmedBooking?.serviceType === "YAGYA";
  const isPath =
    serviceType === "PATH" ||
    activeRef.startsWith("VEDA-PATH-") ||
    confirmedBooking?.serviceType === "PATH";
  const isHoma =
    serviceType === "HOMA" ||
    activeRef.startsWith("VEDA-HOMA-") ||
    confirmedBooking?.serviceType === "HOMA";
  const isSpecialPuja =
    Boolean(location.state?.specialPujaContext) ||
    location.pathname.includes("/special-puja");
  const isRegularPuja = !isJapa && !isYagya && !isPath && !isHoma && !isSpecialPuja;
  const useVedaTokens = isRegularPuja || isYagya || isJapa || isPath || isHoma;
  const serviceName =
    confirmedBooking?.serviceName ||
    service?.name ||
    (isJapa ? "Sacred Vedic Japa" : isYagya ? "Sacred Vedic Yagya" : "Sacred Vedic Ceremony");
  const bookingDate =
    confirmedBooking?.bookingDate ||
    confirmedBooking?.configuration?.commencementDate ||
    confirmedBooking?.configuration?.date ||
    configuration?.bookingDate ||
    "";
  const bookingTime =
    confirmedBooking?.bookingTime ||
    confirmedBooking?.configuration?.timeSlot ||
    configuration?.bookingTime ||
    "";
  const completionDate =
    confirmedBooking?.configuration?.completionDate ||
    confirmedBooking?.sankalpDetails?.japaMetadata?.completionDate ||
    confirmedBooking?.sankalpDetails?.yagyaMetadata?.completionDate ||
    configuration?.completionDate ||
    null;
  const customerName =
    confirmedBooking?.customerName ||
    confirmedBooking?.yajman?.name ||
    yajmanDetails?.name ||
    "Devotee";

  const mantra =
    confirmedBooking?.configuration?.mantra ||
    confirmedBooking?.sankalpDetails?.japaMetadata?.mantra ||
    confirmedBooking?.sankalp?.japaMetadata?.mantra ||
    confirmedBooking?.mantra ||
    configuration?.mantra ||
    service?.mantra ||
    "";

  const dailyCapacity =
    confirmedBooking?.configuration?.totalDailyCapacity ||
    confirmedBooking?.sankalpDetails?.japaMetadata?.totalDailyCapacity ||
    confirmedBooking?.sankalp?.japaMetadata?.totalDailyCapacity ||
    configuration?.totalDailyCapacity ||
    0;

  const requiredDays =
    confirmedBooking?.configuration?.requiredDays ||
    confirmedBooking?.sankalpDetails?.japaMetadata?.requiredDays ||
    confirmedBooking?.sankalp?.japaMetadata?.requiredDays ||
    configuration?.requiredDays ||
    1;

  // Authoritative amount strictly from backend
  const authoritativeAmount =
    confirmedBooking?.amount != null
      ? confirmedBooking.amount
      : confirmedBooking?.totalAmount != null
      ? confirmedBooking.totalAmount
      : priceBreakdown?.totalAmount != null
      ? priceBreakdown.totalAmount
      : priceBreakdown?.calculatedAmount != null
      ? priceBreakdown.calculatedAmount
      : 0;

  const paymentStatus = confirmedBooking?.paymentStatus || "Paid";
  const bookingStatus = confirmedBooking?.bookingStatus || "Confirmed";

  // Format canonical arrangement mode
  const getArrangementLabel = (mode) => {
    switch (mode) {
      case "remote":
        return "Remote Sankalpa (Live Stream)";
      case "kashi":
        return "Kashi Sacred Ghats & Shrines (Varanasi)";
      case "customer_home":
        return "Devotee Residence / Private Premises";
      case "temple":
        return "Consecrated Mandir / Temple Premises";
      case "veda_structure":
        return "Veda Structure Ashram & Spiritual Centre";
      case "other":
        return "Other Sacred Designated Venue";
      default:
        return mode || "Vedic Sanctuary";
    }
  };

  const arrangementLabel = getArrangementLabel(
    configuration?.locationType || configuration?.arrangementMode || "remote",
  );

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return "Scheduled with Acharyas";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const handleCopy = () => {
    if (!activeRef) return;
    navigator.clipboard?.writeText(activeRef).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleBookAnother = () => {
    resetBooking();
    if (service?.slug) {
      navigate(`/yagya-puja/${isJapa ? "japa" : isYagya ? "yagya" : "puja"}/${service.slug}`);
    } else {
      navigate(isJapa ? "/yagya-puja/japa" : isYagya ? "/yagya-puja/yagya" : "/yagya-puja/puja");
    }
  };

  return (
    <div
      className={`min-h-screen pb-24 pt-6 sm:pb-32 sm:pt-10 ${
        useVedaTokens ? "bg-veda-background" : "bg-[#fffaf0]"
      }`}
    >
      <div className="mx-auto max-w-[820px] px-4 sm:px-6">
        {/* Printable Card Container */}
        <div
          className={`overflow-hidden rounded-[26px] border-2 ${
            useVedaTokens
              ? "border-veda-border bg-veda-surface shadow-[0_12px_40px_rgba(43,36,29,0.08)]"
              : "border-[#e6cca6] bg-[#fffdfa] shadow-[0_12px_40px_rgba(80,60,30,0.08)]"
          }`}
        >
          {/* Header Banner */}
          <div className="relative bg-gradient-to-b from-[#2b241d] to-[#1c1611] px-6 py-10 text-center text-white sm:px-10">
            {/* Auspicious background glow */}
            <div
              className={`absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] via-transparent to-transparent pointer-events-none ${
                useVedaTokens ? "from-veda-primary/20" : "from-[#eab12c]/20"
              }`}
            />

            {/* Success Icon */}
            <div
              className={`relative mx-auto flex h-20 w-20 items-center justify-center rounded-full text-white ring-4 ${
                useVedaTokens
                  ? "bg-veda-success shadow-[0_8px_24px_rgba(46,125,50,0.45)] ring-white/20"
                  : "bg-gradient-to-tr from-[#2e7d32] to-[#4caf50] shadow-[0_8px_24px_rgba(46,125,50,0.45)] ring-[#fffdfa]/20"
              }`}
            >
              <CheckCircle2 size={44} className="stroke-[2.2]" />
            </div>

            <div
              className={`relative mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] ${
                useVedaTokens
                  ? "border-veda-primary/40 bg-veda-primary/15 text-veda-secondary"
                  : "border-[#eab12c]/40 bg-[#eab12c]/15 text-[#f7d686]"
              }`}
            >
              <Sparkles
                size={12}
                className={useVedaTokens ? "text-veda-secondary" : "text-[#f7d686]"}
              />
              <span>SACRED CEREMONY CONFIRMED</span>
            </div>

            <h1 className="relative mt-3 font-serif text-[30px] font-bold text-white sm:text-[38px]">
              Booking Confirmed
            </h1>

            <p className="relative mx-auto mt-2 max-w-[520px] text-[14px] leading-relaxed text-white/80">
              Your auspicious Sankalp and ceremony parameters have been sanctified in the Vedic registry. May divine grace and peace be bestowed upon your household.
            </p>

            {/* Reference Badge */}
            <div className="relative mt-6 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-white/20 bg-white/10 px-5 py-2.5 backdrop-blur-xs">
              <span className="text-[12px] font-medium text-white/75">
                Booking Reference:
              </span>
              <span
                className={`font-mono text-[15px] font-bold tracking-wider ${
                  useVedaTokens ? "text-veda-secondary" : "text-[#ffd375]"
                }`}
              >
                {activeRef}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                title="Copy Booking Reference"
                className="ml-1 inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/25 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check
                      size={12}
                      className={useVedaTokens ? "text-veda-secondary" : "text-emerald-400"}
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Details Body */}
          <div className="p-6 sm:p-10 space-y-8">
            {/* Status Pills */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-b pb-6 ${
                useVedaTokens ? "border-veda-border/70" : "border-[#f0e2cd]"
              }`}
            >
              <div>
                <span
                  className={`block text-[11.5px] font-semibold uppercase tracking-wider ${
                    useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                  }`}
                >
                  Payment Status
                </span>
                <div
                  className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[12.5px] font-bold ${
                    useVedaTokens
                      ? "border-veda-success/35 bg-veda-success/10 text-veda-success"
                      : "border-emerald-300 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full animate-pulse ${
                      useVedaTokens ? "bg-veda-success" : "bg-emerald-600"
                    }`}
                  />
                  <span>{paymentStatus}</span>
                </div>
              </div>

              <div>
                <span
                  className={`block text-[11.5px] font-semibold uppercase tracking-wider ${
                    useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                  }`}
                >
                  Booking Status
                </span>
                <div
                  className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[12.5px] font-bold ${
                    useVedaTokens
                      ? "border-veda-warning/35 bg-veda-warning/10 text-veda-warning"
                      : "border-amber-300 bg-amber-50 text-amber-800"
                  }`}
                >
                  <ShieldCheck
                    size={14}
                    className={useVedaTokens ? "text-veda-warning" : "text-amber-700"}
                  />
                  <span>{bookingStatus}</span>
                </div>
              </div>

              <div>
                <span
                  className={`block text-[11.5px] font-semibold uppercase tracking-wider ${
                    useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                  }`}
                >
                  Dakshina Confirmed
                </span>
                <span
                  className={`mt-1 block font-serif text-[22px] font-bold ${
                    useVedaTokens ? "text-veda-primary-hover" : "text-[#b36c1e]"
                  }`}
                >
                  ₹{Number(authoritativeAmount).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Sacred Summary Grid */}
            <div
              className={`rounded-2xl border p-6 space-y-5 ${
                useVedaTokens
                  ? "border-veda-border bg-veda-surface-tint"
                  : "border-[#ead8b8] bg-[#fffaf0]"
              }`}
            >
              <h2
                className={`font-serif text-[17px] font-bold border-b pb-3 flex items-center gap-2 ${
                  useVedaTokens
                    ? "text-veda-text border-veda-border"
                    : "text-[#2b241d] border-[#ebd7be]"
                }`}
              >
                <Sparkles
                  size={16}
                  className={useVedaTokens ? "text-veda-primary" : "text-[#b36c1e]"}
                />
                <span>Sanctified Ceremony Details</span>
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 text-[13.5px]">
                {/* Service Name */}
                <div className="sm:col-span-2">
                  <span
                    className={`block text-[11.5px] font-medium ${
                      useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                    }`}
                  >
                    {isJapa ? "Sacred Japa Anushthan" : isYagya ? "Sacred Yagya Anushthan" : "Sacred Puja / Ritual"}
                  </span>
                  <p
                    className={`mt-0.5 font-serif text-[18px] font-bold ${
                      useVedaTokens ? "text-veda-text" : "text-[#2b241d]"
                    }`}
                  >
                    {serviceName}
                  </p>
                </div>

                {/* Primary Yajman */}
                <div>
                  <span
                    className={`block text-[11.5px] font-medium flex items-center gap-1 ${
                      useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                    }`}
                  >
                    <User
                      size={12}
                      className={useVedaTokens ? "text-veda-primary-hover" : "text-[#b36c1e]"}
                    />
                    <span>Primary Yajman (Devotee)</span>
                  </span>
                  <p
                    className={`mt-0.5 font-semibold ${
                      useVedaTokens ? "text-veda-text" : "text-[#2b241d]"
                    }`}
                  >
                    {customerName}
                  </p>
                </div>

                {/* Officiating Purohits */}
                <div>
                  <span
                    className={`block text-[11.5px] font-medium flex items-center gap-1 ${
                      useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                    }`}
                  >
                    <Users
                      size={12}
                      className={useVedaTokens ? "text-veda-primary-hover" : "text-[#b36c1e]"}
                    />
                    <span>Officiating Team</span>
                  </span>
                  <p
                    className={`mt-0.5 font-semibold ${
                      useVedaTokens ? "text-veda-text" : "text-[#2b241d]"
                    }`}
                  >
                    {configuration?.panditCount || 1} Learned Vedic Scholar{Number(configuration?.panditCount) > 1 ? "s" : ""}
                  </p>
                </div>

                {/* Sacred Mantra if Japa */}
                {isJapa && mantra && (
                  <div className="sm:col-span-2 rounded-xl border border-veda-border bg-veda-surface-tint p-3 text-center">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-veda-warning">
                      Sacred Vedic Mantra
                    </span>
                    <p className="mt-1 font-serif text-[15.5px] font-bold text-veda-text">
                      {mantra}
                    </p>
                  </div>
                )}

                {/* Recitation Count if Japa */}
                {isJapa && (
                  <div>
                    <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                      <Sparkles size={12} className="text-veda-primary-hover" />
                      <span>Total Recitations</span>
                    </span>
                    <p className="mt-0.5 font-semibold text-veda-text">
                      {Number(
                        confirmedBooking?.configuration?.japaCount ||
                          confirmedBooking?.sankalpDetails?.japaMetadata?.japaCount ||
                          confirmedBooking?.sankalp?.japaMetadata?.japaCount ||
                          configuration?.japaCount ||
                          0
                      ).toLocaleString("en-IN")}{" "}
                      Jaap
                    </p>
                  </div>
                )}

                {/* Daily Capacity if Japa */}
                {isJapa && dailyCapacity > 0 && (
                  <div>
                    <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                      <Sparkles size={12} className="text-veda-primary-hover" />
                      <span>Daily Chanting Capacity</span>
                    </span>
                    <p className="mt-0.5 font-semibold text-veda-text">
                      {Number(dailyCapacity).toLocaleString("en-IN")} Jaap / Day
                    </p>
                  </div>
                )}

                {/* Required Days if Japa */}
                {isJapa && (
                  <div>
                    <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                      <Calendar size={12} className="text-veda-primary-hover" />
                      <span>Required Anushthan Days</span>
                    </span>
                    <p className="mt-0.5 font-semibold text-veda-text">
                      {requiredDays} Day{Number(requiredDays) > 1 ? "s" : ""}
                    </p>
                  </div>
                )}

                {/* Date */}
                <div>
                  <span
                    className={`block text-[11.5px] font-medium flex items-center gap-1 ${
                      useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                    }`}
                  >
                    <Calendar
                      size={12}
                      className={useVedaTokens ? "text-veda-primary-hover" : "text-[#b36c1e]"}
                    />
                    <span>{isJapa || isYagya ? "Commencement Date" : "Sanctified Date"}</span>
                  </span>
                  <p
                    className={`mt-0.5 font-semibold ${
                      useVedaTokens ? "text-veda-text" : "text-[#2b241d]"
                    }`}
                  >
                    {formatDate(bookingDate)}
                  </p>
                </div>

                {/* Completion Date (if multi-day ritual) */}
                {completionDate && (
                  <div>
                    <span
                      className={`block text-[11.5px] font-medium flex items-center gap-1 ${
                        useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                      }`}
                    >
                      <Calendar
                        size={12}
                        className={useVedaTokens ? "text-veda-success" : "text-[#2e7d32]"}
                      />
                      <span>{isJapa ? "Purnahuti / Completion Date" : "Completion (Purnahuti)"}</span>
                    </span>
                    <p
                      className={`mt-0.5 font-semibold ${
                        useVedaTokens ? "text-veda-text" : "text-[#2b241d]"
                      }`}
                    >
                      {formatDate(completionDate)}
                    </p>
                  </div>
                )}

                {/* Time */}
                <div>
                  <span
                    className={`block text-[11.5px] font-medium flex items-center gap-1 ${
                      useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                    }`}
                  >
                    <Clock
                      size={12}
                      className={useVedaTokens ? "text-veda-primary-hover" : "text-[#b36c1e]"}
                    />
                    <span>{isJapa || isYagya ? "Daily Commencement Time" : "Auspicious Muhurat / Time"}</span>
                  </span>
                  <p
                    className={`mt-0.5 font-semibold ${
                      useVedaTokens ? "text-veda-text" : "text-[#2b241d]"
                    }`}
                  >
                    {bookingTime || "To be finalized by Acharya"}
                  </p>
                </div>

                {/* Venue / Arrangement */}
                <div className="sm:col-span-2">
                  <span
                    className={`block text-[11.5px] font-medium flex items-center gap-1 ${
                      useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                    }`}
                  >
                    <MapPin
                      size={12}
                      className={useVedaTokens ? "text-veda-primary-hover" : "text-[#b36c1e]"}
                    />
                    <span>Arrangement & Venue</span>
                  </span>
                  <p
                    className={`mt-0.5 font-semibold ${
                      useVedaTokens ? "text-veda-text" : "text-[#2b241d]"
                    }`}
                  >
                    {arrangementLabel}
                  </p>
                </div>

                {/* Amount */}
                <div
                  className={`sm:col-span-2 border-t pt-3 flex items-baseline justify-between ${
                    useVedaTokens ? "border-veda-border" : "border-[#ebd7be]"
                  }`}
                >
                  <span
                    className={`text-[12px] font-semibold flex items-center gap-1.5 ${
                      useVedaTokens ? "text-veda-muted" : "text-[#8a7c6b]"
                    }`}
                  >
                    <CreditCard
                      size={13}
                      className={useVedaTokens ? "text-veda-success" : "text-[#2e7d32]"}
                    />
                    <span>Total Dakshina (Backend Confirmed):</span>
                  </span>
                  <span
                    className={`font-serif text-[20px] font-bold ${
                      useVedaTokens ? "text-veda-primary-hover" : "text-[#b36c1e]"
                    }`}
                  >
                    ₹{Number(authoritativeAmount).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Next Steps Card */}
            <div
              className={`rounded-2xl border p-5 text-[12.5px] space-y-2 ${
                useVedaTokens
                  ? "border-veda-border bg-veda-surface-tint/60 text-veda-muted"
                  : "border-[#f0e2cd] bg-[#fdf8f0] text-[#6d5f51]"
              }`}
            >
              <div
                className={`flex items-center gap-2 font-serif text-[14.5px] font-bold ${
                  useVedaTokens ? "text-veda-text" : "text-[#2b241d]"
                }`}
              >
                <ShieldCheck
                  size={16}
                  className={useVedaTokens ? "text-veda-success" : "text-[#2e7d32]"}
                />
                <span>Next Steps for Your Sacred Ceremony</span>
              </div>
              <p>
                • Our senior Acharya will review your Gotra, Nakshatra, and intention parameters to prepare the ceremonial Kalash and Samagri.
              </p>
              <p>
                • You will receive SMS & WhatsApp coordination updates at least 24 hours prior to the auspicious Muhurat.
              </p>
              <p>
                • For remote sankalpa, the private consecrated live video access link will be dispatched to your registered contact.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePrint}
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[13px] font-semibold shadow-2xs transition cursor-pointer ${
                    useVedaTokens
                      ? "border-veda-border bg-veda-surface text-veda-text hover:border-veda-primary hover:bg-veda-surface-tint"
                      : "border-[#ead8b8] bg-white text-[#5c4e3f] hover:bg-[#faf4e8]"
                  }`}
                >
                  <Printer size={15} />
                  <span>Print Receipt</span>
                </button>

                <Link
                  to={isJapa ? "/yagya-puja/japa" : isYagya ? "/yagya-puja/yagya" : "/yagya-puja/puja"}
                  className={`inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-[13px] font-bold transition ${
                    useVedaTokens
                      ? "bg-veda-primary text-veda-text shadow-[0_4px_16px_rgba(252,163,18,0.28)] hover:bg-veda-primary-hover"
                      : "bg-gradient-to-r from-[#eab12c] via-[#f0bb3b] to-[#dca522] text-[#1c1308] shadow-[0_4px_16px_rgba(234,177,44,0.25)] hover:brightness-105"
                  }`}
                >
                  <BookOpen size={15} />
                  <span>{isJapa ? "Back to Japa Catalogue" : isYagya ? "Yagya Catalogue" : "Puja Catalogue"}</span>
                </Link>

                <Link
                  to="/"
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[13px] font-semibold shadow-2xs transition ${
                    useVedaTokens
                      ? "border-veda-border bg-veda-surface text-veda-text hover:border-veda-primary hover:bg-veda-surface-tint"
                      : "border-[#ead8b8] bg-white text-[#5c4e3f] hover:bg-[#faf4e8]"
                  }`}
                >
                  <Home size={15} />
                  <span>Return to Home</span>
                </Link>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={handleBookAnother}
                  className={`inline-flex items-center gap-1.5 text-[12.5px] font-semibold hover:underline cursor-pointer ${
                    useVedaTokens ? "text-veda-primary-hover" : "text-[#b36c1e]"
                  }`}
                >
                  <span>Book Another Ceremony</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RitualBookingConfirmation;
