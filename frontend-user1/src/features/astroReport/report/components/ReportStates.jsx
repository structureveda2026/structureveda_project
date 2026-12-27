import { AlertTriangle, Loader2, SearchX } from "lucide-react";
import { Link } from "react-router-dom";

import StarField from "../../components/hero/StarField";
import "../styles/astroReportViewer.css";

const Frame = ({ children }) => (
  <div className="ar-page arv arv-state ar-cosmic-bg">
    <StarField />
    <div className="arv-state-card">{children}</div>
  </div>
);

export const ReportLoading = () => (
  <Frame>
    <Loader2 size={34} className="animate-spin arv-state-icon" aria-hidden="true" />
    <h1 className="ar-heading" role="status">
      Preparing your report…
    </h1>
    <p>Just a moment while we open it.</p>
  </Frame>
);

export const ReportNotFound = () => (
  <Frame>
    <SearchX size={34} className="arv-state-icon" aria-hidden="true" />
    <h1 className="ar-heading">We couldn't open this report</h1>
    <p>
      The link may be incomplete, or your report may not be ready yet. Reports are usually ready within 24–48 hours of
      your order. You can check its progress with your booking reference.
    </p>
    <div className="arv-state-actions">
      <Link to="/astro-report/track" className="arv-btn arv-btn-gold">
        Track my report
      </Link>
      <Link to="/astro-report" className="arv-btn arv-btn-dark">
        Back to the report page
      </Link>
    </div>
  </Frame>
);

export const ReportError = ({ message, onRetry }) => (
  <Frame>
    <AlertTriangle size={34} className="arv-state-icon" aria-hidden="true" />
    <h1 className="ar-heading">Something went wrong</h1>
    <p>{message || "We couldn't load the report. Please check your connection and try again."}</p>
    <div className="arv-state-actions">
      <button type="button" className="arv-btn arv-btn-gold" onClick={onRetry}>
        Try again
      </button>
    </div>
  </Frame>
);