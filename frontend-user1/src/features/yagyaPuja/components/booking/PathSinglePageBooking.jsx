import { useState, useMemo, useEffect, useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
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
  BookOpen,
  X,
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
    title: "Kashi Shrines & Ghats (Varanasi)",
    desc: "Recited in Varanasi at temple sanctums and Ganga ghats by trained Vedic scholars.",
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
    title: "Single Session",
    desc: "Continuous recitation completed in one uninterrupted session.",
    badge: "Single Day",
  },
  same_day: {
    title: "Same-Day Extended",
    desc: "Extended morning and evening sessions performed within the same day.",
    badge: "Single Day",
  },
  multi_day: {
    title: "Multi-Day Anushthan",
    desc: "Structured across consecutive days with systematic daily chapter recitations.",
    badge: "Multi-Day",
  },
  custom_request: {
    title: "Custom Schedule",
    desc: "Tailored recitation timeline evaluated according to birth chart or Muhurta.",
    badge: "Customized",
  },
};

// TODO: Client verification needed for Muhurta time labels (06:00 AM is not Brahma Muhurta)
const TIME_PRESETS = [
  { label: "06:00 AM", desc: "06:00 AM — Early Morning" },
  { label: "08:30 AM", desc: "08:30 AM — Morning Session" },
  { label: "11:00 AM", desc: "11:00 AM — Midday Session" },
  { label: "05:30 PM", desc: "05:30 PM — Evening Session" },
  { label: "07:30 PM", desc: "07:30 PM — Dusk Completion" },
];

const INTENTION_SUGGESTIONS = [
  { value: "Health & Longevity (आयुष्य व आरोग्य)", en: "Health & Longevity", hi: "आयुष्य व आरोग्य" },
  { value: "Pitru & Graha Shanti (पितृ व ग्रह शांति)", en: "Pitru & Graha Shanti", hi: "पितृ व ग्रह शांति" },
  { value: "Family Peace (पारिवारिक शांति)", en: "Family Peace", hi: "पारिवारिक शांति" },
  { value: "Spiritual Wisdom (आध्यात्मिक ज्ञान)", en: "Spiritual Wisdom", hi: "आध्यात्मिक ज्ञान" },
  { value: "Success & Obstacles (कार्य सिद्धि)", en: "Success & Obstacles", hi: "कार्य सिद्धि" },
  { value: "General Wellbeing (सर्व कल्याण)", en: "General Wellbeing", hi: "सर्व कल्याण" },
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
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const shouldReduce = useReducedMotion();
  const [hasScrolled, setHasScrolled] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const termsCheckboxRef = useRef(null);
  const [termsError, setTermsError] = useState("");
  const formatInitializedRef = useRef(false);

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
    validateAllSteps,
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
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);

  useEffect(() => {
    document.title = service?.name
      ? `Book ${service.name} · Veda Structure`
      : "Book Path · Veda Structure";
  }, [service?.name]);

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
    return [`About ${service?.estimatedRecitationHours || 3} hours`];
  }, [service]);

  const activeDuration = useMemo(() => {
    const idx = availableFormats.indexOf(activeFormat);
    if (idx >= 0 && availableDurations[idx]) {
      return availableDurations[idx];
    }
    const current = configuration.duration || configuration.durationSelected;
    if (current && availableDurations.includes(current)) {
      return current;
    }
    return availableDurations[0] || `About ${service?.estimatedRecitationHours || 3} hours`;
  }, [activeFormat, availableFormats, configuration.duration, configuration.durationSelected, availableDurations, service?.estimatedRecitationHours]);

  // Preselect format from URL ?format=<id> or router state on initial load
  useEffect(() => {
    if (formatInitializedRef.current || !service?.slug) return;
    const requestedFormat =
      searchParams.get("format") || location.state?.selectedFormat;
    if (requestedFormat && availableFormats.includes(requestedFormat)) {
      formatInitializedRef.current = true;
      const idx = availableFormats.indexOf(requestedFormat);
      const isSingle =
        requestedFormat === "single_session" || requestedFormat === "same_day";
      const minD = Number(service?.minimumDays) || 1;
      const maxD = isSingle ? 1 : Math.max(minD, Number(service?.maximumDays) || 9);
      const recD = isSingle
        ? 1
        : Math.min(Math.max(minD, Number(service?.recommendedDays) || minD), maxD);
      const matchedDur = availableDurations[idx] || availableDurations[0];
      updateConfiguration({
        format: requestedFormat,
        selectedFormat: requestedFormat,
        duration: matchedDur,
        durationSelected: matchedDur,
        days: recD,
        durationDays: recD,
        completionDate: calculateCompletionDate(configuration.bookingDate, recD),
      });
    } else {
      formatInitializedRef.current = true;
    }
  }, [
    service?.slug,
    service?.minimumDays,
    service?.maximumDays,
    service?.recommendedDays,
    searchParams,
    location.state?.selectedFormat,
    availableFormats,
    availableDurations,
    configuration.bookingDate,
    updateConfiguration,
  ]);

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
    const idx = availableFormats.indexOf(fmt);
    const isSingle = fmt === "single_session" || fmt === "same_day";
    const newDays = isSingle ? 1 : recDays;
    const newCompletion = calculateCompletionDate(configuration.bookingDate, newDays);
    const matchedDuration =
      (idx >= 0 && availableDurations[idx]) || availableDurations[0] || activeDuration;

    updateConfiguration({
      format: fmt,
      selectedFormat: fmt,
      duration: matchedDuration,
      durationSelected: matchedDuration,
      days: newDays,
      durationDays: newDays,
      completionDate: newCompletion,
    });
  };

  const handleConfirmSubmit = () => {
    const validation = validateAllSteps ? validateAllSteps() : { isValid: true };
    if (!isTermsAccepted) {
      setTermsError("Please confirm that the details provided are accurate.");
      if (validation.isValid && termsCheckboxRef.current) {
        termsCheckboxRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        termsCheckboxRef.current.focus({ preventScroll: true });
      }
      return;
    }
    setTermsError("");
    if (!validation.isValid) {
      return;
    }
    initiateBookingAndPayment();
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
    <PageFade className="veda-path-scope min-h-screen bg-[#FFF8EB] text-[#2B241D] pb-20 lg:pb-10">
      {/* =========================================================================
          TOP BREADCRUMB & HEADER BAR
      ========================================================================== */}
      <header className="border-b border-veda-border bg-veda-surface/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to={service?.slug ? `/yagya-puja/path/${service.slug}` : "/yagya-puja/path"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-muted hover:bg-veda-surface hover:text-veda-text transition focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              title="Return to Service Details"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#B45309]">
                Scripture Path Booking
              </p>
              <h1 className="font-serif text-[26px] lg:text-[32px] font-semibold text-[#2B241D] leading-tight">
                {service?.name || "Scripture Path"}
              </h1>
            </div>
          </div>

          {/* Quick Price Pill */}
          <div className="hidden sm:flex items-center gap-3 border-l border-[#EAD8B8] pl-4">
            <div className="text-right">
              <span className="block text-[13px] uppercase tracking-wider font-semibold text-[#685C4F]">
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
      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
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
              <div className="rounded-xl border border-veda-error/30 bg-veda-error/5 p-3.5 text-[14px] text-veda-error flex items-start gap-2.5">
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-veda-error" />
                <div>
                  <p className="font-semibold">Unable to Process Reservation</p>
                  <p className="mt-0.5 text-veda-error">{submissionError || paymentError}</p>
                </div>
              </div>
            )}

            {/* SECTION 1: FORMAT & DATE */}
            <Reveal immediate>
            <section
              data-error-field="format"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[13px] font-bold text-veda-warning">
                    1
                  </span>
                  <h2 className="font-sans text-[18px] font-semibold text-veda-text">
                    Format &amp; Date
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[13px] font-medium text-veda-muted">
                  {availableFormats.length} Formats
                </span>
              </div>

              {/* Selectable Format Cards (matching Detail page design) */}
              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span className="text-[14px] font-semibold text-[#2B241D]">
                    Choose Recitation Format
                  </span>
                  {availableFormats.length > 1 && (
                    <span className="text-[13px] text-[#685C4F]">
                      Same Dakshina for both formats
                    </span>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {availableFormats.map((fmt, idx) => {
                    const isSelected = activeFormat === fmt;
                    const fmtInfo = FORMAT_LABELS[fmt] || {};
                    const fmtDuration =
                      availableDurations[idx] ||
                      `About ${service?.estimatedRecitationHours || 3} hours`;
                    const fmtPrice = Number(
                      service?.startingPrice || finalAmount || 0
                    );
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => handleFormatChange(fmt)}
                        className={`flex flex-col justify-between rounded-xl border p-4 text-left transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA312] ${
                          isSelected
                            ? "border-[#FCA312] bg-[#FFF8EB] shadow-sm ring-1 ring-[#FCA312]"
                            : "border-[#F1E4CC] bg-white hover:border-[#FCA312]/70"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-semibold uppercase tracking-wider text-[#B45309]">
                              Format {idx + 1}
                            </span>
                            {isSelected && (
                              <CheckCircle2 size={18} className="text-[#B45309] shrink-0" />
                            )}
                          </div>
                          <h3 className="mt-1 font-sans text-[16px] font-semibold text-[#2B241D]">
                            {fmtInfo.title || fmt.replace(/_/g, " ")}
                          </h3>
                        </div>

                        <div className="mt-3 space-y-1.5 border-t border-[#F1E4CC] pt-2.5 text-[13px] text-[#685C4F]">
                          <div className="flex items-center justify-between gap-2">
                            <span>Duration:</span>
                            <span className="font-semibold text-[#2B241D] text-right">
                              {fmtDuration}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span>Scholars:</span>
                            <span className="font-semibold text-[#2B241D]">
                              {activePandits} Vedic scholars
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span>Dakshina:</span>
                            <span className="font-semibold text-[#B45309]">
                              ₹{fmtPrice.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scripture Specific Meta Badge */}
              {(service?.chapterStructure || service?.estimatedRecitationHours || service?.scripture) && (
                <div className="mt-4 rounded-lg border border-veda-border bg-veda-surface-tint/70 p-3 text-[13px] text-veda-muted flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  {service?.scripture && (
                    <span className="flex items-center gap-1.5 text-veda-text font-medium">
                      <BookOpen size={14} className="text-veda-warning shrink-0" />
                      Scripture: {service.scripture}
                    </span>
                  )}
                  {service?.chapterStructure && (
                    <span>• Chapters: {service.chapterStructure}</span>
                  )}
                  {service?.estimatedRecitationHours && (
                    <span>• About {service.estimatedRecitationHours} hours</span>
                  )}
                </div>
              )}

              {/* Anushthan Days (when multi-day), Commencement Date & Muhurta Time */}
              <div className="mt-4 rounded-xl border border-[#F1E4CC] bg-[#FFF8EB]/60 p-3.5 space-y-3">
                {!isSingleSession && !(minDays === 1 && maxDays === 1) && (
                  <div>
                    <label className="block text-[14px] font-semibold text-[#2B241D] mb-1">
                      Anushthan Days
                    </label>
                    <select
                      value={activeDays}
                      onChange={(e) => handleDaysChange(e.target.value)}
                      className="w-full sm:w-64 rounded-lg border border-[#EAD8B8] bg-white px-3 py-2 text-[16px] font-medium text-[#2B241D] focus:border-[#FCA312] focus:outline-none"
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
                      <p className="mt-1 text-[13px] text-[#DC2626]">{errors.days}</p>
                    )}
                  </div>
                )}

                {/* Commencement Date & Muhurta Time */}
                <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${!isSingleSession && !(minDays === 1 && maxDays === 1) ? "pt-2 border-t border-veda-border" : ""}`}>
                  <div>
                    <label htmlFor="path-booking-date" className="block text-[14px] font-semibold text-veda-text mb-1">
                      Commencement Date <span className="text-veda-error">*</span>
                    </label>
                    <input
                      id="path-booking-date"
                      data-error-field="bookingDate"
                      type="date"
                      min={todayStr}
                      value={configuration.bookingDate || ""}
                      onChange={handleDateChange}
                      className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                    />
                    {errors.bookingDate && (
                      <motion.p
                        initial={shouldReduce ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: shouldReduce ? 0 : 0.2, ease: PATH_EASE }}
                        className="mt-1 text-[13px] text-veda-error"
                      >
                        {errors.bookingDate}
                      </motion.p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="path-booking-time" className="block text-[14px] font-semibold text-veda-text mb-1">
                      Daily Recitation Muhurta <span className="text-veda-error">*</span>
                    </label>
                    <select
                      id="path-booking-time"
                      data-error-field="bookingTime"
                      value={configuration.bookingTime || ""}
                      onChange={(e) => handleTimePresetChange(e.target.value)}
                      className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                    >
                      <option value="">Select Muhurta time</option>
                      {TIME_PRESETS.map((t) => (
                        <option key={t.label} value={t.label}>
                          {t.desc}
                        </option>
                      ))}
                    </select>
                    {errors.bookingTime && (
                      <p className="mt-1 text-[13px] text-veda-error">{errors.bookingTime}</p>
                    )}
                  </div>
                </div>

                {/* Live Completion Date Projection Banner */}
                {configuration.bookingDate && (
                  <div className="flex items-center gap-2 rounded-lg bg-veda-success/10 border border-veda-success/25 px-3 py-2 text-[13px] text-veda-success">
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

            {/* SECTION 2: LOCATION */}
            <Reveal>
            <section
              data-error-field="arrangementMode"
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[13px] font-bold text-veda-warning">
                    2
                  </span>
                  <h2 className="font-sans text-[18px] font-semibold text-veda-text">
                    Location
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[13px] font-medium text-veda-muted">
                  Participation Mode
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
                <p className="mt-1.5 text-[13px] text-veda-error">{errors.arrangementMode}</p>
              )}

              {/* Conditional Physical Venue Form */}
              {requiresPhysicalAddress ? (
                <div className="mt-4 rounded-xl border border-veda-border bg-veda-surface-tint/60 p-3.5 space-y-3">
                  <p className="text-[14px] font-semibold text-veda-text">
                    Please provide the address for Purohit team arrival:
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <input
                        data-error-field="address"
                        type="text"
                        placeholder="Street Address / House No. / Landmark"
                        value={locationDetails.address || ""}
                        onChange={(e) => updateLocationDetails({ address: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                      />
                      {errors.address && (
                        <p className="mt-0.5 text-[13px] text-veda-error">{errors.address}</p>
                      )}
                    </div>
                    <div>
                      <input
                        data-error-field="city"
                        type="text"
                        placeholder="City"
                        value={locationDetails.city || ""}
                        onChange={(e) => updateLocationDetails({ city: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                      />
                      {errors.city && (
                        <p className="mt-0.5 text-[13px] text-veda-error">{errors.city}</p>
                      )}
                    </div>
                    <div>
                      <input
                        data-error-field="state"
                        type="text"
                        placeholder="State"
                        value={locationDetails.state || ""}
                        onChange={(e) => updateLocationDetails({ state: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                      />
                      {errors.state && (
                        <p className="mt-0.5 text-[13px] text-veda-error">{errors.state}</p>
                      )}
                    </div>
                    <div>
                      <input
                        data-error-field="pincode"
                        type="text"
                        maxLength={6}
                        placeholder="Pincode (6 digits)"
                        value={locationDetails.pincode || ""}
                        onChange={(e) => updateLocationDetails({ pincode: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                      />
                      {errors.pincode && (
                        <p className="mt-0.5 text-[13px] text-veda-error">{errors.pincode}</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-lg border border-veda-border bg-veda-surface-tint/60 p-3 text-[13px] text-veda-muted flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-veda-success shrink-0" />
                  <span>
                    No physical venue setup is required from you. Your Sankalpa is consecrated in Kashi.
                  </span>
                </div>
              )}
            </section>
            </Reveal>

            {/* SECTION 3: YOUR DETAILS */}
            <Reveal>
            <section
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[13px] font-bold text-veda-warning">
                    3
                  </span>
                  <h2 className="font-sans text-[18px] font-semibold text-veda-text">
                    Your Details
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[13px] font-medium text-veda-muted">
                  Required for Sankalpa
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label htmlFor="path-yajman-name" className="text-[14px] font-semibold text-veda-text">
                      Yajman Full Name <span className="text-veda-error">*</span>
                    </label>
                    <div className="relative mt-1">
                      <User size={15} className="absolute left-3 top-3 text-veda-muted" />
                      <input
                        id="path-yajman-name"
                        data-error-field="name"
                        type="text"
                        placeholder="e.g. Suresh Varma"
                        value={yajmanDetails.name || ""}
                        onChange={(e) => updateYajmanDetails({ name: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-9 pr-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1 text-[13px] text-veda-error">{errors.name}</p>
                    )}
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label htmlFor="path-yajman-mobile" className="text-[14px] font-semibold text-veda-text">
                      Mobile Number <span className="text-veda-error">*</span>
                    </label>
                    <div className="relative mt-1">
                      <Phone size={15} className="absolute left-3 top-3 text-veda-muted" />
                      <input
                        id="path-yajman-mobile"
                        data-error-field="mobile"
                        type="tel"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        value={yajmanDetails.mobile || ""}
                        onChange={(e) => updateYajmanDetails({ mobile: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-9 pr-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                      />
                    </div>
                    {errors.mobile && (
                      <p className="mt-1 text-[13px] text-veda-error">{errors.mobile}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Email Address */}
                  <div>
                    <label htmlFor="path-yajman-email" className="text-[14px] font-semibold text-veda-text">
                      Email Address (Optional)
                    </label>
                    <div className="relative mt-1">
                      <Mail size={15} className="absolute left-3 top-3 text-veda-muted" />
                      <input
                        id="path-yajman-email"
                        data-error-field="email"
                        type="email"
                        placeholder="For booking updates"
                        value={yajmanDetails.email || ""}
                        onChange={(e) => updateYajmanDetails({ email: e.target.value })}
                        className="w-full rounded-lg border border-veda-border bg-veda-surface pl-9 pr-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-[13px] text-veda-error">{errors.email}</p>
                    )}
                  </div>

                  {/* Gender */}
                  <div>
                    <label htmlFor="path-yajman-gender" className="text-[14px] font-semibold text-veda-text">
                      Gender
                    </label>
                    <select
                      id="path-yajman-gender"
                      value={yajmanDetails.gender || ""}
                      onChange={(e) => updateYajmanDetails({ gender: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-3 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                    >
                      <option value="">Select</option>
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
                    className="flex w-full items-center justify-between py-1.5 text-left text-[14px] font-semibold text-veda-warning hover:text-veda-primary-hover transition cursor-pointer"
                  >
                    <span>+ Add Gotra, Nakshatra &amp; Birth Details (Recommended)</span>
                    {isAstrologyOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {isAstrologyOpen && (
                    <div className="mt-3 rounded-lg border border-veda-border bg-veda-surface-tint/60 p-3.5 space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {/* Gotra */}
                        <div>
                          <div className="flex items-center justify-between">
                            <label className="text-[14px] font-medium text-veda-muted">Gotra</label>
                            <label className="flex items-center gap-1.5 text-[13px] text-veda-muted cursor-pointer">
                              <input
                                type="checkbox"
                                checked={yajmanDetails.gotra === "Unknown"}
                                onChange={(e) => handleUnknownGotraToggle(e.target.checked)}
                                className="h-3.5 w-3.5 rounded accent-[var(--veda-primary)] focus:ring-veda-focus"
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
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus disabled:bg-veda-surface-tint/60 disabled:text-veda-muted transition"
                          />
                        </div>

                        {/* Rashi */}
                        <div>
                          <label className="text-[14px] font-medium text-veda-muted">Moon Sign (Rashi)</label>
                          <select
                            value={yajmanDetails.rashi || ""}
                            onChange={(e) => updateYajmanDetails({ rashi: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                          >
                            <option value="">Select Rashi</option>
                            {VEDIC_RASHIS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Nakshatra */}
                        <div>
                          <label className="text-[14px] font-medium text-veda-muted">Birth Star (Nakshatra)</label>
                          <select
                            value={yajmanDetails.nakshatra || ""}
                            onChange={(e) => updateYajmanDetails({ nakshatra: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                          >
                            <option value="">Select Nakshatra</option>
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
                          <label className="text-[14px] font-medium text-veda-muted">Date of Birth</label>
                          <input
                            type="date"
                            value={yajmanDetails.dob || ""}
                            onChange={(e) => updateYajmanDetails({ dob: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                          />
                        </div>
                        <div>
                          <label className="text-[14px] font-medium text-veda-muted">Time of Birth</label>
                          <input
                            type="time"
                            value={yajmanDetails.timeOfBirth || ""}
                            onChange={(e) => updateYajmanDetails({ timeOfBirth: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                          />
                        </div>
                        <div>
                          <label className="text-[14px] font-medium text-veda-muted">Place of Birth</label>
                          <input
                            type="text"
                            placeholder="City / State"
                            value={yajmanDetails.placeOfBirth || ""}
                            onChange={(e) => updateYajmanDetails({ placeOfBirth: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
            </Reveal>

            {/* SECTION 4: SANKALP */}
            <Reveal>
            <section
              className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[13px] font-bold text-veda-warning">
                    4
                  </span>
                  <h2 className="font-sans text-[18px] font-semibold text-veda-text">
                    Sankalp
                  </h2>
                </div>
                <span className="rounded-full bg-veda-surface-tint border border-veda-border px-2.5 py-0.5 text-[13px] font-medium text-veda-muted">
                  Recited with Granth
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {/* Intention suggestions */}
                <div>
                  <label className="text-[14px] font-semibold text-veda-text">
                    Select Prayer Intention <span className="text-veda-error">*</span>
                  </label>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {INTENTION_SUGGESTIONS.map((sug, idx) => {
                      const isSelected = sankalpDetails.mainIntention === sug.value;
                      return (
                        <button
                          key={sug.value}
                          type="button"
                          data-error-field={idx === 0 ? "mainIntention" : undefined}
                          onClick={() => updateSankalpDetails({ mainIntention: sug.value, purpose: sug.value })}
                          className={`rounded-xl px-3 py-2 text-left transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus ${
                            isSelected
                              ? "bg-veda-primary text-veda-text font-semibold shadow-2xs"
                              : "bg-veda-surface-tint border border-veda-border text-veda-text hover:border-veda-primary/60"
                          }`}
                        >
                          <span className="block text-[13px] font-semibold leading-snug">
                            {sug.en}
                          </span>
                          <span className="block text-[13px] text-veda-muted leading-snug">
                            {sug.hi}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.mainIntention && (
                    <p className="mt-1.5 text-[13px] text-veda-error">{errors.mainIntention}</p>
                  )}
                </div>

                {/* Specific prayer intention */}
                <div>
                  <label htmlFor="path-specific-sankalp" className="text-[14px] font-semibold text-veda-text">
                    Specific Prayer / Personal Sankalp (Optional)
                  </label>
                  <textarea
                    id="path-specific-sankalp"
                    rows={2}
                    placeholder="Provide specific family intentions, health blessings, or ancestral prayer details to be named during the Path."
                    value={sankalpDetails.specificSankalp || ""}
                    onChange={(e) => updateSankalpDetails({ specificSankalp: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface p-2.5 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                  />
                </div>

                {/* Special Instructions Collapsible */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setIsSpecialInstructionsOpen(!isSpecialInstructionsOpen)}
                    className="flex w-full items-center justify-between py-1 text-left text-[14px] font-semibold text-veda-warning hover:text-veda-primary-hover transition cursor-pointer"
                  >
                    <span>+ Add Special Chapter Focus or Pandit Notes (Optional)</span>
                    {isSpecialInstructionsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {isSpecialInstructionsOpen && (
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div>
                        <label className="text-[14px] font-medium text-veda-muted">
                          Specific Adhyaya / Chapter Focus
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Focus on Chapter 11"
                          value={sankalpDetails.specialRequest || ""}
                          onChange={(e) => updateSankalpDetails({ specialRequest: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                        />
                      </div>
                      <div>
                        <label className="text-[14px] font-medium text-veda-muted">
                          Coordination Note
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Notify before final Aarti"
                          value={sankalpDetails.specialInstructions || ""}
                          onChange={(e) =>
                            updateSankalpDetails({ specialInstructions: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
            </Reveal>

            {/* SECTION 5: FAMILY MEMBERS (OPTIONAL) */}
            <Reveal>
            <section className="rounded-xl border border-veda-border bg-veda-surface p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-veda-surface-tint border border-veda-border text-[13px] font-bold text-veda-warning">
                    5
                  </span>
                  <h2 className="font-sans text-[18px] font-semibold text-veda-text">
                    Family Members (optional)
                  </h2>
                </div>
              </div>

              <div className="mt-3.5 space-y-3">
                {/* Member List */}
                {familyMembers && familyMembers.length > 0 ? (
                  <div className="space-y-2">
                    {familyMembers.map((member, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg border border-veda-border bg-veda-surface-tint/60 p-2.5 text-[14px]"
                      >
                        <div>
                          <span className="font-semibold text-veda-text">{member.name}</span>
                          <span className="ml-2 text-[13px] text-veda-muted">
                            ({member.relation || "Family"} • {member.gender || "Member"})
                          </span>
                          {member.gotra && (
                            <span className="ml-2 text-[13px] text-veda-warning">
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
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFamilyMember(idx)}
                            className="text-veda-muted hover:text-veda-error transition p-1 cursor-pointer"
                            title="Remove member"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[14px] text-veda-muted">
                    Include family members in the daily Path Sankalp (optional).
                  </p>
                )}

                {/* Add / Edit Member Drawer */}
                {editingMemberIdx !== null ? (
                  <div className="rounded-lg border border-veda-border bg-veda-surface-tint/80 p-3 space-y-2.5">
                    <p className="text-[14px] font-semibold text-veda-text">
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
                          className={`w-full rounded-lg border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:outline-none focus:ring-1 transition ${
                            memberFormError
                              ? "border-veda-error focus:border-veda-error focus:ring-veda-error"
                              : "border-veda-border focus:border-veda-focus focus:ring-veda-focus"
                          }`}
                        />
                        {memberFormError && (
                          <p className="mt-1 text-[13px] text-veda-error">{memberFormError}</p>
                        )}
                      </div>
                      <div>
                        <select
                          value={memberFormData.relation}
                          onChange={(e) =>
                            setMemberFormData((p) => ({ ...p, relation: e.target.value }))
                          }
                          className="w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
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
                          className="w-full rounded-lg border border-veda-border bg-veda-surface px-2.5 py-2 text-[16px] text-veda-text focus:border-veda-focus focus:outline-none focus:ring-1 focus:ring-veda-focus transition"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCancelMemberForm}
                        className="rounded-lg border border-veda-border bg-veda-surface px-3 py-1.5 text-[13px] font-medium text-veda-muted hover:bg-veda-surface-tint transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveMember}
                        className="rounded-lg bg-veda-primary px-3.5 py-1.5 text-[13px] font-bold text-veda-text shadow-2xs hover:bg-veda-primary-hover transition cursor-pointer"
                      >
                        {editingMemberIdx === "new" ? "Save Member" : "Update Member"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenAddMember}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-veda-border bg-veda-surface-tint px-3 py-2 text-[13px] font-semibold text-veda-warning hover:border-veda-primary hover:bg-veda-surface transition cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>+ Add Family Member</span>
                  </button>
                )}
              </div>
            </section>
            </Reveal>
          </div>

          {/* =========================================================================
              RIGHT COLUMN: STICKY DESKTOP ORDER SUMMARY (30-35% width)
          ========================================================================== */}
          <div className="lg:col-span-4 lg:sticky lg:top-[154px] space-y-4 self-start">
            <div className="rounded-xl border border-veda-border bg-veda-surface p-3.5 shadow-xs max-h-[calc(100vh-170px)] overflow-y-auto">
              {/* Compact Service Thumbnail & Title */}
              <div className="flex items-center gap-3 pb-2.5 border-b border-veda-border">
                <img
                  src={primaryImg}
                  alt={service?.imageAlt || service?.name || "Path Recitation"}
                  className="h-11 w-11 shrink-0 rounded-lg border border-[#F1E4CC] bg-[#FFF8EB] object-cover"
                />
                <div className="min-w-0">
                  <p className="font-sans text-[15px] font-semibold leading-tight text-[#2B241D] line-clamp-2">
                    {service?.name || "Vedic Path"}
                  </p>
                  <p className="mt-0.5 text-[13px] text-[#685C4F]">
                    {FORMAT_LABELS[activeFormat]?.title || "Recitation"}
                  </p>
                </div>
              </div>

              {/* Ceremony Details Breakdown */}
              <div className="mt-2.5 space-y-1 border-b border-veda-border pb-2 text-[13px]">
                <div className="flex items-center justify-between gap-2 text-veda-muted">
                  <span>Format:</span>
                  <span className="font-semibold text-veda-text text-right">
                    {FORMAT_LABELS[activeFormat]?.title || activeFormat}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-veda-muted">
                  <span>Duration:</span>
                  <span className="font-semibold text-veda-text text-right">
                    {activeDuration} ({activeDays} Day{activeDays > 1 ? "s" : ""})
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-veda-muted">
                  <span>Scholars:</span>
                  <span className="font-semibold text-veda-text">
                    {activePandits} Vedic scholars
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-veda-muted">
                  <span>Commencement:</span>
                  <span className="font-semibold text-veda-text">
                    {configuration.bookingDate ? formatFriendlyDate(configuration.bookingDate) : "—"}
                  </span>
                </div>
                {!isSingleSession && (
                  <div className="flex items-center justify-between gap-2 text-veda-muted">
                    <span>Completion:</span>
                    <span className="font-semibold text-veda-success">
                      {displayCompletionDate ? formatFriendlyDate(displayCompletionDate) : "—"}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 text-veda-muted">
                  <span>Muhurta:</span>
                  <span className="font-semibold text-veda-text">
                    {configuration.bookingTime || "Not selected"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-veda-muted">
                  <span>Location:</span>
                  <span className="font-semibold text-veda-text">
                    {ARRANGEMENT_MODE_LABELS[currentMode]?.badge || "Kashi Sanctum"}
                  </span>
                </div>
              </div>

              {/* Included List */}
              <div className="mt-2 border-b border-[#F1E4CC] pb-2">
                <p className="text-[13px] font-semibold text-[#2B241D] mb-1">Included</p>
                <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[13px] text-[#685C4F]">
                  <li className="flex items-center gap-1.5">
                    <Check size={13} className="text-veda-success shrink-0" />
                    <span>Granth &amp; Asana</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check size={13} className="text-veda-success shrink-0" />
                    <span>Acharya Dakshina</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check size={13} className="text-veda-success shrink-0" />
                    <span>Aarti &amp; Sankalpa</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check size={13} className="text-veda-success shrink-0" />
                    <span>Prasad Dispatch</span>
                  </li>
                </ul>
              </div>

              {/* Total */}
              <div className="mt-2 flex items-baseline justify-between">
                <div>
                  <span className="block text-[13px] uppercase tracking-wider font-semibold text-[#685C4F]">
                    Total
                  </span>
                  <span className="text-[13px] text-[#685C4F]">All inclusions covered</span>
                </div>
                <div className="text-right">
                  <span className="font-sans text-[20px] font-bold text-[#B45309]">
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
              <div className="mt-2.5 pt-2 border-t border-veda-border">
                <label className="flex items-start gap-2 text-[13px] text-veda-muted cursor-pointer">
                  <input
                    ref={termsCheckboxRef}
                    type="checkbox"
                    checked={isTermsAccepted}
                    onChange={(e) => {
                      setIsTermsAccepted(e.target.checked);
                      if (e.target.checked && termsError) setTermsError("");
                    }}
                    className="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--veda-primary)] focus:ring-veda-focus"
                  />
                  <span>
                    I confirm that the Yajman names, Gotra, and Sankalp intentions provided are accurate.
                  </span>
                </label>
                {termsError && (
                  <p className="mt-1 text-[13px] text-veda-error">{termsError}</p>
                )}
              </div>

              {/* Confirm & Book Button */}
              <button
                type="button"
                disabled={isSubmitting || isOpeningPayment || isCalculatingPrice}
                onClick={handleConfirmSubmit}
                className="mt-2.5 w-full rounded-xl bg-veda-primary py-2.5 text-center text-[15px] font-bold text-veda-text shadow-md hover:bg-veda-primary-hover active:scale-[0.99] transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                {isSubmitting || isOpeningPayment ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>Proceeding to Payment...</span>
                  </>
                ) : (
                  <>
                    <Lock size={15} />
                    <span>Confirm &amp; Pay Dakshina</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* =========================================================================
          MOBILE STICKY BOTTOM BAR + SUMMARY SHEET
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
                <button
                  type="button"
                  onClick={() => setMobileSummaryOpen(true)}
                  className="flex items-center gap-1 text-[13px] font-semibold text-[#B45309] underline underline-offset-2 cursor-pointer"
                >
                  <span>View summary</span>
                  <ChevronUp size={14} />
                </button>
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
                disabled={isSubmitting || isOpeningPayment || isCalculatingPrice}
                onClick={handleConfirmSubmit}
                className="flex-1 max-w-[220px] rounded-xl bg-veda-primary py-2.5 text-center text-[14px] font-bold text-veda-text shadow-md hover:bg-veda-primary-hover transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                {isSubmitting || isOpeningPayment ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <Lock size={14} />
                )}
                <span>Confirm &amp; Pay</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Summary Bottom Sheet */}
      <AnimatePresence>
        {mobileSummaryOpen && (
          <div className="fixed inset-0 z-50 flex items-end bg-black/45 lg:hidden">
            <motion.div
              initial={shouldReduce ? false : { y: "100%" }}
              animate={{ y: 0 }}
              exit={shouldReduce ? undefined : { y: "100%" }}
              transition={{ duration: shouldReduce ? 0 : 0.25, ease: PATH_EASE }}
              className="w-full max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-veda-border bg-white p-5 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-veda-border pb-3">
                <h3 className="font-sans text-[18px] font-semibold text-[#2B241D]">
                  Booking Summary
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileSummaryOpen(false)}
                  aria-label="Close summary"
                  className="rounded-full p-1.5 text-[#685C4F] hover:bg-[#FFF8EB] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-3 pb-3 border-b border-veda-border">
                <img
                  src={primaryImg}
                  alt={service?.imageAlt || service?.name || "Path Recitation"}
                  className="h-12 w-12 shrink-0 rounded-lg border border-[#F1E4CC] object-cover"
                />
                <div className="min-w-0">
                  <p className="font-sans text-[16px] font-semibold text-[#2B241D]">
                    {service?.name || "Vedic Path"}
                  </p>
                  <p className="text-[13px] text-[#685C4F]">
                    {FORMAT_LABELS[activeFormat]?.title || activeFormat}
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2 border-b border-veda-border pb-3 text-[14px]">
                <div className="flex justify-between text-veda-muted">
                  <span>Format</span>
                  <span className="font-semibold text-veda-text">
                    {FORMAT_LABELS[activeFormat]?.title || activeFormat}
                  </span>
                </div>
                <div className="flex justify-between text-veda-muted">
                  <span>Duration</span>
                  <span className="font-semibold text-veda-text">
                    {activeDuration} ({activeDays} Day{activeDays > 1 ? "s" : ""})
                  </span>
                </div>
                <div className="flex justify-between text-veda-muted">
                  <span>Scholars</span>
                  <span className="font-semibold text-veda-text">
                    {activePandits} Vedic scholars
                  </span>
                </div>
                <div className="flex justify-between text-veda-muted">
                  <span>Commencement</span>
                  <span className="font-semibold text-veda-text">
                    {configuration.bookingDate ? formatFriendlyDate(configuration.bookingDate) : "—"}
                  </span>
                </div>
                <div className="flex justify-between text-veda-muted">
                  <span>Muhurta</span>
                  <span className="font-semibold text-veda-text">
                    {configuration.bookingTime || "Not selected"}
                  </span>
                </div>
                <div className="flex justify-between text-veda-muted">
                  <span>Location</span>
                  <span className="font-semibold text-veda-text">
                    {ARRANGEMENT_MODE_LABELS[currentMode]?.badge || "Kashi Sanctum"}
                  </span>
                </div>
              </div>

              <div className="mt-3 border-b border-[#F1E4CC] pb-3">
                <p className="text-[14px] font-semibold text-[#2B241D] mb-1.5">Included</p>
                <ul className="grid grid-cols-2 gap-1.5 text-[13px] text-[#685C4F]">
                  <li className="flex items-center gap-1.5">
                    <Check size={13} className="text-veda-success shrink-0" />
                    <span>Granth &amp; Asana</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check size={13} className="text-veda-success shrink-0" />
                    <span>Acharya Dakshina</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check size={13} className="text-veda-success shrink-0" />
                    <span>Aarti &amp; Sankalpa</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check size={13} className="text-veda-success shrink-0" />
                    <span>Prasad Dispatch</span>
                  </li>
                </ul>
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-[14px] font-semibold uppercase tracking-wider text-[#685C4F]">
                  Total
                </span>
                <span className="font-sans text-[22px] font-bold text-[#B45309]">
                  ₹{Number(finalAmount).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-veda-border">
                <label className="flex items-start gap-2 text-[13px] text-veda-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTermsAccepted}
                    onChange={(e) => {
                      setIsTermsAccepted(e.target.checked);
                      if (e.target.checked && termsError) setTermsError("");
                    }}
                    className="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--veda-primary)]"
                  />
                  <span>
                    I confirm that the Yajman names, Gotra, and Sankalp intentions provided are accurate.
                  </span>
                </label>
                {termsError && (
                  <p className="mt-1 text-[13px] text-veda-error">{termsError}</p>
                )}
              </div>

              <button
                type="button"
                disabled={isSubmitting || isOpeningPayment || isCalculatingPrice}
                onClick={() => {
                  setMobileSummaryOpen(false);
                  handleConfirmSubmit();
                }}
                className="mt-4 w-full rounded-xl bg-veda-primary py-3 text-center text-[15px] font-bold text-veda-text shadow-md hover:bg-veda-primary-hover transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                <Lock size={15} />
                <span>Confirm &amp; Pay Dakshina</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PageFade>
  );
};

export default PathSinglePageBooking;

