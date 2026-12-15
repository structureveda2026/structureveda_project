import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  PageFade,
  Reveal,
  CountUp,
  PATH_EASE,
} from "../motion/PathMotion";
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
  BookOpen,
} from "lucide-react";
import whyKashiGhatImg from "../../../../assets/images/path/why-kashi-ghat.webp";
import participateOnlineImg from "../../../../assets/images/path/participate-online.webp";
import {
  useRitualBooking,
  VEDIC_RASHIS,
  VEDIC_NAKSHATRAS,
  FAMILY_RELATIONS,
} from "../../context/RitualBookingContext";

const ARRANGEMENT_MODE_LABELS = {
  kashi: {
    title: "Kashi Sacred Shrines & Ghats (Varanasi)",
    desc: "Recited in Varanasi at sacred temple sanctums and Ganga ghats by trained Vedic scholars.",
    badge: "Kashi Sanctum",
    icon: Sparkles,
    thumbnail: whyKashiGhatImg,
    alt: "Kashi stone ghats along the Ganga river",
  },
  remote: {
    title: "Remote Sankalpa",
    desc: "Your personal Sankalpa is consecrated in Kashi on your behalf. Recording or live viewing is not guaranteed; if available it will be mentioned on the listing.",
    badge: "Online & Global",
    icon: Video,
    thumbnail: participateOnlineImg,
    alt: "Remote Sankalpa participation from home",
  },
  customer_home: {
    title: "At Devotee Residence / Premises",
    desc: "Initiated Vedic scholars arrive at your venue with complete classical Granth Pothi setup.",
    badge: "Personal Venue",
    icon: Home,
  },
  temple: {
    title: "Consecrated Mandir",
    desc: "Conducted in a consecrated temple sanctum adhering to traditional recitation protocols.",
    badge: "Temple Sanctum",
    icon: MapPin,
  },
  veda_structure: {
    title: "Veda Structure Consecrated Centre",
    desc: "Arranged inside our dedicated Vedic sanctuary with authentic acoustic chanting halls.",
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

const FORMAT_LABELS = {
  single_session: {
    title: "Single Session Recitation",
    desc: "Continuous recitation completed in one uninterrupted session (approx. 2–4 hours).",
    badge: "Single Day",
  },
  same_day: {
    title: "Same-Day Extended",
    desc: "Extended morning and evening sessions performed within the same calendar day.",
    badge: "Single Day",
  },
  multi_day: {
    title: "Multi-Day Sacred Anushthan",
    desc: "Structured across consecutive days with systematic daily chapter recitations.",
    badge: "Multi-Day",
  },
  custom_request: {
    title: "Custom Astrological Schedule",
    desc: "Tailored recitation timeline evaluated according to birth chart or astrological Muhurat.",
    badge: "Customized",
  },
};

const TIME_PRESETS = [
  { label: "06:00 AM", desc: "Brahma Muhurta (06:00 AM - Most Auspicious)" },
  { label: "08:30 AM", desc: "Pratah Kalin (08:30 AM - Morning Recitation)" },
  { label: "11:00 AM", desc: "Madhyahna (11:00 AM - Noon Session)" },
  { label: "05:30 PM", desc: "Sayankalin (05:30 PM - Evening Recitation)" },
  { label: "07:30 PM", desc: "Sandhya Samapti (07:30 PM - Dusk Purnahuti)" },
];

const INTENTION_SUGGESTIONS = [
  "Ayushya & Health Protection (आयुष्य व आरोग्य)",
  "Removal of Pitru / Graha Doshas (पितृ व ग्रह दोष निवारण)",
  "Family Peace & Domestic Harmony (पारिवारिक सुख व शांति)",
  "Spiritual Wisdom, Moksha & Punya (आध्यात्मिक ज्ञान व पुण्य)",
  "Victory in Endeavours & Obstacle Removal (कार्य सिद्धि)",
  "General Welfare & Divine Blessings (सर्व कल्याण)",
];

/**
 * Calculates completion date (commencement date + days - 1)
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

const PathSinglePageBooking = () => {
  const navigate = useNavigate();
  const shouldReduce = useReducedMotion();
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 40) {
        setHasScrolled(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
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

  // 1. Available Formats
  const availableFormats = useMemo(() => {
    if (Array.isArray(service?.availableFormats) && service.availableFormats.length > 0) {
      return service.availableFormats;
    }
    return ["single_session", "same_day"];
  }, [service]);

  const activeFormat = useMemo(() => {
    const current = configuration.format || configuration.selectedFormat;
    if (current && availableFormats.includes(current)) {
      return current;
    }
    return availableFormats[0] || "single_session";
  }, [configuration.format, configuration.selectedFormat, availableFormats]);

  const isSingleSession = activeFormat === "single_session" || activeFormat === "same_day";

  // 2. Available Durations
  const availableDurations = useMemo(() => {
    if (Array.isArray(service?.availableDurations) && service.availableDurations.length > 0) {
      return service.availableDurations;
    }
    return ["3 to 4 Hours"];
  }, [service]);

  const activeDuration = useMemo(() => {
    const current = configuration.duration || configuration.durationSelected;
    if (current && availableDurations.includes(current)) {
      return current;
    }
    return availableDurations[0] || "3 to 4 Hours";
  }, [configuration.duration, configuration.durationSelected, availableDurations]);

  // 3. Days Constraints & Coupling
  const minDays = Number(service?.minimumDays) || 1;
  const maxDays = isSingleSession ? 1 : Math.max(minDays, Number(service?.maximumDays) || 9);
  const recDays = isSingleSession
    ? 1
    : Math.min(Math.max(minDays, Number(service?.recommendedDays) || minDays), maxDays);

  const activeDays = useMemo(() => {
    if (isSingleSession) return 1;
    const current = Number(configuration.days);
    if (!isNaN(current) && current >= minDays && current <= maxDays) {
      return current;
    }
    return recDays;
  }, [isSingleSession, configuration.days, minDays, maxDays, recDays]);

  // 4. Pandit Constraints
  const minPandits = Number(service?.minimumPandits) || 1;
  const maxPandits = Math.max(minPandits, Number(service?.maximumPandits) || 5);
  const recPandits = Math.min(
    Math.max(minPandits, Number(service?.recommendedPandits) || minPandits),
    maxPandits
  );

  const activePandits = useMemo(() => {
    const current = Number(configuration.panditCount);
    if (!isNaN(current) && current >= minPandits && current <= maxPandits) {
      return current;
    }
    return recPandits;
  }, [configuration.panditCount, minPandits, maxPandits, recPandits]);

  const panditOptions = useMemo(() => {
    const list = [];
    for (let i = minPandits; i <= maxPandits; i++) {
      list.push(i);
    }
    return list;
  }, [minPandits, maxPandits]);

  // 5. Completion Date Calculation
  const displayCompletionDate = useMemo(() => {
    if (priceBreakdown?.completionDate) return priceBreakdown.completionDate;
    return calculateCompletionDate(configuration.bookingDate, activeDays);
  }, [priceBreakdown?.completionDate, configuration.bookingDate, activeDays]);

  // 6. Supported Arrangement Modes
  const supportedModes = useMemo(() => {
    const list = [];
    if (service?.isKashiAvailable !== false) list.push("kashi");
    if (service?.isRemoteAvailable !== false) list.push("remote");
    return list.length > 0 ? list : ["kashi", "remote"];
  }, [service]);

  const currentMode = configuration.arrangementMode || configuration.locationType || supportedModes[0] || "kashi";
  const requiresPhysicalAddress = currentMode === "customer_home" || currentMode === "temple" || currentMode === "other";

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      String(service?.id || "")
    );

  // Trigger price calculation when configuration changes
  useEffect(() => {
    if (!service?.slug) return;
    calculatePrice({
      ...(isUuid ? { serviceId: service.id } : {}),
      serviceSlug: service.slug,
      serviceType: "PATH",
      format: activeFormat,
      selectedFormat: activeFormat,
      duration: activeDuration,
      durationSelected: activeDuration,
      days: activeDays,
      durationDays: activeDays,
      panditCount: activePandits,
      commencementDate: configuration.bookingDate || undefined,
      bookingDate: configuration.bookingDate || undefined,
      arrangementMode: currentMode,
      locationType: currentMode,
    });
  }, [
    service?.id,
    service?.slug,
    activeFormat,
    activeDuration,
    activeDays,
    activePandits,
    configuration.bookingDate,
    currentMode,
    calculatePrice,
  ]);

  // Handlers
  const handleFormatChange = (fmt) => {
    const isSingle = fmt === "single_session" || fmt === "same_day";
    const newDays = isSingle ? 1 : recDays;
    const newCompletion = calculateCompletionDate(configuration.bookingDate, newDays);

    updateConfiguration({
      format: fmt,
      selectedFormat: fmt,
      days: newDays,
      durationDays: newDays,
      completionDate: newCompletion,
    });
  };

  const handleDurationChange = (dur) => {
    updateConfiguration({
      duration: dur,
      durationSelected: dur,
    });
  };

  const handleDaysChange = (dCount) => {
    const num = Number(dCount);
    const newCompletion = calculateCompletionDate(configuration.bookingDate, num);
    updateConfiguration({
      days: num,
      durationDays: num,
      completionDate: newCompletion,
    });
  };

  const handlePanditChange = (pCount) => {
    updateConfiguration({
      panditCount: Number(pCount),
    });
  };

  const handleDateChange = (e) => {
    const dateVal = e.target.value;
    const newCompletion = calculateCompletionDate(dateVal, activeDays);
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

  // Display Amount from backend or service
  const finalAmount =
    priceBreakdown?.totalAmount != null
      ? priceBreakdown.totalAmount
      : priceBreakdown?.calculatedAmount != null
      ? priceBreakdown.calculatedAmount
      : service?.startingPrice || 0;

  const primaryImg =
    service?.bannerImage || service?.image || "/assets/c-gita.jpg";

  return (
    <PageFade className="veda-path-scope min-h-screen bg-[#FFF8EB] text-[#2B241D] pb-24 sm:pb-16">
      {/* =========================================================================
          TOP BREADCRUMB & HEADER BAR
      ========================================================================== */}
      <header className="border-b border-veda-border bg-veda-surface/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to={service?.slug ? `/yagya-puja/path/${service.slug}` : "/yagya-puja"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-muted hover:bg-veda-surface hover:text-veda-text transition focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              title="Return to Service Details"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-veda-warning">
                  Scripture Path Recitation
                </span>
                <span className="text-veda-muted/60">•</span>
                <span className="text-[11px] text-veda-muted">Authentic Granth Chanting</span>
              </div>
              <h1 className="font-serif text-[20px] sm:text-[24px] font-semibold text-[#2B241D] leading-tight">
                {service?.name || "Sacred Scripture Path"}
              </h1>
            </div>
          </div>

          {/* Quick Price Pill */}
          <div className="hidden sm:flex items-center gap-3 border-l border-[#EAD8B8] pl-4">
            <div className="text-right">
              <span className="block text-[12px] uppercase tracking-wider font-semibold text-[#685C4F]">
                Dakshina
              </span>
              <span className="font-sans text-[18px] font-bold text-[#B45309]">
                {isCalculatingPrice ? (
                  <RefreshCw size={14} className="inline animate-spin text-[#FCA312]" />
                ) : priceError ? (
                  <span className="text-[14px] font-medium text-[#685C4F]">
                    Price will be confirmed shortly
                  </span>
                ) : (
                  <CountUp value={finalAmount} prefix="₹" duration={0.3} />
                )}
              </span>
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
            {/* Price Notice Banner (never expose internal errors) */}
            {priceError && (
              <div className="rounded-xl border border-[#F1E4CC] bg-white p-3.5 text-[14px] text-[#685C4F] flex items-center gap-2.5">
                <AlertCircle size={16} className="shrink-0 text-[#B45309]" />
                <p>Price will be confirmed shortly.</p>
              </div>
            )}

            {/* Submission Error Banner */}
            {(submissionError || paymentError) && (
              <div className="rounded-xl border border-veda-error/30 bg-veda-error/5 p-3.5 text-[12.5px] text-veda-error flex items-start gap-2.5">
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-veda-error" />
                <div>
                  <p className="font-semibold">Unable to Process Reservation</p>
                  <p className="mt-0.5 text-veda-error">{submissionError || paymentError}</p>
                </div>
              </div>
            )}

            {/* SECTION 1: RECITATION FORMAT & SCHEDULE */}
            <Reveal immediate>
            <section
              data-error-field="format"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[11px] font-bold text-veda-warning">
                    1
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Recitation Format & Sacred Schedule
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[10.5px] font-medium text-veda-muted">
                  {availableFormats.length} Formats Available
                </span>
              </div>

              {/* Format (Read-only info as format does not alter Dakshina) */}
              <div className="mt-4">
                <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#685C4F] mb-2">
                  Included Recitation Format
                </label>
                <div className="rounded-xl border border-[#F1E4CC] bg-[#FFF8EB]/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-sans text-[16px] font-semibold text-[#2B241D]">
                      {(FORMAT_LABELS[activeFormat] || {}).title ||
                        activeFormat.replace(/_/g, " ")}
                    </h3>
                    <span className="rounded-full bg-white border border-[#F1E4CC] px-2.5 py-0.5 text-[12px] font-medium text-[#B45309]">
                      {(FORMAT_LABELS[activeFormat] || {}).badge || "Standard"}
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-[#685C4F]">
                    {(FORMAT_LABELS[activeFormat] || {}).desc ||
                      "Traditional scriptural recitation adhering to Vedic norms."}
                  </p>
                </div>
              </div>

              {/* Scripture Specific Meta Badge */}
              {(service?.chapterStructure || service?.estimatedRecitationHours || service?.scripture) && (
                <div className="mt-4 rounded-lg border border-veda-border bg-veda-surface-tint/70 p-3 text-[11.5px] text-veda-muted flex flex-wrap items-center gap-4">
                  {service?.scripture && (
                    <span className="flex items-center gap-1 text-veda-text font-medium">
                      <BookOpen size={13} className="text-veda-warning" />
                      Scripture: {service.scripture}
                    </span>
                  )}
                  {service?.chapterStructure && (
                    <span>• Chapters: {service.chapterStructure}</span>
                  )}
                  {service?.estimatedRecitationHours && (
                    <span>• Est. Duration: {service.estimatedRecitationHours}</span>
                  )}
                </div>
              )}

              {/* Duration, Days & Read-only Scholars */}
              <div className="mt-4 rounded-xl border border-[#F1E4CC] bg-[#FFF8EB]/60 p-3.5 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {/* Duration Selector */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#2B241D] mb-1">
                      Session Duration
                    </label>
                    <select
                      value={activeDuration}
                      onChange={(e) => handleDurationChange(e.target.value)}
                      className="w-full rounded-lg border border-[#EAD8B8] bg-white px-2.5 py-2 text-[14px] font-medium text-[#2B241D] focus:border-[#FCA312] focus:outline-none"
                    >
                      {availableDurations.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Days Selector (Hidden when always 1 day) */}
                  {!isSingleSession && !(minDays === 1 && maxDays === 1) && (
                    <div>
                      <label className="block text-[12px] font-semibold text-[#2B241D] mb-1">
                        Anushthan Days
                      </label>
                      <select
                        value={activeDays}
                        onChange={(e) => handleDaysChange(e.target.value)}
                        className="w-full rounded-lg border border-[#EAD8B8] bg-white px-2.5 py-2 text-[14px] font-medium text-[#2B241D] focus:border-[#FCA312] focus:outline-none"
                      >
                        {Array.from({ length: maxDays - minDays + 1 }, (_, i) => minDays + i).map(
                          (d) => (
                            <option key={d} value={d}>
                              {d} Days {d === recDays ? "(Recommended)" : ""}
                            </option>
                          )
                        )}
                      </select>
                      {errors.days && (
                        <p className="mt-0.5 text-[12px] text-[#DC2626]">{errors.days}</p>
                      )}
                    </div>
                  )}

                  {/* Officiating Scholars (Read-only info) */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#2B241D] mb-1">
                      Officiating Scholars
                    </label>
                    <div className="rounded-lg border border-[#F1E4CC] bg-white px-3 py-2 text-[14px] font-medium text-[#2B241D]">
                      {activePandits} Vedic scholars
                    </div>
                  </div>
                </div>

                {/* Commencement Date & Muhurta Time */}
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
                      className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                    />
                    {errors.bookingDate && (
                      <motion.p
                        initial={shouldReduce ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: shouldReduce ? 0 : 0.2, ease: PATH_EASE }}
                        className="mt-1 text-[11px] text-veda-error"
                      >
                        {errors.bookingDate}
                      </motion.p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11.5px] font-semibold text-veda-text mb-1">
                      Daily Recitation Muhurta
                    </label>
                    <select
                      value={configuration.bookingTime || "06:00 AM"}
                      onChange={(e) => handleTimePresetChange(e.target.value)}
                      className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                  <div className="flex items-center gap-2 rounded-lg bg-veda-success/10 border border-veda-success/25 px-3 py-2 text-[12px] text-veda-success">
                    <CheckCircle2 size={15} className="shrink-0 text-veda-success" />
                    <span>
                      Recitation timeline: <strong>{formatFriendlyDate(configuration.bookingDate)}</strong>
                      {!isSingleSession && (
                        <>
                          {" "}to <strong>{formatFriendlyDate(displayCompletionDate)}</strong> ({activeDays} consecutive days)
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>
            </section>
            </Reveal>

            {/* SECTION 2: ARRANGEMENT MODE & VENUE */}
            <Reveal>
            <section
              data-error-field="arrangementMode"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[11px] font-bold text-veda-warning">
                    2
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Recitation Sanctum & Venue
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[10.5px] font-medium text-veda-muted">
                  Sanctified Options
                </span>
              </div>

              {/* Mode Selection Grid with 64px thumbnails */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                          ? "border-[#FCA312] bg-[#FFF8EB] shadow-sm ring-1 ring-[#FCA312]"
                          : "border-[#F1E4CC] bg-white hover:border-[#FCA312]"
                      }`}
                    >
                      {info.thumbnail ? (
                        <img
                          src={info.thumbnail}
                          alt={info.alt || info.title}
                          className="h-16 w-16 shrink-0 rounded-lg border border-[#F1E4CC] object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-[#F1E4CC] bg-[#FFF8EB] text-[#B45309]">
                          <Icon size={20} />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-sans text-[15px] font-semibold text-[#2B241D]">
                            {info.title}
                          </h3>
                          {isSelected && (
                            <motion.span
                              initial={shouldReduce ? false : { scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: shouldReduce ? 0 : 0.2, ease: PATH_EASE }}
                              className="shrink-0 text-[#B45309]"
                            >
                              <Check size={15} />
                            </motion.span>
                          )}
                        </div>
                        <p className="mt-1 text-[13px] leading-relaxed text-[#685C4F]">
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
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                      />
                      {errors.pincode && (
                        <p className="mt-0.5 text-[10.5px] text-veda-error">{errors.pincode}</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-lg border border-veda-border bg-veda-surface-tint/60 p-2.5 text-[11.5px] text-veda-muted flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-veda-success shrink-0" />
                  <span>
                    No physical venue setup is required from you. Your Sankalpa is consecrated in Kashi; recording or live viewing is not guaranteed and, if available, is mentioned on the listing.
                  </span>
                </div>
              )}
            </section>
            </Reveal>

            {/* SECTION 3: PRIMARY DEVOTEE (YAJMAN DETAILS) */}
            <Reveal>
            <section
              data-error-field="name"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[11px] font-bold text-veda-warning">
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
                        placeholder="e.g. Suresh Varma"
                        value={yajmanDetails.name || ""}
                        onChange={(e) => updateYajmanDetails({ name: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-8 pr-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-8 pr-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-8 pr-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                      className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[12.5px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                    <div className="mt-3 rounded-lg border border-veda-border bg-veda-surface-tint/60 p-3.5 space-y-3">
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
                            placeholder="e.g. Vashishta, Sandilya"
                            disabled={yajmanDetails.gotra === "Unknown"}
                            value={yajmanDetails.gotra === "Unknown" ? "Kashyapa (Pramana)" : yajmanDetails.gotra || ""}
                            onChange={(e) => updateYajmanDetails({ gotra: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus disabled:bg-veda-surface-tint/60 disabled:text-veda-muted transition"
                          />
                        </div>

                        {/* Rashi */}
                        <div>
                          <label className="text-[11.5px] font-medium text-veda-muted">Moon Sign (Rashi)</label>
                          <select
                            value={yajmanDetails.rashi || ""}
                            onChange={(e) => updateYajmanDetails({ rashi: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                          />
                        </div>
                        <div>
                          <label className="text-[11.5px] font-medium text-veda-muted">Time of Birth</label>
                          <input
                            type="time"
                            value={yajmanDetails.timeOfBirth || ""}
                            onChange={(e) => updateYajmanDetails({ timeOfBirth: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                          />
                        </div>
                        <div>
                          <label className="text-[11.5px] font-medium text-veda-muted">Place of Birth</label>
                          <input
                            type="text"
                            placeholder="City / State"
                            value={yajmanDetails.placeOfBirth || ""}
                            onChange={(e) => updateYajmanDetails({ placeOfBirth: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
            </Reveal>

            {/* SECTION 4: SACRED SANKALP & PRAYER */}
            <Reveal>
            <section
              data-error-field="mainIntention"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[11px] font-bold text-veda-warning">
                    4
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Sacred Sankalp & Prayer Intention
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[10.5px] font-medium text-veda-muted">
                  Recited with Scripture Pothi
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {/* Intention suggestions */}
                <div>
                  <label className="text-[11.5px] font-semibold text-veda-text">
                    Select Prayer Intention <span className="text-veda-error">*</span>
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {INTENTION_SUGGESTIONS.map((sug) => {
                      const isSelected = sankalpDetails.mainIntention === sug;
                      return (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => updateSankalpDetails({ mainIntention: sug, purpose: sug })}
                          className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus ${
                            isSelected
                              ? "bg-veda-primary text-veda-text font-semibold shadow-2xs"
                              : "bg-veda-surface-tint border border-veda-border text-veda-muted hover:border-veda-primary/60 hover:text-veda-text"
                          }`}
                        >
                          {sug}
                        </button>
                      );
                    })}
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
                    placeholder="Provide specific family intentions, health blessings, or ancestral prayer details to be named during the Path."
                    value={sankalpDetails.specificSankalp || ""}
                    onChange={(e) => updateSankalpDetails({ specificSankalp: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface p-2.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                  />
                </div>

                {/* Special Instructions Collapsible */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setIsSpecialInstructionsOpen(!isSpecialInstructionsOpen)}
                    className="flex w-full items-center justify-between py-1 text-left text-[12.5px] font-semibold text-veda-warning hover:text-veda-primary-hover transition cursor-pointer"
                  >
                    <span>+ Add Special Chapter Focus or Pandit Notes (Optional)</span>
                    {isSpecialInstructionsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {isSpecialInstructionsOpen && (
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div>
                        <label className="text-[11.5px] font-medium text-veda-muted">
                          Specific Adhyaya / Chapter Focus
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Focus on Chapter 11 (Vishwaroop Darshan)"
                          value={sankalpDetails.specialRequest || ""}
                          onChange={(e) => updateSankalpDetails({ specialRequest: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                        />
                      </div>
                      <div>
                        <label className="text-[11.5px] font-medium text-veda-muted">
                          Coordination Note
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Notify before final Aarti & Purnahuti"
                          value={sankalpDetails.specialInstructions || ""}
                          onChange={(e) =>
                            updateSankalpDetails({ specialInstructions: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[11px] font-bold text-veda-warning">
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
                        className="flex items-center justify-between rounded-lg border border-veda-border bg-veda-surface-tint/60 p-2.5 text-[12.5px]"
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
                    Include family members in the daily Path Sankalp (optional).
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
                          className={`w-full rounded-lg border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:outline-none focus:ring-1 transition ${
                            memberFormError
                              ? "border-veda-error focus:border-veda-error focus:ring-veda-error"
                              : "border-veda-border focus:border-veda-focus focus:ring-veda-focus"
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
                          className="w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                          className="w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-1.5 text-[12px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCancelMemberForm}
                        className="rounded-lg border border-veda-border bg-veda-surface px-3 py-1 text-[11.5px] font-medium text-veda-muted hover:bg-veda-surface-tint transition cursor-pointer"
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
            </Reveal>

            {/* SECTION 6: SACRED SAMAGRI & RECITATION INCLUSIONS */}
            <section className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[11px] font-bold text-veda-warning">
                    6
                  </span>
                  <h2 className="font-serif text-[16px] sm:text-[17px] font-bold text-veda-text">
                    Sacred Samagri & Inclusions
                  </h2>
                </div>
                <span className="rounded-full bg-veda-success/10 border border-veda-success/25 px-2.5 py-0.5 text-[10.5px] font-semibold text-veda-success">
                  Fully Included
                </span>
              </div>

              <div className="mt-3.5 space-y-2.5 text-[12px] text-veda-muted">
                <p>
                  Every Veda Structure Path Recitation is conducted using verified classical Sanskrit / Bhasha Granths with strict adherence to phonetic Svara and Agamic protocols:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1 text-veda-text">
                  <div className="flex items-center gap-2 rounded-lg bg-veda-surface-tint p-2 border border-veda-border">
                    <Check size={14} className="text-veda-success shrink-0" />
                    <span>Consecrated Granth Pothi & Asana</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-veda-surface-tint p-2 border border-veda-border">
                    <Check size={14} className="text-veda-success shrink-0" />
                    <span>Initiated Vedic Acharya Dakshina</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-veda-surface-tint p-2 border border-veda-border">
                    <Check size={14} className="text-veda-success shrink-0" />
                    <span>Daily Purnahuti, Aarti & Pushpanjali</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-veda-surface-tint p-2 border border-veda-border">
                    <Check size={14} className="text-veda-success shrink-0" />
                    <span>Sanctified Prasadam Dispatched to Devotee</span>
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
              {/* Service Image & Title */}
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#F1E4CC] bg-[#FFF8EB]">
                <img
                  src={primaryImg}
                  alt={service?.imageAlt || service?.name || "Path Recitation"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3">
                <p className="font-sans text-[16px] font-semibold leading-tight text-[#2B241D]">
                  {service?.name || "Vedic Path"}
                </p>
                <p className="mt-0.5 text-[13px] text-[#685C4F]">
                  {FORMAT_LABELS[activeFormat]?.title || "Sacred Recitation"}
                </p>
              </div>

              {/* Ceremony Details Breakdown */}
              <div className="mt-3.5 space-y-2 border-b border-veda-border pb-3 text-[12px]">
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Format:</span>
                  <span className="font-semibold text-veda-text">
                    {FORMAT_LABELS[activeFormat]?.title || activeFormat}
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Duration:</span>
                  <span className="font-semibold text-veda-text">
                    {activeDuration} ({activeDays} Day{activeDays > 1 ? "s" : ""})
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Officiating Scholars:</span>
                  <span className="font-semibold text-veda-text">
                    {activePandits} Vedic scholars
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Commencement:</span>
                  <span className="font-semibold text-veda-text">
                    {configuration.bookingDate ? formatFriendlyDate(configuration.bookingDate) : "—"}
                  </span>
                </div>
                {!isSingleSession && (
                  <div className="flex items-center justify-between text-veda-muted">
                    <span>Completion Date:</span>
                    <span className="font-semibold text-veda-success">
                      {displayCompletionDate ? formatFriendlyDate(displayCompletionDate) : "—"}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Muhurta Time:</span>
                  <span className="font-semibold text-veda-text">
                    {configuration.bookingTime || "06:00 AM"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-veda-muted">
                  <span>Arrangement:</span>
                  <span className="font-semibold text-veda-text">
                    {ARRANGEMENT_MODE_LABELS[currentMode]?.badge || "Kashi Sanctum"}
                  </span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="mt-3 space-y-1.5 border-b border-[#F1E4CC] pb-3 text-[14px]">
                <div className="flex items-center justify-between text-[#685C4F]">
                  <span>Dakshina:</span>
                  <span className="font-medium text-[#2B241D]">
                    {priceError
                      ? "Price will be confirmed shortly"
                      : `₹${Number(finalAmount).toLocaleString("en-IN")}`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#685C4F]">
                  <span>Officiating Scholars:</span>
                  <span className="text-[#2E7D32] font-medium">Included</span>
                </div>
                <div className="flex items-center justify-between text-[#685C4F]">
                  <span>Granth Pothi &amp; Samagri:</span>
                  <span className="text-[#2E7D32] font-medium">Included</span>
                </div>
              </div>

              {/* Total */}
              <div className="mt-3 flex items-baseline justify-between">
                <div>
                  <span className="block text-[12px] uppercase tracking-wider font-semibold text-[#685C4F]">
                    Total
                  </span>
                  <span className="text-[12px] text-[#685C4F]">All inclusions covered</span>
                </div>
                <div className="text-right">
                  <span className="font-sans text-[22px] font-bold text-[#B45309]">
                    {isCalculatingPrice ? (
                      <RefreshCw size={18} className="inline animate-spin text-[#FCA312]" />
                    ) : priceError ? (
                      <span className="text-[14px] font-medium text-[#685C4F]">
                        Price will be confirmed shortly
                      </span>
                    ) : (
                      <CountUp value={finalAmount} prefix="₹" duration={0.3} />
                    )}
                  </span>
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
                    I confirm that the Yajman names, Gotra, and Sankalp intentions provided are accurate for scriptural recitation.
                  </span>
                </label>
              </div>

              {/* Confirm & Book Button */}
              <button
                type="button"
                disabled={!isTermsAccepted || isSubmitting || isOpeningPayment || isCalculatingPrice}
                onClick={initiateBookingAndPayment}
                className="mt-4 w-full rounded-xl bg-veda-primary py-3 text-center text-[13.5px] font-bold text-veda-text shadow-md hover:bg-veda-primary-hover active:scale-[0.99] transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                {isSubmitting || isOpeningPayment ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>Proceeding to Payment...</span>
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
          MOBILE STICKY BOTTOM DRAWER (Slides up on first scroll)
      ========================================================================== */}
      <AnimatePresence>
        {hasScrolled && (
          <motion.div
            initial={shouldReduce ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={shouldReduce ? undefined : { y: "100%" }}
            transition={{ duration: shouldReduce ? 0 : 0.28, ease: PATH_EASE }}
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-veda-border bg-veda-surface/95 backdrop-blur-md px-4 py-3 shadow-lg"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="block text-[12px] uppercase tracking-wider font-semibold text-[#685C4F]">
                  Total
                </span>
                <span className="font-sans text-[18px] font-bold text-[#B45309]">
                  {priceError ? (
                    "Price will be confirmed shortly"
                  ) : (
                    <CountUp value={finalAmount} prefix="₹" duration={0.3} />
                  )}
                </span>
              </div>
              <button
                type="button"
                disabled={!isTermsAccepted || isSubmitting || isOpeningPayment || isCalculatingPrice}
                onClick={initiateBookingAndPayment}
                className="flex-1 max-w-[240px] rounded-xl bg-veda-primary py-2.5 text-center text-[12.5px] font-bold text-veda-text shadow-md hover:bg-veda-primary-hover transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                {isSubmitting || isOpeningPayment ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <Lock size={13} />
                )}
                <span>Book Recitation</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageFade>
  );
};

export default PathSinglePageBooking;

