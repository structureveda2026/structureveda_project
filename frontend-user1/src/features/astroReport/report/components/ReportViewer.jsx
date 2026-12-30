import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { BookBar, BookTopBar, ContentsDrawer } from "../book/BookControls";
import BookStage from "../book/BookStage";
import { buildBlocks } from "../book/bookBlocks";
import { screenGeometry, TEXT_STEPS } from "../book/geometry";
import { assemble, pageOfKey } from "../book/paginate";
import Paginator from "../book/Paginator";
import PrintBlocked from "../book/PrintBlocked";
import PrintEdition from "../book/PrintEdition";
import { buildToc } from "../book/toc";
import { buildChapters } from "../utils/reportModel";
import StarField from "../../components/hero/StarField";
import "../styles/reportBook.css";

const posOfPage = (index, single) => (single ? index : Math.ceil(index / 2));

/**
 * The delivered report, read like a book. `report` is { content, data, meta } from
 * the API; `mode` is "sample" (public example) or "customer" (a private report).
 *
 * On screen: pages that turn (book/BookStage.jsx). "Download PDF" prints a separate,
 * ordinary book layout (book/PrintEdition.jsx). The sample is view-only: it has no
 * download button, and printing it (Ctrl+P) gives a one-line notice, not the report.
 */
const ReportViewer = ({ report, mode = "customer" }) => {
  const { content, data } = report;
  const viewOnly = mode === "sample";
  const [now] = useState(() => new Date());
  const chapters = useMemo(() => buildChapters(data, content), [data, content]);

  /* ---------- Page size ---------- */
  const deskRef = useRef(null);
  const [room, setRoom] = useState(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const node = deskRef.current;
    let timer;
    const read = () => setRoom({ w: node.clientWidth, h: node.clientHeight });
    read();
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(read, 160);
    });
    observer.observe(node);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);
  const wanted = useMemo(() => (room ? screenGeometry(room.w, room.h, step) : null), [room, step]);

  /* ---------- Pages ---------- */
  const blocks = useMemo(
    () => (wanted ? buildBlocks({ data, content, chapters, geom: wanted, variant: "screen", now }) : null),
    [data, content, chapters, wanted, now],
  );
  // The pages on show always belong to `geom`; both change together once laid out.
  const [book, setBook] = useState(null); // { pages, geom }
  const [pos, setPos] = useState(0);
  const anchor = useRef(null); // what the reader is looking at: a block key, "cover", ...

  const receive = useCallback(
    (flow) => {
      const pages = assemble(flow, { spread: !wanted.single });
      setBook({ pages, geom: wanted });
      const key = anchor.current;
      if (key) {
        const byKey = pageOfKey(pages, key);
        const index = byKey >= 0 ? byKey : pages.findIndex((page) => page.id === key);
        setPos(posOfPage(Math.max(0, index), wanted.single));
      }
    },
    [wanted],
  );

  const pages = book?.pages;
  const single = book?.geom.single;
  const last = pages ? (single ? pages.length - 1 : pages.length / 2) : 0;
  const toc = useMemo(() => (pages ? buildToc(pages) : []), [pages]);
  const chapterToc = useMemo(() => toc.filter((entry) => entry.level === 0), [toc]);

  const visible = useMemo(() => {
    if (!pages) return [];
    return (single ? [pages[pos]] : [pages[2 * pos - 1], pages[2 * pos]]).filter(Boolean);
  }, [pages, single, pos]);

  const settlePos = useCallback(
    (next) => {
      setPos(next);
      const page = single ? pages[next] : (pages[2 * next - 1] ?? pages[0]);
      const shown = page.type === "endpaper" ? (pages[page.index + 1] ?? page) : page;
      anchor.current = shown.items?.[0]?.block.key ?? shown.id;
    },
    [pages, single],
  );

  const stage = useRef(null);
  const turn = useCallback((dir) => stage.current?.turn(dir), []);
  const openKey = useCallback(
    (key) => {
      const index = pageOfKey(pages, key);
      if (index >= 0) stage.current?.goTo(posOfPage(index, single));
    },
    [pages, single],
  );

  const lastEntry = visible.at(-1);
  const current = lastEntry ? toc.filter((entry) => entry.page <= lastEntry.index).at(-1) : null;
  const numbers = visible.map((page) => page.number).filter(Boolean);
  const total = pages ? Math.max(...pages.map((page) => page.number ?? 0)) : 0;
  const chapterTitle = visible.find((page) => page.items)?.items[0].block.chapter.title;
  const place =
    numbers.length > 0
      ? (chapterTitle ?? "Contents")
      : pos === 0
        ? "Tap or swipe to open"
        : "The end";
  const count = numbers.length > 0 ? `${numbers.join("–")} of ${total}` : null;

  /* ---------- Keyboard, full screen, title ---------- */
  const [drawer, setDrawer] = useState(false);
  const closeDrawer = useCallback(() => setDrawer(false), []);
  useEffect(() => {
    const onKey = (event) => {
      if (drawer || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.("input")) return;
      const jump = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key];
      if (jump) turn(jump);
      else if (event.key === "Home") stage.current?.goTo(0);
      else if (event.key === "End") stage.current?.goTo(last);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer, last, turn]);

  const rootRef = useRef(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const toggleFull = () => {
    const done = document.fullscreenElement ? document.exitFullscreen() : rootRef.current.requestFullscreen();
    done?.catch(() => {});
  };

  useEffect(() => {
    const previous = document.title;
    document.title = `${mode === "sample" ? "Sample report" : data.cover.name} | ${content.cover.title}`;
    return () => {
      document.title = previous;
    };
  }, [mode, data.cover.name, content.cover.title]);

  // The PDF takes its file name from the tab title.
  const download = useCallback(() => {
    const previous = document.title;
    document.title = `${data.cover.name} - ${content.cover.title}`;
    window.addEventListener(
      "afterprint",
      () => {
        document.title = previous;
      },
      { once: true },
    );
    window.print();
  }, [data.cover.name, content.cover.title]);

  return (
    <div ref={rootRef} className="ar-page rb rb--screen rb-root">
      <StarField />
      <BookTopBar content={content} cover={data.cover} mode={mode} onDownload={viewOnly ? null : download} />

      <main ref={deskRef} className="rb-desk">
        {book && (
          <BookStage
            ref={stage}
            pages={pages}
            geom={book.geom}
            pos={Math.min(pos, last)}
            onPos={settlePos}
            report={report}
            toc={chapterToc}
            onOpen={openKey}
            label={`${content.cover.title} for ${data.cover.name}`}
          />
        )}
      </main>

      <BookBar
        pos={pos}
        last={last}
        place={place}
        count={count}
        onTurn={turn}
        onSlide={(next) => stage.current?.goTo(next)}
        onContents={() => setDrawer(true)}
        step={step}
        onStep={() => setStep((n) => (n + 1) % TEXT_STEPS.length)}
        full={full}
        onFull={document.fullscreenEnabled ? toggleFull : null}
      />

      <ContentsDrawer open={drawer} toc={toc} currentKey={current?.key} onOpen={openKey} onClose={closeDrawer} />

      {blocks && <Paginator blocks={blocks} geom={wanted} variant="screen" onPages={receive} />}
      {viewOnly ? <PrintBlocked /> : <PrintEdition report={report} chapters={chapters} now={now} />}
    </div>
  );
};

export default ReportViewer;