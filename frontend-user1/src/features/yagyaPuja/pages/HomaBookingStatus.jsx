import { useState, useEffect, useCallback } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Flame,
  ArrowRight,
  ShieldCheck,
  Copy,
  Check,
  Printer,
  Calendar,
  User,
  Users,
  MapPin,
  CreditCard,
  Home,
} from "lucide-react";
import ritualBookingService from "../../../services/ritualBookingService";
import homaCatalogueService from "../../../services/homaCatalogueService";

const RITUAL_STORAGE_KEY = "veda_active_ritual_booking";

/**
 * HomaBookingStatus Page
 * Route: /yagya-puja/homa/:slug/booking-status
 *
 * Handles:
 * 1. Cashfree return URL: ?order_id={order_id}
 * 2. Recovery from localStorage (veda_active_ritual_booking) or URL query params
 * 3. Server-side payment verification (authoritative)
 * 4. Display of 6 canonical states:
 *    - Loading
 *    - Payment Successful / Confirmed
 *    - Payment Pending
 *    - Payment Failed
 *    - Booking Not Found
 *    - Verification Error
 * 5. Retry / resume payment without creating duplicate bookings
 */
const HomaBookingStatus = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL parameters & recovery
  const orderId = searchParams.get("order_id") || searchParams.get("orderId");
  const queryRef =
    searchParams.get("bookingReference") ||
    searchParams.get("ref") ||
    searchParams.get("reference");
  const storedRef =
    typeof window !== "undefined" ? localStorage.getItem(RITUAL_STORAGE_KEY) : null;

  // Derive candidate booking reference
  const candidateRef = (() => {
    if (orderId && typeof orderId === "string") {
      return orderId.split("_")[0].trim().toUpperCase();
    }
    if (queryRef && typeof queryRef === "string") {
      return queryRef.split("_")[0].trim().toUpperCase();
    }
    if (storedRef && typeof storedRef === "string") {
      return storedRef.split("_")[0].trim().toUpperCase();
    }
    return null;
  })();

  // Page States: "LOADING" | "CONFIRMED" | "PENDING" | "FAILED" | "NOT_FOUND" | "ERROR"
  const [pageStatus, setPageStatus] = useState("LOADING");
  const [booking, setBooking] = useState(null);
  const [serviceDetails, setServiceDetails] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [copied, setCopied] = useState(false);

  // Format canonical arrangement mode
  const getArrangementLabel = (mode) => {
    switch (mode) {
      case "remote":
        return "Remote Sankalpa (Live Audio/Video Telecast)";
      case "kashi":
        return "Kashi Sacred Ghats & Consecrated Shrines (Varanasi)";
      case "customer_home":
        return "Devotee Residence / Private Premises";
      case "temple":
        return "Consecrated Mandir / Temple Sanctum";
      case "veda_structure":
        return "Veda Structure Ashram & Consecrated Centre";
      case "other":
        return "Other Sacred Designated Venue";
      default:
        return mode || "Vedic Fire Altar";
    }
  };

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return "Scheduled with Acharyas";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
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

  // Authoritative Verification & Status Retrieval
  const verifyAndFetchStatus = useCallback(async () => {
    if (!candidateRef || !candidateRef.startsWith("VEDA-")) {
      setPageStatus("NOT_FOUND");
      return;
    }

    setIsVerifying(true);
    setErrorMessage("");

    try {
      // 1. Fetch service details if slug is available
      if (slug) {
        try {
          const sRes = await homaCatalogueService.getHomaServiceBySlug(slug);
          if (sRes) {
            setServiceDetails(sRes);
          }
        } catch {
          // Non-critical, fallback to booking data
        }
      }

      // 2. Perform authoritative server verification
      let verifyRes = null;
      try {
        // Send orderId if present (supports retry orders with suffixes), else candidateRef
        verifyRes = await ritualBookingService.verifyPayment(orderId || candidateRef);
      } catch (vErr) {
        console.warn("Payment verify endpoint notice:", vErr?.response?.data || vErr.message);
      }

      // 3. Fetch authoritative booking status
      const statusRes = await ritualBookingService.getBookingStatus(candidateRef);

      if (!statusRes?.success || !statusRes?.data) {
        setPageStatus("NOT_FOUND");
        return;
      }

      const statusData = statusRes.data;

      // 4. Optionally fetch detailed ritual booking record for rich Homa metadata
      let fullDetail = null;
      try {
        const detailRes = await ritualBookingService.getRitualBooking(candidateRef);
        if (detailRes?.success && detailRes?.data) {
          fullDetail = detailRes.data;
        }
      } catch {
        // Non-blocking fallback
      }

      // Assemble unified authoritative booking state
      const unifiedBooking = {
        bookingReference: statusData.bookingReference || candidateRef,
        bookingStatus: statusData.bookingStatus,
        paymentStatus: statusData.paymentStatus,
        amount:
          statusData.amount != null
            ? statusData.amount
            : fullDetail?.pricing?.totalAmount != null
            ? fullDetail.pricing.totalAmount
            : 0,
        serviceType: statusData.serviceType || "HOMA",
        serviceSlug: statusData.serviceSlug || slug,
        serviceName:
          statusData.serviceName ||
          fullDetail?.service?.name ||
          serviceDetails?.name ||
          "Sacred Vedic Homa",
        bookingDate:
          statusData.bookingDate ||
          fullDetail?.configuration?.commencementDate ||
          fullDetail?.configuration?.date,
        bookingTime: statusData.bookingTime || fullDetail?.configuration?.timeSlot,
        customerName:
          statusData.customerName ||
          fullDetail?.yajman?.name ||
          "Devotee",
        phone: statusData.phone || fullDetail?.yajman?.mobile,
        email: statusData.email || fullDetail?.yajman?.email,
        transactionId: statusData.transactionId || verifyRes?.data?.transactionId,
        // Homa-specific parameters
        havanCount:
          fullDetail?.configuration?.havanCount ||
          fullDetail?.sankalp?.homaMetadata?.havanCount ||
          1,
        days:
          fullDetail?.configuration?.days ||
          fullDetail?.configuration?.durationDays ||
          fullDetail?.sankalp?.homaMetadata?.days ||
          1,
        durationDays:
          fullDetail?.configuration?.durationDays ||
          fullDetail?.configuration?.days ||
          1,
        panditCount:
          fullDetail?.configuration?.panditCount ||
          fullDetail?.sankalp?.homaMetadata?.panditCount ||
          1,
        dailyHours:
          fullDetail?.configuration?.dailyHours ||
          fullDetail?.sankalp?.homaMetadata?.dailyHours ||
          serviceDetails?.dailyHours ||
          "3 – 4 Hours Daily",
        havanCapacityPerPandit:
          fullDetail?.configuration?.havanCapacityPerPandit ||
          serviceDetails?.havanCapacityPerPandit ||
          "500 Ahutis per Pandit / Day",
        commencementDate:
          fullDetail?.configuration?.commencementDate ||
          statusData.bookingDate,
        completionDate:
          fullDetail?.configuration?.completionDate ||
          fullDetail?.sankalp?.homaMetadata?.completionDate,
        arrangementMode:
          fullDetail?.configuration?.arrangementMode ||
          "kashi",
      };

      setBooking(unifiedBooking);

      // 5. Determine Authoritative State
      const isConfirmed =
        (verifyRes?.success && verifyRes?.confirmed) ||
        (unifiedBooking.bookingStatus === "Confirmed" && unifiedBooking.paymentStatus === "Paid");

      if (isConfirmed) {
        // Payment Successful
        localStorage.removeItem(RITUAL_STORAGE_KEY);
        setPageStatus("CONFIRMED");
      } else if (
        unifiedBooking.bookingStatus === "Cancelled" ||
        unifiedBooking.paymentStatus === "Failed" ||
        verifyRes?.orderStatus === "TERMINATED" ||
        verifyRes?.orderStatus === "EXPIRED"
      ) {
        setPageStatus("FAILED");
      } else {
        // Payment Pending
        setPageStatus("PENDING");
      }
    } catch (err) {
      console.error("Homa status check error:", err);
      if (err.response?.status === 404) {
        setPageStatus("NOT_FOUND");
      } else {
        setPageStatus("ERROR");
        setErrorMessage(
          err.response?.data?.message ||
            "Unable to verify booking status with the payment server. Please try again."
        );
      }
    } finally {
      setIsVerifying(false);
    }
  }, [candidateRef, orderId, slug, serviceDetails]);

  useEffect(() => {
    let isCancelled = false;
    Promise.resolve().then(() => {
      if (!isCancelled) {
        verifyAndFetchStatus();
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [verifyAndFetchStatus]);

  // Handle Copy Reference
  const handleCopy = () => {
    if (!candidateRef) return;
    navigator.clipboard?.writeText(candidateRef).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  // Handle Print Receipt
  const handlePrint = () => {
    window.print();
  };

  // Handle Retry / Resume Payment
  // Preserves active booking reference in localStorage so RitualBookingWizard restores it
  // and reuses the existing booking reference without creating a duplicate.
  const handleRetryPayment = () => {
    if (candidateRef) {
      localStorage.setItem(RITUAL_STORAGE_KEY, candidateRef);
    }
    const targetSlug = slug || booking?.serviceSlug || "";
    navigate(`/yagya-puja/homa/${targetSlug}/book`);
  };

  // =========================================================================
  // STATE 1: LOADING
  // =========================================================================
  if (pageStatus === "LOADING" || (isVerifying && !booking)) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-veda-background px-4 py-16">
        <div className="w-full max-w-[500px] rounded-[24px] border border-veda-border bg-veda-surface p-8 text-center shadow-md">
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-veda-primary text-veda-text shadow-md">
            <RefreshCw size={36} className="animate-spin text-veda-text" />
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface-tint px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-veda-warning">
            <Sparkles size={12} className="text-veda-primary" />
            <span>AUTHORITATIVE VERIFICATION</span>
          </div>

          <h2 className="mt-3 font-serif text-[24px] font-bold text-veda-text">
            Verifying Sacred Homa Dakshina...
          </h2>

          <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
            Communicating with the payment gateway to retrieve authoritative confirmation for your Vedic Homa Anushthan.
          </p>

          <div className="mt-6 rounded-xl border border-veda-border bg-veda-surface-tint p-3 text-[12px] text-veda-muted">
            <span>Please do not close or refresh this page.</span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 2: BOOKING NOT FOUND
  // =========================================================================
  if (pageStatus === "NOT_FOUND") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-veda-background px-4 py-16">
        <div className="w-full max-w-[520px] rounded-[24px] border border-veda-border bg-veda-surface p-8 text-center shadow-md">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-veda-warning/10 text-veda-warning">
            <AlertCircle size={36} />
          </div>

          <h2 className="mt-4 font-serif text-[24px] font-bold text-veda-text">
            Ceremony Booking Not Found
          </h2>

          <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
            {candidateRef
              ? `No active Homa ceremony record could be located for reference ${candidateRef}.`
              : "No booking reference was provided in this session."}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/yagya-puja/homa"
              className="inline-flex items-center gap-2 rounded-full bg-veda-primary hover:bg-veda-primary-hover px-6 py-2.5 text-[13px] font-bold text-veda-text shadow-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <Flame size={15} />
              <span>Back to Homa Catalogue</span>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[13px] font-semibold text-veda-text hover:bg-veda-surface-tint transition"
            >
              <Home size={15} />
              <span>Return to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 3: VERIFICATION ERROR
  // =========================================================================
  if (pageStatus === "ERROR") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-veda-background px-4 py-16">
        <div className="w-full max-w-[520px] rounded-[24px] border border-veda-warning/35 bg-veda-surface p-8 text-center shadow-md">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-veda-warning/10 text-veda-warning">
            <AlertTriangle size={36} />
          </div>

          <h2 className="mt-4 font-serif text-[24px] font-bold text-veda-text">
            Payment Verification Notice
          </h2>

          <p className="mt-2 text-[14px] leading-relaxed text-veda-muted">
            {errorMessage || "We experienced a temporary delay communicating with the payment server."}
          </p>

          {candidateRef && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-veda-border bg-veda-surface-tint px-4 py-2 font-mono text-[13px] font-bold text-veda-warning">
              <span>Ref: {candidateRef}</span>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={verifyAndFetchStatus}
              disabled={isVerifying}
              className="inline-flex items-center gap-2 rounded-full bg-veda-primary hover:bg-veda-primary-hover px-6 py-2.5 text-[13px] font-bold text-veda-text shadow-md transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <RefreshCw size={15} className={isVerifying ? "animate-spin" : ""} />
              <span>Retry Verification</span>
            </button>

            <Link
              to="/yagya-puja/homa"
              className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[13px] font-semibold text-veda-text hover:bg-veda-surface-tint transition"
            >
              <Flame size={15} />
              <span>Back to Homa Catalogue</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 4: PAYMENT FAILED
  // =========================================================================
  if (pageStatus === "FAILED") {
    return (
      <div className="min-h-screen bg-veda-background pb-24 pt-6 sm:pb-32 sm:pt-10">
        <div className="mx-auto max-w-[760px] px-4 sm:px-6">
          <div className="overflow-hidden rounded-[26px] border-2 border-veda-error/35 bg-veda-surface shadow-lg">
            {/* Header Banner */}
            <div className="relative bg-gradient-to-b from-[#3a1d1d] to-[#241111] px-6 py-10 text-center text-white sm:px-10">
              <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-red-600 to-rose-500 text-white shadow-[0_8px_24px_rgba(225,29,72,0.4)] ring-4 ring-white/20">
                <AlertCircle size={44} className="stroke-[2.2]" />
              </div>

              <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-rose-400/40 bg-rose-500/20 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-rose-200">
                <span>PAYMENT NOT COMPLETED</span>
              </div>

              <h1 className="relative mt-3 font-serif text-[28px] font-bold text-white sm:text-[34px]">
                Payment Incomplete / Interrupted
              </h1>

              <p className="relative mx-auto mt-2 max-w-[500px] text-[14px] leading-relaxed text-rose-100/90">
                The transaction was cancelled, interrupted, or declined by the payment gateway. Your ceremonial reservation is preserved.
              </p>

              {/* Reference */}
              {candidateRef && (
                <div className="relative mt-6 inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-2.5 backdrop-blur-xs">
                  <span className="text-[12px] font-medium text-rose-200">
                    Booking Reference:
                  </span>
                  <span className="font-mono text-[15px] font-bold tracking-wider text-rose-100">
                    {candidateRef}
                  </span>
                </div>
              )}
            </div>

            {/* Details & Actions */}
            <div className="p-6 sm:p-10 space-y-6">
              <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-veda-border pb-3">
                  <span className="text-[12.5px] font-medium text-veda-muted">
                    Ceremony
                  </span>
                  <span className="font-serif text-[16px] font-bold text-veda-text">
                    {booking?.serviceName || "Sacred Vedic Homa"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-veda-border pb-3">
                  <span className="text-[12.5px] font-medium text-veda-muted">
                    Authoritative Dakshina
                  </span>
                  <span className="font-serif text-[20px] font-bold text-veda-warning">
                    ₹{Number(booking?.amount || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                <p className="text-[12.5px] text-veda-muted">
                  You can retry secure payment without re-entering your Gotra, Nakshatra, or Sankalp parameters. The same booking reference will be safely preserved.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRetryPayment}
                  className="inline-flex items-center gap-2 rounded-full bg-veda-primary hover:bg-veda-primary-hover px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-md transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <RefreshCw size={15} />
                  <span>Retry Secure Payment</span>
                </button>

                <Link
                  to="/yagya-puja/homa"
                  className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-6 py-3 text-[13px] font-semibold text-veda-text hover:bg-veda-surface-tint transition"
                >
                  <Flame size={15} />
                  <span>Back to Homa Catalogue</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 5: PAYMENT PENDING
  // =========================================================================
  if (pageStatus === "PENDING") {
    return (
      <div className="min-h-screen bg-veda-background pb-24 pt-6 sm:pb-32 sm:pt-10">
        <div className="mx-auto max-w-[760px] px-4 sm:px-6">
          <div className="overflow-hidden rounded-[26px] border-2 border-veda-warning/40 bg-veda-surface shadow-lg">
            {/* Header Banner */}
            <div className="relative bg-gradient-to-b from-[#2e2316] to-[#1c150c] px-6 py-10 text-center text-white sm:px-10">
              <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-veda-primary text-veda-text shadow-lg ring-4 ring-white/20">
                <Clock size={44} className="stroke-[2.2]" />
              </div>

              <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-veda-secondary/40 bg-veda-primary/20 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-veda-secondary">
                <span>PAYMENT PENDING CONFIRMATION</span>
              </div>

              <h1 className="relative mt-3 font-serif text-[28px] font-bold text-white sm:text-[34px]">
                Awaiting Payment Confirmation
              </h1>

              <p className="relative mx-auto mt-2 max-w-[520px] text-[14px] leading-relaxed text-[#E6DDD3]">
                Your Homa reservation is reserved. If you have already authorized payment via UPI or net banking, the gateway may take a moment to synchronize.
              </p>

              {/* Reference */}
              {candidateRef && (
                <div className="relative mt-6 inline-flex items-center gap-2 rounded-2xl border border-veda-secondary/30 bg-white/10 px-5 py-2.5 backdrop-blur-xs">
                  <span className="text-[12px] font-medium text-veda-secondary">
                    Booking Reference:
                  </span>
                  <span className="font-mono text-[15px] font-bold tracking-wider text-white">
                    {candidateRef}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="ml-1 rounded-md bg-white/15 px-2 py-0.5 text-[11px] text-white hover:bg-white/25 cursor-pointer"
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
            </div>

            {/* Details & Actions */}
            <div className="p-6 sm:p-10 space-y-6">
              <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-veda-border pb-3">
                  <span className="text-[12.5px] font-medium text-veda-muted">
                    Ceremony
                  </span>
                  <span className="font-serif text-[16px] font-bold text-veda-text">
                    {booking?.serviceName || "Sacred Vedic Homa"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-veda-border pb-3">
                  <span className="text-[12.5px] font-medium text-veda-muted">
                    Commencement Date
                  </span>
                  <span className="font-semibold text-veda-text">
                    {formatDate(booking?.commencementDate || booking?.bookingDate)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-veda-muted">
                    Authoritative Dakshina
                  </span>
                  <span className="font-serif text-[20px] font-bold text-veda-warning">
                    ₹{Number(booking?.amount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={verifyAndFetchStatus}
                  disabled={isVerifying}
                  className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-6 py-2.5 text-[13px] font-semibold text-veda-text shadow-2xs hover:bg-veda-surface-tint transition cursor-pointer"
                >
                  <RefreshCw size={15} className={isVerifying ? "animate-spin" : ""} />
                  <span>Refresh Status</span>
                </button>

                <button
                  type="button"
                  onClick={handleRetryPayment}
                  className="inline-flex items-center gap-2 rounded-full bg-veda-primary hover:bg-veda-primary-hover px-7 py-2.5 text-[13.5px] font-bold text-veda-text shadow-md transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <CreditCard size={15} />
                  <span>Complete / Retry Payment</span>
                </button>

                <Link
                  to="/yagya-puja/homa"
                  className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[13px] font-semibold text-veda-text hover:bg-veda-surface-tint transition"
                >
                  <Flame size={15} />
                  <span>Back to Homa Catalogue</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STATE 6: PAYMENT SUCCESSFUL / CONFIRMED
  // =========================================================================
  return (
    <div className="min-h-screen bg-veda-background pb-24 pt-6 sm:pb-32 sm:pt-10">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6">
        {/* Printable Card Container */}
        <div className="overflow-hidden rounded-[26px] border-2 border-veda-border bg-veda-surface shadow-lg">
          {/* Header Banner */}
          <div className="relative bg-gradient-to-b from-[#2b241d] to-[#1c1611] px-6 py-10 text-center text-white sm:px-10">
            {/* Auspicious background glow */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-veda-primary/20 via-transparent to-transparent pointer-events-none" />

            {/* Success Icon */}
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-veda-success text-white shadow-lg ring-4 ring-white/20">
              <CheckCircle2 size={44} className="stroke-[2.2]" />
            </div>

            <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-veda-secondary/40 bg-veda-primary/15 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-veda-secondary">
              <Sparkles size={12} className="text-veda-secondary" />
              <span>SACRED HOMA / HAVAN CEREMONY CONFIRMED</span>
            </div>

            <h1 className="relative mt-3 font-serif text-[30px] font-bold text-white sm:text-[38px]">
              Booking Confirmed
            </h1>

            <p className="relative mx-auto mt-2 max-w-[520px] text-[14px] leading-relaxed text-[#E6DDD3]">
              Your auspicious Sankalp and sacred Homa fire offering parameters have been sanctified in the Vedic registry. May divine grace and peace be bestowed upon your household.
            </p>

            {/* Reference Badge */}
            <div className="relative mt-6 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-veda-border/30 bg-white/10 px-5 py-2.5 backdrop-blur-xs">
              <span className="text-[12px] font-medium text-[#D8C7B5]">
                Booking Reference:
              </span>
              <span className="font-mono text-[15px] font-bold tracking-wider text-veda-secondary">
                {booking?.bookingReference || candidateRef}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                title="Copy Booking Reference"
                className="ml-1 inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/25 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check size={12} className="text-emerald-400" />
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
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-veda-border pb-6">
              <div>
                <span className="block text-[11.5px] font-semibold uppercase tracking-wider text-veda-muted">
                  Payment Status
                </span>
                <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-veda-success/25 bg-veda-success/10 px-3.5 py-1 text-[12.5px] font-bold text-veda-success">
                  <span className="h-2 w-2 rounded-full bg-veda-success animate-pulse" />
                  <span>{booking?.paymentStatus || "Paid"}</span>
                </div>
              </div>

              <div>
                <span className="block text-[11.5px] font-semibold uppercase tracking-wider text-veda-muted">
                  Booking Status
                </span>
                <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-veda-border bg-veda-surface-tint px-3.5 py-1 text-[12.5px] font-bold text-veda-warning">
                  <ShieldCheck size={14} className="text-veda-warning" />
                  <span>{booking?.bookingStatus || "Confirmed"}</span>
                </div>
              </div>

              <div>
                <span className="block text-[11.5px] font-semibold uppercase tracking-wider text-veda-muted">
                  Dakshina Confirmed
                </span>
                <span className="mt-1 block font-serif text-[22px] font-bold text-veda-warning">
                  ₹{Number(booking?.amount || 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Sacred Summary Grid */}
            <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-6 space-y-5">
              <h2 className="font-serif text-[17px] font-bold text-veda-text border-b border-veda-border pb-3 flex items-center gap-2">
                <Sparkles size={16} className="text-veda-warning" />
                <span>Sanctified Homa / Fire Offering Details</span>
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 text-[13.5px]">
                {/* Service Name */}
                <div className="sm:col-span-2">
                  <span className="block text-[11.5px] font-medium text-veda-muted">
                    Sacred Vedic Homa
                  </span>
                  <p className="mt-0.5 font-serif text-[18px] font-bold text-veda-text">
                    {booking?.serviceName || "Maha Mrityunjaya Homa"}
                  </p>
                </div>

                {/* Primary Yajman */}
                <div>
                  <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                    <User size={12} className="text-veda-warning" />
                    <span>Primary Yajman (Devotee)</span>
                  </span>
                  <p className="mt-0.5 font-semibold text-veda-text">
                    {booking?.customerName || "Devotee"}
                  </p>
                </div>

                {/* Officiating Team */}
                <div>
                  <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                    <Users size={12} className="text-veda-warning" />
                    <span>Officiating Team</span>
                  </span>
                  <p className="mt-0.5 font-semibold text-veda-text">
                    {booking?.panditCount || 1} Learned Vedic Scholar{Number(booking?.panditCount) > 1 ? "s" : ""}
                  </p>
                </div>

                {/* Havan Count */}
                <div>
                  <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                    <Flame size={12} className="text-veda-warning" />
                    <span>Sacred Havan Scale</span>
                  </span>
                  <p className="mt-0.5 font-semibold text-veda-text">
                    {booking?.havanCount || 1} Havan Offering{Number(booking?.havanCount) > 1 ? "s" : ""}
                  </p>
                </div>

                {/* Duration Days */}
                <div>
                  <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                    <Calendar size={12} className="text-veda-warning" />
                    <span>Ritual Duration</span>
                  </span>
                  <p className="mt-0.5 font-semibold text-veda-text">
                    {booking?.days || booking?.durationDays || 1} Day{Number(booking?.days || booking?.durationDays) > 1 ? "s" : ""} Session
                  </p>
                </div>

                {/* Daily Chanting Cadence */}
                <div>
                  <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                    <Clock size={12} className="text-veda-warning" />
                    <span>Daily Chanting Cadence</span>
                  </span>
                  <p className="mt-0.5 font-semibold text-veda-text">
                    {booking?.dailyHours || "3 – 4 Hours Daily"}
                  </p>
                </div>

                {/* Daily Operational Capacity */}
                <div>
                  <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                    <Sparkles size={12} className="text-veda-warning" />
                    <span>Ahuti Capacity Cadence</span>
                  </span>
                  <p className="mt-0.5 font-semibold text-veda-text">
                    {booking?.havanCapacityPerPandit || "500 Ahutis per Pandit / Day"}
                  </p>
                </div>

                {/* Commencement Date */}
                <div>
                  <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                    <Calendar size={12} className="text-veda-warning" />
                    <span>Commencement Date</span>
                  </span>
                  <p className="mt-0.5 font-semibold text-veda-text">
                    {formatDate(booking?.commencementDate || booking?.bookingDate)}
                  </p>
                </div>

                {/* Completion Date */}
                {booking?.completionDate && (
                  <div>
                    <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                      <Calendar size={12} className="text-veda-success" />
                      <span>Maha Purnahuti (Completion Date)</span>
                    </span>
                    <p className="mt-0.5 font-semibold text-veda-text">
                      {formatDate(booking.completionDate)}
                    </p>
                  </div>
                )}

                {/* Arrangement / Venue */}
                <div className="sm:col-span-2">
                  <span className="block text-[11.5px] font-medium text-veda-muted flex items-center gap-1">
                    <MapPin size={12} className="text-veda-warning" />
                    <span>Arrangement & Venue</span>
                  </span>
                  <p className="mt-0.5 font-semibold text-veda-text">
                    {getArrangementLabel(booking?.arrangementMode)}
                  </p>
                </div>

                {/* Dakshina Amount */}
                <div className="sm:col-span-2 border-t border-veda-border pt-3 flex items-baseline justify-between">
                  <span className="text-[12px] font-semibold text-veda-muted flex items-center gap-1.5">
                    <CreditCard size={13} className="text-veda-success" />
                    <span>Total Dakshina (Authoritative Confirmed):</span>
                  </span>
                  <span className="font-serif text-[20px] font-bold text-veda-warning">
                    ₹{Number(booking?.amount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Next Steps Card */}
            <div className="rounded-2xl border border-veda-border bg-veda-surface-tint p-5 text-[12.5px] text-veda-muted space-y-2">
              <div className="flex items-center gap-2 font-serif text-[14.5px] font-bold text-veda-text">
                <ShieldCheck size={16} className="text-veda-success" />
                <span>Next Steps for Your Sacred Homa Fire Ceremony</span>
              </div>
              <p>
                • Our senior Acharya will review your Gotra, Nakshatra, and intention parameters to prepare the consecrated Homa Kunda and organic herbal samagri.
              </p>
              <p>
                • You will receive SMS & WhatsApp coordination updates at least 24 hours prior to the auspicious commencement Muhurat.
              </p>
              <p>
                • For remote sankalpa, the private consecrated live video access link will be dispatched to your registered contact.
              </p>
              <p>
                • Consecrated Homa Bhasma, energized Raksha Sutra, and Prasadam will be dispatched by speed post after Purnahuti.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[13px] font-semibold text-veda-text shadow-2xs hover:bg-veda-surface-tint transition cursor-pointer"
                >
                  <Printer size={15} />
                  <span>Print Receipt</span>
                </button>

                <Link
                  to="/yagya-puja/homa"
                  className="inline-flex items-center gap-2 rounded-full bg-veda-primary hover:bg-veda-primary-hover px-7 py-2.5 text-[13px] font-bold text-veda-text shadow-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <Flame size={15} />
                  <span>Back to Homa Catalogue</span>
                </Link>

                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-5 py-2.5 text-[13px] font-semibold text-veda-text shadow-2xs hover:bg-veda-surface-tint transition"
                >
                  <Home size={15} />
                  <span>Return to Home</span>
                </Link>
              </div>

              <div className="text-center pt-2">
                <Link
                  to={`/yagya-puja/homa/${slug || booking?.serviceSlug || ""}`}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-veda-warning hover:underline cursor-pointer"
                >
                  <span>Book Another Ceremony</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomaBookingStatus;
