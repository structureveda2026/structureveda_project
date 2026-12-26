import { useCallback, useEffect, useMemo } from "react";

import BirthDetailsChapter from "./BirthDetailsChapter";
import ChartsChapter from "./ChartsChapter";
import DashaChapter from "./DashaChapter";
import FavourableChapter from "./FavourableChapter";
import GemsChapter from "./GemsChapter";
import MonthlyChapter from "./MonthlyChapter";
import ReportClosing from "./ReportClosing";
import ReportCover from "./ReportCover";
import { MobileChapterBar, ReportRail } from "./ReportNav";
import ReportTopBar from "./ReportTopBar";
import YearlyChapter from "./YearlyChapter";
import useScrollSpy from "../hooks/useScrollSpy";
import { buildChapters } from "../utils/reportModel";
import "../styles/astroReportViewer.css";

const CHAPTER_VIEWS = {
  profile: BirthDetailsChapter,
  charts: ChartsChapter,
  dasha: DashaChapter,
  favourable: FavourableChapter,
  gems: GemsChapter,
  yearly: YearlyChapter,
  monthly: MonthlyChapter,
};

/**
 * The delivered report. `report` is { content, data, meta } from the API.
 * `mode` is "sample" (public example) or "customer" (a private report).
 *
 * "Download PDF" uses the browser's print dialog with a dedicated print layout
 * (A4 pages, the same design). The tab title is set to the file name meanwhile.
 */
const ReportViewer = ({ report, mode = "customer" }) => {
  const { content, data } = report;
  const chapters = useMemo(() => buildChapters(data, content), [data, content]);
  const activeId = useScrollSpy(chapters.map((c) => c.id));
  const { brand } = content;

  const fileTitle = `${data.cover.name} - ${content.cover.title}`;

  const download = useCallback(() => {
    const previous = document.title;
    document.title = fileTitle;
    const restore = () => {
      document.title = previous;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  }, [fileTitle]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${mode === "sample" ? "Sample report" : data.cover.name} | ${content.cover.title}`;
    return () => {
      document.title = previous;
    };
  }, [mode, data.cover.name, content.cover.title]);

  return (
    <div className="ar-page arv">
      <ReportTopBar content={content} cover={data.cover} mode={mode} onDownload={download} />
      <MobileChapterBar chapters={chapters} activeId={activeId} />

      {/* Repeats on every printed page */}
      <div className="arv-print-head" aria-hidden="true">
        {data.cover.name} · {content.cover.title}
      </div>
      <div className="arv-print-foot" aria-hidden="true">
        <strong>{brand.astrologerName}</strong>
        <span>{brand.services.join(" | ")}</span>
        <span>
          {brand.phone} · {brand.email} · {brand.website}
        </span>
      </div>

      <div className="arv-shell">
        <ReportRail chapters={chapters} activeId={activeId} content={content} />

        <main className="arv-main" id="report-start">
          {mode === "sample" && (
            <p className="arv-sample-note arv-no-print" role="note">
              This is a <strong>sample report</strong> prepared for an example profile, so you can see exactly what your
              own report will look like.
            </p>
          )}

          <ReportCover cover={data.cover} content={content} />

          {chapters.map((chapter) => {
            const View = CHAPTER_VIEWS[chapter.id];
            return <View key={chapter.id} chapter={chapter} data={data} content={content} />;
          })}

          <ReportClosing content={content} onDownload={download} />
        </main>
      </div>
    </div>
  );
};

export default ReportViewer;