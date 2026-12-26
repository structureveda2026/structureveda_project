import { useCallback } from "react";

import ReportViewer from "../components/ReportViewer";
import { ReportError, ReportLoading, ReportNotFound } from "../components/ReportStates";
import useAsyncReport from "../hooks/useAsyncReport";
import { fetchSampleReport } from "../services/astroReportReportService";
import useAstroReportFonts from "../../hooks/useAstroReportFonts";
import "../../styles/astroReport.css";

/** The public example report (/astro-report/sample). */
const SampleReportPage = () => {
  useAstroReportFonts();
  const load = useCallback(() => fetchSampleReport(), []);
  const { phase, report, error, retry } = useAsyncReport(load);

  if (phase === "loading") return <ReportLoading />;
  if (phase === "notfound") return <ReportNotFound />;
  if (phase === "error") return <ReportError message={error?.message} onRetry={retry} />;
  return <ReportViewer report={report} mode="sample" />;
};

export default SampleReportPage;