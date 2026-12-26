import { Download } from "lucide-react";
import { Link } from "react-router-dom";

/** Slim bar: brand, report name and the two actions (download; or buy, on the sample). */
const ReportTopBar = ({ content, cover, mode, onDownload }) => (
  <div className="arv-top arv-no-print">
    <div className="arv-top-inner">
      <Link to="/astro-report" className="arv-brand ar-heading">
        {content.brand.name}
      </Link>
      <p className="arv-top-title">
        {mode === "sample" ? "Sample report" : cover.name}
        <span aria-hidden="true"> · </span>
        {content.cover.title}
      </p>
      <div className="arv-top-actions">
        {mode === "sample" && (
          <Link to="/astro-report#birth-details" className="arv-btn arv-btn-gold">
            Get my report – ₹149
          </Link>
        )}
        <button type="button" className="arv-btn arv-btn-ghost" onClick={onDownload}>
          <Download size={16} aria-hidden="true" />
          <span>Download PDF</span>
        </button>
      </div>
    </div>
  </div>
);

export default ReportTopBar;