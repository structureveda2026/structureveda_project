import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Clock,
  Users,
  Calendar,
  User,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Edit2,
  Lock,
  RefreshCw,
  AlertCircle,
  Video,
  Home,
  Building,
  Check,
  ScrollText,
  Sparkles,
  CheckCircle2,
  Package,
  HeartHandshake,
  Hash,
} from "lucide-react";
import {
  useRitualBooking,
  VEDIC_RASHIS,
  VEDIC_NAKSHATRAS,
  FAMILY_RELATIONS,
} from "../../context/RitualBookingContext";

const ARRANGEMENT_MODE_LABELS = {
  kashi: {
    title: "Kashi Sacred Shrines (Varanasi)",
    desc: "Chanted in Varanasi at sacred Ganga ghat shrines and temple sanctums by initiated Purohits.",
    badge: "Kashi Kshetra",
    icon: Sparkles,
  },
  remote: {
    title: "Remote Sankalpa (Live Audio/Video)",
    desc: "Personal Sankalpa recitation over live link with consecrated Japa Mala and Prasad.",
    badge: "Online & Global",
    icon: Video,
  },
  customer_home: {
    title: "At Devotee Residence",
    desc: "Designated Vedic Purohit team arrives at your premise for daily synchronized Anushthan recitation.",
    badge: "Personal Venue",
    icon: Home,
  },
  temple: {
    title: "Consecrated Mandir",
    desc: "Arranged inside a consecrated temple with dedicated sanctum access and classical acoustics.",
    badge: "Temple Sanctum",
    icon: MapPin,
  },
  veda_structure: {
    title: "Veda Structure Centre",
    desc: "Arranged at our dedicated Vedic sanctuary with authentic acoustic chanting halls.",
    badge: "Veda Centre",
    icon: Building,
  },
  other: {
    title: "Other Sacred Venue",
    desc: "Coordinated at an auspicious Tirtha or ancestral venue according to classical tradition.",
    badge: "Custom",
    icon: MapPin,
  },
};

const TIME_PRESETS = [
  { label: "06:00 AM", desc: "Brahma Muhurta (06:00 AM - Most Auspicious)" },
  { label: "08:30 AM", desc: "Pratah Kalin (08:30 AM - Morning Chanting)" },
  { label: "11:00 AM", desc: "Madhyahna (11:00 AM - Noon Session)" },
  { label: "05:30 PM", desc: "Sayankalin (05:30 PM - Evening Chanting)" },
  { label: "07:30 PM", desc: "Sandhya Samapti (07:30 PM - Dusk Recitation)" },
];

const INTENTION_SUGGESTIONS = [
  "Maha Mrityunjaya & Health Protection (आयुष्य व स्वास्थ्य)",
  "Removal of Graha Doshas & Obstacles (ग्रह बाधा निवारण)",
  "Peace of Mind & Mental Tranquility (चित्त शुद्धि व शांति)",
  "Prosperity, Lakshmi & Business Success (लक्ष्मी प्राप्ति व समृद्धि)",
  "Spiritual Evolution & Kundalini Awakening (आध्यात्मिक उन्नति)",
  "Fulfillment of Specific Sankalpa (मनोकामना सिद्धि)",
];

const formatCount = (count) => {
  if (!count) return "";
  const num = Number(count);
  if (num >= 100000) return `${(num / 100000).toLocaleString("en-IN")} Lakh`;
  if (num >= 1000) return `${(num / 1000).toLocaleString("en-IN")}K`;
  return num.toLocaleString("en-IN");
};

/**
 * Calculates Japa completion date (commencement date + requiredDays - 1)
 * Uses timezone-safe UTC calculations.
 */
const calculateCompletionDate = (startDateStr, daysCount) => {
  if (!startDateStr || !daysCount || Number(daysCount) < 1) return "";
  try {
    const parts = String(startDateStr).split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return "";
    const [year, month, day] = parts;
    const d = new Date(Date.UTC(year, month - 1, day));
    if (isNaN(d.getTime())) return "";
    d.setUTCDate(d.getUTCDate() + (Number(daysCount) - 1));
    return d.toISOString().split("T")[0];
  } catch {
    return "";
  }
};

const formatFriendlyDate = (dateStr) => {
  if (!dateStr) return "—";
  try {
    const parts = String(dateStr).split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
    const [year, month, day] = parts;
    const d = new Date(Date.UTC(year, month - 1, day));
    return d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return dateStr;
  }
};

const JapaSinglePageBooking = () => {
  const navigate = useNavigate();
  const {
    service,
    configuration,
    updateConfiguration,
    yajmanDetails,
    updateYajmanDetails,
    sankalpDetails,
    updateSankalpDetails,
    familyMembers,
    addFamilyMember,
    updateFamilyMember,
    removeFamilyMember,
    locationDetails,
    updateLocationDetails,
    priceBreakdown,
    isCalculatingPrice,
    priceError,
    calculatePrice,
    bookingReference,
    isSubmitting,
    isOpeningPayment,
    submissionError,
    paymentError,
    errors,
    initiateBookingAndPayment,
  } = useRitualBooking();

  // Accordion toggles
  const [isAstrologyOpen, setIsAstrologyOpen] = useState(false);
  const [isSpecialInstructionsOpen, setIsSpecialInstructionsOpen] = useState(false);
  const [editingMemberIdx, setEditingMemberIdx] = useState(null);
  const [memberFormData, setMemberFormData] = useState({
    name: "",
    relation: "Spouse",
    gender: "Female",
    gotra: "",
  });
  const [memberFormError, setMemberFormError] = useState("");
  const [isTermsAccepted, setIsTermsAccepted] = useState(true);

  // 1. Available Japa Counts derived from service data
  const availableCounts = useMemo(() => {
    if (Array.isArray(service?.availableCounts) && service.availableCounts.length > 0) {
      return service.availableCounts.map(Number).filter((n) => !isNaN(n) && n > 0);
    }
    if (Array.isArray(service?.variants) && service.variants.length > 0) {
      return service.variants.map((v) => Number(v.count)).filter((n) => !isNaN(n) && n > 0);
    }
    return [11000];
  }, [service]);

  // Active Count & Matched Variant
  const activeCount = useMemo(() => {
    if (configuration.japaCount && availableCounts.includes(Number(configuration.japaCount))) {
      return Number(configuration.japaCount);
    }
    return availableCounts[0] || 11000;
  }, [configuration.japaCount, availableCounts]);

  const activeVariant = useMemo(() => {
    if (Array.isArray(service?.variants) && service.variants.length > 0) {
      const matched = service.variants.find((v) => Number(v.count) === activeCount);
      if (matched) return matched;
    }
    return null;
  }, [service, activeCount]);

  // 2. Pandit Constraints
  const minPandits = useMemo(() => {
    return Number(activeVariant?.minimumPandits || service?.minimumPandits || 1);
  }, [activeVariant, service]);

  const recommendedPandits = useMemo(() => {
    return Number(activeVariant?.recommendedPandits || service?.recommendedPandits || minPandits || 2);
  }, [activeVariant, service, minPandits]);

  const maxPandits = useMemo(() => {
    return Number(service?.maximumPandits || 21);
  }, [service]);

  const currentPandits = useMemo(() => {
    const val = Number(configuration.panditCount);
    if (!isNaN(val) && val >= minPandits && val <= maxPandits) {
      return val;
    }
    return recommendedPandits;
  }, [configuration.panditCount, minPandits, maxPandits, recommendedPandits]);

  const panditOptions = useMemo(() => {
    const list = [];
    for (let i = minPandits; i <= maxPandits; i++) {
      list.push(i);
    }
    return list;
  }, [minPandits, maxPandits]);

  // 3. Daily Capacity & Required Days computation
  const dailyCapacityPerPandit = useMemo(() => {
    return Number(activeVariant?.dailyCapacity || service?.dailyCapacityPerPandit || 2000);
  }, [activeVariant, service]);

  const totalDailyCapacity = currentPandits * dailyCapacityPerPandit;
  const calculatedRequiredDays = Math.max(1, Math.ceil(activeCount / Math.max(1, totalDailyCapacity)));

  const displayRequiredDays =
    priceBreakdown?.requiredDays != null ? priceBreakdown.requiredDays : calculatedRequiredDays;

  const displayCompletionDate = useMemo(() => {
    if (priceBreakdown?.completionDate) return priceBreakdown.completionDate;
    return calculateCompletionDate(configuration.bookingDate, displayRequiredDays);
  }, [priceBreakdown?.completionDate, configuration.bookingDate, displayRequiredDays]);

  // 4. Arrangement Modes supported
  const supportedModes = useMemo(() => {
    const list = [];
    if (service?.isKashiAvailable !== false) list.push("kashi");
    if (service?.isRemoteAvailable !== false) list.push("remote");
    return list.length > 0 ? list : ["kashi", "remote"];
  }, [service]);

  const currentMode = configuration.arrangementMode || configuration.locationType || supportedModes[0] || "kashi";
  const requiresPhysicalAddress = currentMode === "customer_home" || currentMode === "temple" || currentMode === "other";

  // Handlers
  const handleCountSelect = (cnt) => {
    const num = Number(cnt);
    const variant = Array.isArray(service?.variants)
      ? service.variants.find((v) => Number(v.count) === num)
      : null;
    const newPandits = Number(variant?.recommendedPandits || service?.recommendedPandits || minPandits);
    const newDailyCap = Number(variant?.dailyCapacity || service?.dailyCapacityPerPandit || 2000);
    const newTotalCap = newPandits * newDailyCap;
    const newReqDays = Math.max(1, Math.ceil(num / Math.max(1, newTotalCap)));
    const newCompletion = calculateCompletionDate(configuration.bookingDate, newReqDays);

    updateConfiguration({
      japaCount: num,
      panditCount: newPandits,
      minimumPandits: Number(variant?.minimumPandits || minPandits),
      recommendedPandits: newPandits,
      dailyCapacityPerPandit: newDailyCap,
      totalDailyCapacity: newTotalCap,
      requiredDays: newReqDays,
      days: newReqDays,
      completionDate: newCompletion,
      selectedVariant: variant,
      durationSelected: `${formatCount(num)} Japa (${newReqDays} Days)`,
    });
  };

  const handlePanditChange = (pCount) => {
    const num = Number(pCount);
    const newTotalCap = num * dailyCapacityPerPandit;
    const newReqDays = Math.max(1, Math.ceil(activeCount / Math.max(1, newTotalCap)));
    const newCompletion = calculateCompletionDate(configuration.bookingDate, newReqDays);

    updateConfiguration({
      panditCount: num,
      totalDailyCapacity: newTotalCap,
      requiredDays: newReqDays,
      days: newReqDays,
      completionDate: newCompletion,
      durationSelected: `${formatCount(activeCount)} Japa (${newReqDays} Days)`,
    });
  };

  const handleDateChange = (e) => {
    const dateVal = e.target.value;
    const newCompletion = calculateCompletionDate(dateVal, displayRequiredDays);
    updateConfiguration({
      bookingDate: dateVal,
      commencementDate: dateVal,
      completionDate: newCompletion,
    });
  };

  const handleTimePresetChange = (timeLabel) => {
    updateConfiguration({
      bookingTime: timeLabel,
      timeSlot: timeLabel,
    });
  };

  const handleModeChange = (modeKey) => {
    updateConfiguration({
      arrangementMode: modeKey,
      locationType: modeKey,
    });
  };

  const handleUnknownGotraToggle = (checked) => {
    updateYajmanDetails({
      gotra: checked ? "Unknown" : "",
    });
  };

  const handleOpenAddMember = () => {
    setMemberFormData({
      name: "",
      relation: "Spouse",
      gender: "Female",
      gotra: yajmanDetails?.gotra && yajmanDetails.gotra !== "Unknown" ? yajmanDetails.gotra : "",
    });
    setMemberFormError("");
    setEditingMemberIdx("new");
  };

  const handleStartEditMember = (idx) => {
    const mem = familyMembers[idx];
    if (!mem) return;
    setMemberFormData({
      name: mem.name || "",
      relation: mem.relation || "Spouse",
      gender: mem.gender || "Female",
      gotra: mem.gotra || "",
    });
    setMemberFormError("");
    setEditingMemberIdx(idx);
  };

  const handleSaveMember = () => {
    const trimmedName = (memberFormData.name || "").trim();
    if (!trimmedName) {
      setMemberFormError("Please enter the family member's full name.");
      return;
    }
    setMemberFormError("");

    const memberPayload = {
      name: trimmedName,
      relation: memberFormData.relation || "Spouse",
      gender: memberFormData.gender || "Female",
      gotra: (memberFormData.gotra || "").trim(),
    };

    if (editingMemberIdx === "new") {
      addFamilyMember(memberPayload);
    } else if (typeof editingMemberIdx === "number" && editingMemberIdx >= 0) {
      updateFamilyMember(editingMemberIdx, memberPayload);
    } else {
      addFamilyMember(memberPayload);
    }

    setMemberFormData({ name: "", relation: "Spouse", gender: "Female", gotra: "" });
    setEditingMemberIdx(null);
  };

  const handleCancelMemberForm = () => {
    setMemberFormData({ name: "", relation: "Spouse", gender: "Female", gotra: "" });
    setMemberFormError("");
    setEditingMemberIdx(null);
  };

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  // Display Amount from backend or variant
  const finalAmount =
    priceBreakdown?.totalAmount != null
      ? priceBreakdown.totalAmount
      : priceBreakdown?.calculatedAmount != null
      ? priceBreakdown.calculatedAmount
      : activeVariant?.startingPrice || service?.startingPrice || 0;

  const primaryImg =
    service?.bannerImage || service?.image || "/assets/card-japa-beads.jpg";

  return (
    <div className="min-h-screen bg-veda-background text-veda-text pb-24 sm:pb-16">
      {/* =========================================================================
          TOP BREADCRUMB & HEADER BAR
      ========================================================================== */}
      <header className="border-b border-veda-border bg-veda-surface/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to={service?.slug ? `/yagya-puja/japa/${service.slug}` : "/yagya-puja"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-muted hover:border-veda-primary hover:bg-veda-surface hover:text-veda-text transition"
              title="Return to Service Details"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-veda-warning">
                  Mantra Japa Anushthan
                </span>
                <span className="text-veda-border">•</span>
                <span className="text-[11px] text-veda-muted">Authentic Vedic Chanting</span>
              </div>
              <h1 className="font-serif text-[17px] sm:text-[19px] font-bold text-veda-text leading-tight">
                {service?.name || "Sacred Mantra Japa"}
              </h1>
            </div>
          </div>

          {/* Quick Price Pill */}
          <div className="hidden sm:flex items-center gap-3 border-l border-veda-border pl-4">
            <div className="text-right">
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-veda-muted">
                Authoritative Dakshina
              </span>
              <div className="font-serif text-[18px] font-bold text-veda-warning flex items-center gap-1.5 justify-end">
                <span>₹{Number(finalAmount).toLocaleString("en-IN")}</span>
                {isCalculatingPrice && (
                  <RefreshCw size={13} className="animate-spin text-veda-warning" />
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* =========================================================================
          MAIN CONTAINER: 2-COLUMN AIRBNB-STYLE LAYOUT
      ========================================================================== */}
      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* =========================================================================
              LEFT COLUMN: MAIN BOOKING FORM SECTIONS (65-70% width)
          ========================================================================== */}
          <div className="lg:col-span-8 space-y-6">
            {/* Price Error Banner */}
            {priceError && (
              <div className="rounded-xl border border-veda-error/30 bg-veda-error/10 p-3.5 text-[12.5px] text-veda-error flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-veda-error" />
                  <div>
                    <p className="font-semibold">Authoritative Pricing Update Needed</p>
                    <p className="mt-0.5 text-veda-error">{priceError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => calculatePrice(null, true)}
                  className="shrink-0 rounded-lg border border-veda-error/40 bg-veda-surface px-2.5 py-1 text-[11px] font-semibold text-veda-error hover:bg-veda-error/10 transition cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Submission Error Banner */}
            {(submissionError || paymentError) && (
              <div className="rounded-xl border border-veda-error/30 bg-veda-error/10 p-3.5 text-[12.5px] text-veda-error flex items-start gap-2.5">
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-veda-error" />
                <div>
                  <p className="font-semibold">Unable to Process Reservation</p>
                  <p className="mt-0.5 text-veda-error">{submissionError || paymentError}</p>
                </div>
              </div>
            )}

            {/* SECTION 1: JAPA RECITATION COUNT & CHANTING SQUAD */}
            <section
              data-error-field="japaCount"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint text-[11px] font-bold text-veda-warning">
                    1
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Recitation Count & Chanting Team
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[10.5px] font-medium text-veda-muted">
                  {availableCounts.length} Prescribed Options
                </span>
              </div>

              {/* Japa Count Dropdown */}
              <div className="mt-4">
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-veda-muted mb-1.5">
                  Select Prescribed Japa Count <span className="text-veda-error">*</span>
                </label>
                <div className="relative">
                  <select
                    value={activeCount}
                    onChange={(e) => handleCountSelect(Number(e.target.value))}
                    className="w-full appearance-none rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2.5 pr-10 text-[13px] font-medium text-veda-text shadow-xs focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                  >
                    {availableCounts.map((cnt) => {
                      const variant = Array.isArray(service?.variants)
                        ? service.variants.find((v) => Number(v.count) === cnt)
                        : null;
                      const price = variant?.startingPrice || service?.startingPrice;
                      const priceStr = price != null ? ` | ₹${Number(price).toLocaleString("en-IN")}` : "";
                      return (
                        <option key={cnt} value={cnt}>
                          {formatCount(cnt)} Japa | {Number(cnt).toLocaleString("en-IN")} Chants{priceStr}
                        </option>
                      );
                    })}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-veda-muted">
                    <ChevronDown size={16} />
                  </div>
                </div>
                {errors.japaCount && (
                  <p className="mt-1.5 text-[11.5px] text-veda-error">{errors.japaCount}</p>
                )}
              </div>

              {/* Officiating Pandits & Capacity Calculation */}
              <div className="mt-5 rounded-xl border border-veda-border bg-veda-surface-tint/60 p-3.5 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11.5px] font-semibold text-veda-text mb-1">
                      Officiating Vedic Purohits (Scholars)
                    </label>
                    <select
                      value={currentPandits}
                      onChange={(e) => handlePanditChange(e.target.value)}
                      className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12.5px] font-medium text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                    >
                      {panditOptions.map((p) => (
                        <option key={p} value={p}>
                          {p} Purohits {p === recommendedPandits ? "(Recommended)" : ""}
                        </option>
                      ))}
                    </select>
                    {errors.panditCount && (
                      <p className="mt-1 text-[11px] text-veda-error">{errors.panditCount}</p>
                    )}
                  </div>

                  <div className="flex flex-col justify-center">
                    <span className="text-[11px] text-veda-muted">Chanting Cadence & Capacity:</span>
                    <p className="text-[12.5px] font-semibold text-veda-text mt-0.5">
                      {totalDailyCapacity.toLocaleString("en-IN")} Japa / Day ({currentPandits} × {dailyCapacityPerPandit.toLocaleString("en-IN")})
                    </p>
                    <span className="text-[11px] text-veda-warning">
                      Required Duration: {displayRequiredDays} Day{displayRequiredDays > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {/* Commencement Date & Auspicious Muhurta Time */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2 border-t border-veda-border">
                  <div>
                    <label className="block text-[11.5px] font-semibold text-veda-text mb-1">
                      Commencement Date
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      value={configuration.bookingDate || ""}
                      onChange={handleDateChange}
                      className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                    />
                    {errors.bookingDate && (
                      <p className="mt-1 text-[11px] text-veda-error">{errors.bookingDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11.5px] font-semibold text-veda-text mb-1">
                      Daily Chanting Muhurta
                    </label>
                    <select
                      value={configuration.bookingTime || "06:00 AM"}
                      onChange={(e) => handleTimePresetChange(e.target.value)}
                      className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                    >
                      {TIME_PRESETS.map((t) => (
                        <option key={t.label} value={t.label}>
                          {t.desc}
                        </option>
                      ))}
                    </select>
                    {errors.bookingTime && (
                      <p className="mt-1 text-[11px] text-veda-error">{errors.bookingTime}</p>
                    )}
                  </div>
                </div>

                {/* Live Completion Date Projection Banner */}
                {configuration.bookingDate && (
                  <div className="flex items-center gap-2 rounded-lg bg-veda-success/10 border border-veda-success/30 px-3 py-2 text-[12px] text-veda-success">
                    <CheckCircle2 size={15} className="shrink-0 text-veda-success" />
                    <span>
                      Anushthan schedule: <strong>{formatFriendlyDate(configuration.bookingDate)}</strong> to{" "}
                      <strong>{formatFriendlyDate(displayCompletionDate)}</strong> ({displayRequiredDays} consecutive days)
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* SECTION 2: ARRANGEMENT MODE & VENUE */}
            <section
              data-error-field="arrangementMode"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint text-[11px] font-bold text-veda-warning">
                    2
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Chanting Venue & Sanctum
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[10.5px] font-medium text-veda-muted">
                  Sanctified Options
                </span>
              </div>

              {/* Mode Selection Grid */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {supportedModes.map((modeKey) => {
                  const info = ARRANGEMENT_MODE_LABELS[modeKey] || ARRANGEMENT_MODE_LABELS.kashi;
                  const Icon = info.icon;
                  const isSelected = currentMode === modeKey;

                  return (
                    <div
                      key={modeKey}
                      onClick={() => handleModeChange(modeKey)}
                      className={`relative flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition ${
                        isSelected
                          ? "border-veda-primary bg-veda-surface-tint shadow-xs ring-1.5 ring-veda-focus"
                          : "border-veda-border bg-veda-surface hover:border-veda-primary/60 hover:bg-veda-surface-tint/50"
                      }`}
                    >
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          isSelected ? "bg-veda-primary text-veda-text" : "bg-veda-surface-tint text-veda-warning"
                        }`}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="flex-1 pr-2">
                        <div className="flex items-center justify-between">
                          <h3 className="font-serif text-[13.5px] font-bold text-veda-text">
                            {info.title}
                          </h3>
                          {isSelected && <Check size={14} className="text-veda-warning" />}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-veda-muted">
                          {info.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {errors.arrangementMode && (
                <p className="mt-1.5 text-[11.5px] text-veda-error">{errors.arrangementMode}</p>
              )}

              {/* Conditional Physical Venue Form */}
              {requiresPhysicalAddress ? (
                <div className="mt-4 rounded-xl border border-veda-border bg-veda-surface-tint/60 p-3.5 space-y-3">
                  <p className="text-[12px] font-semibold text-veda-text">
                    Please provide the address for Purohit team arrival:
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        placeholder="Street Address / House No. / Landmark"
                        value={locationDetails.address || ""}
                        onChange={(e) => updateLocationDetails({ address: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                      />
                      {errors.address && (
                        <p className="mt-0.5 text-[10.5px] text-veda-error">{errors.address}</p>
                      )}
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="City"
                        value={locationDetails.city || ""}
                        onChange={(e) => updateLocationDetails({ city: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                      />
                      {errors.city && (
                        <p className="mt-0.5 text-[10.5px] text-veda-error">{errors.city}</p>
                      )}
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="State"
                        value={locationDetails.state || ""}
                        onChange={(e) => updateLocationDetails({ state: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                      />
                      {errors.state && (
                        <p className="mt-0.5 text-[10.5px] text-veda-error">{errors.state}</p>
                      )}
                    </div>
                    <div>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="Pincode (6 digits)"
                        value={locationDetails.pincode || ""}
                        onChange={(e) => updateLocationDetails({ pincode: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                      />
                      {errors.pincode && (
                        <p className="mt-0.5 text-[10.5px] text-veda-error">{errors.pincode}</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-lg border border-veda-border bg-veda-surface-tint/50 p-2.5 text-[11.5px] text-veda-muted flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-veda-success shrink-0" />
                  <span>
                    No physical venue setup required from you. Ceremonial Anushthan and live stream are coordinated directly by Veda Structure Purohits.
                  </span>
                </div>
              )}
            </section>

            {/* SECTION 3: PRIMARY DEVOTEE (YAJMAN DETAILS) */}
            <section
              data-error-field="name"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint text-[11px] font-bold text-veda-warning">
                    3
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Primary Devotee (Yajman Details)
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[10.5px] font-medium text-veda-muted">
                  Required for Sankalpa
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label className="text-[11.5px] font-semibold text-veda-text">
                      Yajman Full Name <span className="text-veda-error">*</span>
                    </label>
                    <div className="relative mt-1">
                      <User size={14} className="absolute left-3 top-2.5 text-veda-muted" />
                      <input
                        type="text"
                        placeholder="e.g. Rajesh Sharma"
                        value={yajmanDetails.name || ""}
                        onChange={(e) => updateYajmanDetails({ name: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-8 pr-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1 text-[11px] text-veda-error">{errors.name}</p>
                    )}
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="text-[11.5px] font-semibold text-veda-text">
                      Mobile Number <span className="text-veda-error">*</span>
                    </label>
                    <div className="relative mt-1">
                      <Phone size={14} className="absolute left-3 top-2.5 text-veda-muted" />
                      <input
                        type="tel"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        value={yajmanDetails.mobile || ""}
                        onChange={(e) => updateYajmanDetails({ mobile: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-8 pr-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                      />
                    </div>
                    {errors.mobile && (
                      <p className="mt-1 text-[11px] text-veda-error">{errors.mobile}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Email Address */}
                  <div>
                    <label className="text-[11.5px] font-semibold text-veda-text">
                      Email Address (Optional)
                    </label>
                    <div className="relative mt-1">
                      <Mail size={14} className="absolute left-3 top-2.5 text-veda-muted" />
                      <input
                        type="email"
                        placeholder="For ceremony confirmation & live link"
                        value={yajmanDetails.email || ""}
                        onChange={(e) => updateYajmanDetails({ email: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-8 pr-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-[11px] text-veda-error">{errors.email}</p>
                    )}
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="text-[11.5px] font-semibold text-veda-text">Gender</label>
                    <select
                      value={yajmanDetails.gender || "Male"}
                      onChange={(e) => updateYajmanDetails({ gender: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Collapsible Vedic Astrology & Gotra Details */}
                <div className="pt-2 border-t border-veda-border">
                  <button
                    type="button"
                    onClick={() => setIsAstrologyOpen(!isAstrologyOpen)}
                    className="flex w-full items-center justify-between py-1.5 text-left text-[12.5px] font-semibold text-veda-warning hover:text-veda-primary-hover transition cursor-pointer"
                  >
                    <span>+ Add Gotra, Nakshatra & Vedic Birth Details (Recommended)</span>
                    {isAstrologyOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {isAstrologyOpen && (
                    <div className="mt-3 rounded-lg border border-veda-border bg-veda-surface-tint/50 p-3.5 space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {/* Gotra */}
                        <div>
                          <div className="flex items-center justify-between">
                            <label className="text-[11.5px] font-medium text-veda-muted">Gotra</label>
                            <label className="flex items-center gap-1 text-[10.5px] text-veda-muted cursor-pointer">
                              <input
                                type="checkbox"
                                checked={yajmanDetails.gotra === "Unknown"}
                                onChange={(e) => handleUnknownGotraToggle(e.target.checked)}
                                className="h-3 w-3 rounded accent-[var(--veda-primary)] focus:ring-veda-focus"
                              />
                              <span>Unknown</span>
                            </label>
                          </div>
                          <input
                            type="text"
                            placeholder="e.g. Kashyapa, Bharadwaj"
                            disabled={yajmanDetails.gotra === "Unknown"}
                            value={yajmanDetails.gotra === "Unknown" ? "Kashyapa (Pramana)" : yajmanDetails.gotra || ""}
                            onChange={(e) => updateYajmanDetails({ gotra: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none disabled:bg-veda-surface-tint disabled:text-veda-muted"
                          />
                        </div>

                        {/* Rashi */}
                        <div>
                          <label className="text-[11.5px] font-medium text-veda-muted">Moon Sign (Rashi)</label>
                          <select
                            value={yajmanDetails.rashi || ""}
                            onChange={(e) => updateYajmanDetails({ rashi: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                          >
                            <option value="">— Select Rashi —</option>
                            {VEDIC_RASHIS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Nakshatra */}
                        <div>
                          <label className="text-[11.5px] font-medium text-veda-muted">Birth Star (Nakshatra)</label>
                          <select
                            value={yajmanDetails.nakshatra || ""}
                            onChange={(e) => updateYajmanDetails({ nakshatra: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                          >
                            <option value="">— Select Nakshatra —</option>
                            {VEDIC_NAKSHATRAS.map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="text-[11.5px] font-medium text-veda-muted">Date of Birth</label>
                          <input
                            type="date"
                            value={yajmanDetails.dob || ""}
                            onChange={(e) => updateYajmanDetails({ dob: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11.5px] font-medium text-veda-muted">Time of Birth</label>
                          <input
                            type="time"
                            value={yajmanDetails.timeOfBirth || ""}
                            onChange={(e) => updateYajmanDetails({ timeOfBirth: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11.5px] font-medium text-veda-muted">Place of Birth</label>
                          <input
                            type="text"
                            placeholder="City / State"
                            value={yajmanDetails.placeOfBirth || ""}
                            onChange={(e) => updateYajmanDetails({ placeOfBirth: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* SECTION 4: SACRED SANKALP & PRAYER */}
            <section
              data-error-field="mainIntention"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint text-[11px] font-bold text-veda-warning">
                    4
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Sacred Sankalp & Prayer Intention
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[10.5px] font-medium text-veda-muted">
                  Recited in Muhurta
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {/* Intention Dropdown */}
                <div>
                  <label className="text-[11.5px] font-semibold text-veda-text block mb-1.5">
                    Select Prayer Intention <span className="text-veda-error">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={sankalpDetails.mainIntention || ""}
                      onChange={(e) => updateSankalpDetails({ mainIntention: e.target.value, purpose: e.target.value })}
                      className="w-full appearance-none rounded-xl border border-veda-border bg-veda-surface px-3.5 py-2.5 pr-10 text-[13px] font-medium text-veda-text shadow-xs focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none transition"
                    >
                      <option value="">— Select Prayer Intention —</option>
                      {INTENTION_SUGGESTIONS.map((sug) => (
                        <option key={sug} value={sug}>
                          {sug}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-veda-muted">
                      <ChevronDown size={16} />
                    </div>
                  </div>
                  {errors.mainIntention && (
                    <p className="mt-1 text-[11px] text-veda-error">{errors.mainIntention}</p>
                  )}
                </div>

                {/* Specific prayer intention */}
                <div>
                  <label className="text-[11.5px] font-semibold text-veda-text">
                    Specific Prayer / Personal Sankalp (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Provide names of family members, specific wish, or health recovery intention to be named during Anushthan."
                    value={sankalpDetails.specificSankalp || ""}
                    onChange={(e) => updateSankalpDetails({ specificSankalp: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface p-2.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                  />
                </div>

                {/* Special Instructions Collapsible */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setIsSpecialInstructionsOpen(!isSpecialInstructionsOpen)}
                    className="flex w-full items-center justify-between py-1 text-left text-[12.5px] font-semibold text-veda-warning hover:text-veda-primary-hover transition cursor-pointer"
                  >
                    <span>+ Add Special Chanting Requests or Pandit Notes (Optional)</span>
                    {isSpecialInstructionsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {isSpecialInstructionsOpen && (
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div>
                        <label className="text-[11.5px] font-medium text-veda-muted">
                          Specific Focus or Deity Aspect
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Include Samput Mantra"
                          value={sankalpDetails.specialRequest || ""}
                          onChange={(e) => updateSankalpDetails({ specialRequest: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11.5px] font-medium text-veda-muted">
                          Coordination Note
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Call before commencement"
                          value={sankalpDetails.specialInstructions || ""}
                          onChange={(e) =>
                            updateSankalpDetails({ specialInstructions: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* SECTION 5: FAMILY MEMBERS (CO-YAJMANS) */}
            <section className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint text-[11px] font-bold text-veda-warning">
                    5
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Family Members & Co-Yajmans
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[10.5px] font-medium text-veda-muted">
                  Optional
                </span>
              </div>

              <div className="mt-3.5 space-y-3">
                {/* Member List */}
                {familyMembers && familyMembers.length > 0 ? (
                  <div className="space-y-2">
                    {familyMembers.map((member, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg border border-veda-border bg-veda-surface-tint/50 p-2.5 text-[12.5px]"
                      >
                        <div>
                          <span className="font-semibold text-veda-text">{member.name}</span>
                          <span className="ml-2 text-[11px] text-veda-muted">
                            ({member.relation || "Family"} • {member.gender || "Member"})
                          </span>
                          {member.gotra && (
                            <span className="ml-2 text-[10.5px] text-veda-warning">
                              Gotra: {member.gotra}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEditMember(idx)}
                            className="text-veda-muted hover:text-veda-warning transition p-1 cursor-pointer"
                            title="Edit member"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFamilyMember(idx)}
                            className="text-veda-muted hover:text-veda-error transition p-1 cursor-pointer"
                            title="Remove member"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[12px] text-veda-muted">
                    Include family members in the daily Sankalp recitations (optional).
                  </p>
                )}

                {/* Add / Edit Member Drawer */}
                {editingMemberIdx !== null ? (
                  <div className="rounded-lg border border-veda-border bg-veda-surface-tint/80 p-3 space-y-2.5">
                    <p className="text-[12px] font-semibold text-veda-text">
                      {editingMemberIdx === "new" ? "Add Family Member" : "Edit Family Member"}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div>
                        <input
                          type="text"
                          placeholder="Member Full Name *"
                          value={memberFormData.name}
                          onChange={(e) => {
                            setMemberFormData((p) => ({ ...p, name: e.target.value }));
                            if (memberFormError) setMemberFormError("");
                          }}
                          className={`w-full rounded-lg border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:outline-none ${
                            memberFormError ? "border-veda-error focus:border-veda-error" : "border-veda-border focus:border-veda-focus focus:ring-1 focus:ring-veda-focus"
                          }`}
                        />
                        {memberFormError && (
                          <p className="mt-1 text-[10.5px] text-veda-error">{memberFormError}</p>
                        )}
                      </div>
                      <div>
                        <select
                          value={memberFormData.relation}
                          onChange={(e) =>
                            setMemberFormData((p) => ({ ...p, relation: e.target.value }))
                          }
                          className="w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                        >
                          {FAMILY_RELATIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <input
                          type="text"
                          placeholder="Gotra (optional)"
                          value={memberFormData.gotra}
                          onChange={(e) =>
                            setMemberFormData((p) => ({ ...p, gotra: e.target.value }))
                          }
                          className="w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:ring-1 focus:ring-veda-focus focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCancelMemberForm}
                        className="rounded-lg border border-veda-border bg-veda-surface px-3 py-1 text-[11.5px] font-medium text-veda-muted hover:bg-veda-surface-tint hover:text-veda-text transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveMember}
                        className="rounded-lg bg-veda-primary px-3.5 py-1 text-[11.5px] font-bold text-veda-text shadow-2xs hover:bg-veda-primary-hover transition cursor-pointer"
                      >
                        {editingMemberIdx === "new" ? "Save Member" : "Update Member"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenAddMember}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-veda-border bg-veda-surface-tint px-3 py-1.5 text-[11.5px] font-semibold text-veda-warning hover:border-veda-primary hover:bg-veda-surface transition cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>+ Add Family Member</span>
                  </button>
                )}
              </div>
            </section>

            {/* SECTION 6: CONSECRATED SAMAGRI & ANUSHTHAN INCLUSIONS */}
            <section className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint text-[11px] font-bold text-veda-warning">
                    6
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Sacred Samagri & Inclusions
                  </h2>
                </div>
                <span className="rounded-full bg-veda-success/10 border border-veda-success/30 px-2.5 py-0.5 text-[10.5px] font-semibold text-veda-success">
                  Fully Included
                </span>
              </div>

              <div className="mt-3.5 space-y-2.5 text-[12px] text-veda-muted">
                <p>
                  Every Veda Structure Mantra Japa is an authentic Shastric anushthan conducted with uncompromised ritual purity. All necessary items are fully covered by the package Dakshina:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1">
                  <div className="flex items-center gap-2 rounded-lg bg-veda-surface-tint p-2 border border-veda-border">
                    <Check size={14} className="text-veda-success shrink-0" />
                    <span>Consecrated Japa Mala (Rudraksha / Tulsi)</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-veda-surface-tint p-2 border border-veda-border">
                    <Check size={14} className="text-veda-success shrink-0" />
                    <span>Initiated Vedic Purohit Team Dakshina</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-veda-surface-tint p-2 border border-veda-border">
                    <Check size={14} className="text-veda-success shrink-0" />
                    <span>Daily Sankalpa & Havan Ahutis</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-veda-surface-tint p-2 border border-veda-border">
                    <Check size={14} className="text-veda-success shrink-0" />
                    <span>Sanctified Prasadam & Consecrated Mala Delivery</span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* =========================================================================
              RIGHT COLUMN: STICKY DESKTOP ORDER SUMMARY (30-35% width)
          ========================================================================== */}
          <div className="lg:col-span-4 lg:sticky lg:top-6 space-y-4 self-start">
            <div className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs max-h-[calc(100vh-2rem)] overflow-y-auto">
              {/* Thumbnail Hero */}
              <div className="relative h-28 w-full overflow-hidden rounded-lg bg-veda-surface-tint">
                <img
                  src={primaryImg}
                  alt={service?.name || "Japa Ritual"}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                  <p className="font-serif text-[14px] font-bold leading-tight truncate">
                    {service?.name || "Vedic Mantra Japa"}
                  </p>
                  <p className="text-[10px] text-veda-secondary">
                    {formatCount(activeCount)} Chants • {displayRequiredDays} Days Anushthan
                  </p>
                </div>
              </div>

              {/* Ceremony Details Breakdown */}
              <div className="mt-3.5 space-y-2 border-b border-veda-border pb-3 text-[12px]">
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Recitation Count:</span>
                  <span className="font-semibold text-veda-text">
                    {formatCount(activeCount)} Japa
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Purohit Squad:</span>
                  <span className="font-semibold text-veda-text">
                    {currentPandits} Officiating Scholars
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Commencement:</span>
                  <span className="font-semibold text-veda-text">
                    {configuration.bookingDate ? formatFriendlyDate(configuration.bookingDate) : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Completion Date:</span>
                  <span className="font-semibold text-veda-success">
                    {displayCompletionDate ? formatFriendlyDate(displayCompletionDate) : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Daily Chanting:</span>
                  <span className="font-semibold text-veda-text">
                    {configuration.bookingTime || "06:00 AM"} ({service?.dailyHours || "4 Hours / Day"})
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Arrangement:</span>
                  <span className="font-semibold text-veda-text">
                    {ARRANGEMENT_MODE_LABELS[currentMode]?.badge || "Kashi Kshetra"}
                  </span>
                </div>
              </div>

              {/* Authoritative Price Breakdown */}
              <div className="mt-3 space-y-1.5 border-b border-veda-border pb-3 text-[12px]">
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Base Package Dakshina:</span>
                  <span className="font-medium text-veda-text">
                    ₹{Number(finalAmount).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Officiating Purohits:</span>
                  <span className="text-veda-success font-medium">Included</span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Consecrated Samagri & Mala:</span>
                  <span className="text-veda-success font-medium">Included</span>
                </div>
              </div>

              {/* Total Authoritative Dakshina */}
              <div className="mt-3 flex items-baseline justify-between">
                <div>
                  <span className="block text-[10.5px] uppercase tracking-wider font-bold text-veda-muted">
                    Total Authoritative Dakshina
                  </span>
                  <span className="text-[10px] text-veda-muted">All inclusions covered</span>
                </div>
                <div className="text-right">
                  <div className="font-serif text-[22px] font-bold text-veda-warning flex items-center gap-1.5 justify-end">
                    <span>₹{Number(finalAmount).toLocaleString("en-IN")}</span>
                    {isCalculatingPrice && (
                      <RefreshCw size={15} className="animate-spin text-veda-warning" />
                    )}
                  </div>
                </div>
              </div>

              {/* Terms Acceptance */}
              <div className="mt-4 pt-3 border-t border-veda-border">
                <label className="flex items-start gap-2 text-[11px] text-veda-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTermsAccepted}
                    onChange={(e) => setIsTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded accent-[var(--veda-primary)] focus:ring-veda-focus"
                  />
                  <span>
                    I confirm that the Yajman names, Gotra, and Sankalp intentions provided are accurate for ceremonial recitation.
                  </span>
                </label>
              </div>

              {/* Confirm & Book Button */}
              <button
                type="button"
                disabled={!isTermsAccepted || isSubmitting || isOpeningPayment || isCalculatingPrice}
                onClick={initiateBookingAndPayment}
                className="mt-4 w-full rounded-xl bg-veda-primary py-3 text-center text-[13.5px] font-bold text-veda-text shadow-md hover:bg-veda-primary-hover active:scale-[0.99] transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting || isOpeningPayment ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>Connecting Authoritative Gateway...</span>
                  </>
                ) : (
                  <>
                    <Lock size={15} />
                    <span>Confirm & Pay Dakshina</span>
                  </>
                )}
              </button>

              {/* Trust Badges */}
              <div className="mt-3 flex items-center justify-center gap-4 text-[10.5px] text-veda-muted">
                <span className="flex items-center gap-1">
                  <ShieldCheck size={13} className="text-veda-success" /> 100% Initiated Scholars
                </span>
                <span className="flex items-center gap-1">
                  <Lock size={12} className="text-veda-muted" /> Cashfree Secure 256-bit
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* =========================================================================
          MOBILE STICKY BOTTOM DRAWER (Screen width < 1024px)
      ========================================================================== */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-veda-border bg-veda-surface/95 backdrop-blur-md px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="block text-[10px] uppercase tracking-wider font-bold text-veda-muted">
              Total Dakshina
            </span>
            <div className="font-serif text-[18px] font-bold text-veda-warning flex items-center gap-1.5">
              <span>₹{Number(finalAmount).toLocaleString("en-IN")}</span>
              {isCalculatingPrice && (
                <RefreshCw size={13} className="animate-spin text-veda-warning" />
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={!isTermsAccepted || isSubmitting || isOpeningPayment || isCalculatingPrice}
            onClick={initiateBookingAndPayment}
            className="flex-1 max-w-[240px] rounded-xl bg-veda-primary py-2.5 text-center text-[12.5px] font-bold text-veda-text shadow-md hover:bg-veda-primary-hover transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
          >
            {isSubmitting || isOpeningPayment ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Lock size={13} />
            )}
            <span>Book Anushthan</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default JapaSinglePageBooking;

