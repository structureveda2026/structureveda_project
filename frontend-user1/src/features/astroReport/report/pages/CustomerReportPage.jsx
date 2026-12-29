import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";

import ReportViewer from "../components/ReportViewer";
import { ReportError, ReportLoading, ReportNotFound } from "../components/ReportStates";
import useAsyncReport from "../hooks/useAsyncReport";
import { fetchReportByToken } from "../services/astroReportReportService";
import useAstroReportFonts from "../../hooks/useAstroReportFonts";
import "../../styles/astroReport.css";

/** A customer's private report (/astro-report/report/:token). Never indexed by search engines. */
const CustomerReportPage = () => {
  useAstroReportFonts();
  const { token = "" } = useParams();
  const load = useCallback(() => fetchReportByToken(token), [token]);
  const { phase, report, error, retry } = useAsyncReport(load);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (phase === "loading") return <ReportLoading />;
  if (phase === "notfound") return <ReportNotFound />;
  if (phase === "error") return <ReportError message={error?.message} onRetry={retry} />;
  return <ReportViewer report={report} mode="customer" />;
};

export default CustomerReportPage;