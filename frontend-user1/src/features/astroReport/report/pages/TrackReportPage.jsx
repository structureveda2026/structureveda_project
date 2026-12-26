import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";

import StarField from "../../components/hero/StarField";
import { inputClass } from "../../components/booking/fieldStyles";
import useAstroReportFonts from "../../hooks/useAstroReportFonts";
import { lookupReport } from "../services/astroReportReportService";
import "../../styles/astroReport.css";
import "../styles/astroReportViewer.css";

const STEPS = ["Payment received", "Report being prepared", "Report ready"];

/** Where is my report? reference + email -> progress, and a button when it is ready. */
const TrackReportPage = () => {
  useAstroReportFonts();
  const [params] = useSearchParams();
  const [reference, setReference] = useState(() => (params.get("ref") || "").toUpperCase());
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const previous = document.title;
    document.title = "Track your report | Veda Structure";
    return () => {
      document.title = previous;
    };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    setResult(null);
    if (!reference.trim() || !email.trim()) {
      setError("Please enter your booking reference and the email you used.");
      return;
    }
    setBusy(true);
    try {
      setResult(await lookupReport({ reference: reference.trim(), email: email.trim() }));
    } catch (e) {
      setError(
        e?.code === "NOT_FOUND"
          ? "We couldn't find a booking with those details. Please check the reference and email."
          : e?.message || "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const paid = result?.status === "PAID";
  const current = !paid ? -1 : result.reportReady ? 2 : 1;

  return (
    <div className="ar-page arv arv-state ar-cosmic-bg" style={{ minHeight: "calc(100vh - 118px)" }}>
      <StarField />
      <div className="arv-state-card">
        <h1 className="ar-heading">Track your report</h1>
        <p>Enter the booking reference from your confirmation and the email you booked with.</p>

        <form className="arv-track-form" onSubmit={submit} noValidate>
          <label>
            Booking reference
            <input
              className={inputClass(false)}
              value={reference}
              onChange={(e) => setReference(e.target.value.toUpperCase())}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              className={inputClass(false)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          {error && (
            <p className="arv-track-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="arv-btn arv-btn-gold" disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Check status
          </button>
        </form>

        {result && !paid && (
          <p className="arv-track-error" role="status">
            Waiting for payment. If money was deducted, your booking will be confirmed automatically.
          </p>
        )}

        {result && paid && (
          <>
            <ol className="arv-track-steps" aria-label="Report progress">
              {STEPS.map((step, i) => (
                <li key={step} className={i < current ? "is-done" : i === current ? "is-current" : ""}>
                  {step}
                </li>
              ))}
            </ol>
            {result.reportReady ? (
              <div className="arv-state-actions">
                <Link to={result.reportPath} className="arv-btn arv-btn-gold">
                  Open my report
                </Link>
              </div>
            ) : (
              <p style={{ marginTop: 16 }}>Your report is usually ready within 24–48 hours of your order.</p>
            )}
          </>
        )}

        <Link to="/astro-report" className="arv-track-back">
          ← Back to the report page
        </Link>
      </div>
    </div>
  );
};

export default TrackReportPage;