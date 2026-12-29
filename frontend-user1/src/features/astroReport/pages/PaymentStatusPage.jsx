import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Clock3, Loader2, RotateCcw, XCircle } from "lucide-react";

import "../styles/astroReport.css";
import StarField from "../components/hero/StarField";
import useAstroReportFonts from "../hooks/useAstroReportFonts";
import {
  ORDER_REFERENCE_PATTERN,
  fetchBookingStatus,
} from "../services/astroReportBookingService";
import { SECTION_IDS } from "../data/astroReportContent";
import { useReportPrice } from "../hooks/useReportPrice";

const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 40; // ~2 minutes, then we stop and reassure

/**
 * Where Cashfree sends the customer after paying (`?order_id=<reference>`).
 * The page never decides success itself: it asks the backend, which verifies
 * the payment with Cashfree.
 */
const PaymentStatusPage = () => {
  const price = useReportPrice();
  useAstroReportFonts();

  const [searchParams] = useSearchParams();
  const reference = searchParams.get("order_id") || "";
  const validReference = ORDER_REFERENCE_PATTERN.test(reference);

  // phase: checking | paid | pending | expired | failed | notfound | error | timeout
  const [state, setState] = useState({ phase: "checking", lastPaymentFailed: false });

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Payment status | Veda Structure";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (!validReference) return undefined;

    let cancelled = false;
    let timer = null;
    let polls = 0;

    const check = async () => {
      try {
        const result = await fetchBookingStatus(reference);
        if (cancelled) return;

        if (result.status === "PAID") {
          setState({ phase: "paid", lastPaymentFailed: false });
          return;
        }
        if (result.status === "EXPIRED" || result.status === "FAILED") {
          setState({ phase: result.status.toLowerCase(), lastPaymentFailed: false });
          return;
        }

        polls += 1;
        if (polls >= MAX_POLLS) {
          setState({ phase: "timeout", lastPaymentFailed: false });
          return;
        }
        setState({ phase: "pending", lastPaymentFailed: Boolean(result.lastPaymentFailed) });
        timer = setTimeout(check, POLL_INTERVAL_MS);
      } catch (error) {
        if (cancelled) return;
        if (error?.code === "NOT_FOUND") {
          setState({ phase: "notfound", lastPaymentFailed: false });
          return;
        }
        polls += 1;
        if (polls >= MAX_POLLS) {
          setState({ phase: "error", lastPaymentFailed: false });
          return;
        }
        timer = setTimeout(check, POLL_INTERVAL_MS * 2);
      }
    };

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [reference, validReference]);

  const phase = validReference ? state.phase : "notfound";

  const view = {
    checking: {
      icon: <Loader2 size={34} className="animate-spin" aria-hidden="true" />,
      title: "Confirming your payment…",
      body: "Please wait a moment. We're checking with the payment gateway. Don't close this page.",
    },
    pending: state.lastPaymentFailed
      ? {
          icon: <AlertTriangle size={34} aria-hidden="true" />,
          title: "Your last payment attempt didn't go through",
          body: "No money has been taken for this order. You can try again from the payment page, or start again below. We're still watching this order.",
        }
      : {
          icon: <Loader2 size={34} className="animate-spin" aria-hidden="true" />,
          title: "Waiting for payment confirmation…",
          body: "If you've just paid, this usually takes a few seconds. Don't close this page.",
        },
    paid: {
      icon: <CheckCircle2 size={34} aria-hidden="true" />,
      title: "Payment received. Thank you!",
      body: "Your booking is confirmed. We'll prepare your personalized report and send the PDF by email or WhatsApp within 24–48 hours.",
    },
    expired: {
      icon: <Clock3 size={34} aria-hidden="true" />,
      title: "This payment window has ended",
      body: "No payment was completed for this order. You can place a fresh order below.",
    },
    failed: {
      icon: <XCircle size={34} aria-hidden="true" />,
      title: "We couldn't complete this order",
      body: "No payment was taken. Please try placing the order again.",
    },
    timeout: {
      icon: <Clock3 size={34} aria-hidden="true" />,
      title: "Still confirming your payment",
      body: "Confirmation is taking longer than usual. If money was deducted, your booking will be confirmed automatically. Please keep your reference below and contact support if you don't hear from us.",
    },
    error: {
      icon: <AlertTriangle size={34} aria-hidden="true" />,
      title: "We couldn't check your payment right now",
      body: "This is usually a temporary connection problem. If money was deducted, your booking will still be confirmed. Keep your reference below, then refresh this page in a minute.",
    },
    notfound: {
      icon: <XCircle size={34} aria-hidden="true" />,
      title: "We couldn't find that order",
      body: "The link may be incomplete. If you've paid, please contact support with your payment receipt.",
    },
  }[phase];

  const showRetry = ["expired", "failed", "notfound"].includes(phase) || (phase === "pending" && state.lastPaymentFailed);

  return (
    <div className="ar-page">
      <section className="ar-cosmic-bg relative isolate flex min-h-[calc(100vh-118px)] items-center overflow-hidden px-4 py-16 sm:px-8">
        <StarField />
        <div className="relative mx-auto w-full max-w-[640px] rounded-[28px] border border-[#c5a15d]/55 bg-[#fffdf8] p-7 text-center shadow-[0_30px_80px_rgba(4,8,24,0.45)] sm:p-11">
          <span className="mx-auto grid h-[72px] w-[72px] place-items-center rounded-full bg-[#101a35] text-[#e6cc93]">
            {view.icon}
          </span>

          <h1
            role="status"
            aria-live="polite"
            className="ar-heading mt-6 text-balance text-[1.7rem] leading-[1.2] text-[#101a35] sm:text-[2.1rem]"
          >
            {view.title}
          </h1>
          <p className="mx-auto mt-4 max-w-[30rem] text-[15.5px] leading-[1.8] text-[#101a35]/72">
            {view.body}
          </p>

          {validReference && (
            <p className="mt-7 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#a8843f]">
              Reference
              <span className="mt-1 block select-all text-[15px] tracking-[0.12em] text-[#101a35]">
                {reference}
              </span>
            </p>
          )}

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {phase === "paid" && (
              <Link
                to={`/astro-report/track?ref=${encodeURIComponent(reference)}`}
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full border border-[#f1ddaa]/70 bg-gradient-to-br from-[#ecd69f] via-[#c5a15d] to-[#a8843f] px-7 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#101a35] shadow-[0_10px_34px_rgba(197,161,93,0.38)] transition hover:-translate-y-0.5"
              >
                Track my report
              </Link>
            )}
            {showRetry && (
              <Link
                to={`/astro-report#${SECTION_IDS.birthDetails}`}
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full border border-[#f1ddaa]/70 bg-gradient-to-br from-[#ecd69f] via-[#c5a15d] to-[#a8843f] px-7 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#101a35] shadow-[0_10px_34px_rgba(197,161,93,0.38)] transition hover:-translate-y-0.5"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Try again – {price.display}
              </Link>
            )}
            <Link
              to="/astro-report"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-[#101a35]/25 px-7 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#101a35] transition hover:border-[#c5a15d] hover:bg-[#c5a15d]/10"
            >
              Back to report page
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PaymentStatusPage;