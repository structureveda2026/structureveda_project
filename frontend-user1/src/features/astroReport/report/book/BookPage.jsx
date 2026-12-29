import { memo } from "react";

import BlockView from "./BlockView";
import { flowStyle } from "./geometry";
import AstroWheel from "../../components/hero/AstroWheel";
import useAstroImage from "../../hooks/useAstroImage";
import { ASTRO_REPORT_IMAGES } from "../../data/astroReportImages";
import { contactLinks } from "../utils/reportModel";

const Mantra = ({ cover }) =>
  cover.mantra || cover.wordLeft || cover.wordRight ? (
    <p className="rb-mantra" lang="sa">
      {cover.wordLeft && <span>{cover.wordLeft}</span>}
      <strong>{cover.mantra}</strong>
      {cover.wordRight && <span>{cover.wordRight}</span>}
    </p>
  ) : null;

const CoverPage = ({ report: { data, content } }) => {
  const { src, onError } = useAstroImage(ASTRO_REPORT_IMAGES.report?.coverImage);
  return (
    <div className="rb-cover">
      <Mantra cover={content.cover} />
      <div className="rb-cover-art" aria-hidden="true">
        {src ? <img src={src} alt="" draggable="false" onError={onError} /> : <AstroWheel showChart={false} />}
      </div>
      <p className="rb-cover-title">{content.cover.title}</p>
      <h1>{data.cover.name}</h1>
      <p className="rb-cover-birth">
        {[data.cover.birthDateLine, data.cover.birthTimeLine, data.cover.place].filter(Boolean).join("  ·  ")}
      </p>
      <p className="rb-cover-by">{content.brand.name}</p>
    </div>
  );
};

const ContentsPage = ({ toc, onOpen }) => (
  <div className="rb-contents">
    <h2>Contents</h2>
    <ol>
      {toc.map((entry) => (
        <li key={entry.key}>
          {onOpen ? (
            <button type="button" onClick={() => onOpen(entry.key)}>
              <span>{entry.title}</span>
              <i aria-hidden="true" />
              <b>{entry.number}</b>
            </button>
          ) : (
            <p>
              <span>{entry.title}</span>
              <i aria-hidden="true" />
              <b>{entry.number}</b>
            </p>
          )}
        </li>
      ))}
    </ol>
  </div>
);

const ClosingPage = ({ report: { content } }) => {
  const { brand, closing } = content;
  const links = contactLinks(brand);
  return (
    <div className="rb-closing">
      {closing.title && <p className="rb-cover-title">{closing.title}</p>}
      <h2>{brand.astrologerName}</h2>
      {closing.message && <p className="rb-closing-msg">{closing.message}</p>}
      <p className="rb-closing-services">{brand.services.join("  ·  ")}</p>
      <address>
        {links.tel && <a href={links.tel}>{brand.phone}</a>}
        {links.mail && <a href={links.mail}>{brand.email}</a>}
        {links.web && (
          <a href={links.web} target="_blank" rel="noopener noreferrer">
            {brand.website}
          </a>
        )}
      </address>
      {closing.disclaimer && <small>{closing.disclaimer}</small>}
      <p className="rb-cover-by">{brand.name}</p>
    </div>
  );
};

/** One page of the book, at its natural size. Used by the reader and by the PDF. */
const BookPage = ({ page, geom, report, toc, onOpen, side = "right" }) => {
  const size = { width: geom.w, height: geom.h };
  if (!page) return <div className={`rb-page is-${side} is-blank`} style={size} />;

  const dark = page.type !== "text" && page.type !== "contents";
  return (
    <article className={`rb-page is-${side} is-${page.type}${dark ? " is-dark" : ""}`} style={size}>
      {page.type === "cover" && <CoverPage report={report} />}
      {page.type === "closing" && <ClosingPage report={report} />}
      {page.type === "endpaper" && <div className="rb-endpaper" aria-hidden="true" />}

      {!dark && (
        <>
          {!page.items?.[0]?.block.chapterStart && page.items && (
            <p className="rb-running" style={{ left: geom.mx, right: geom.mx, height: geom.mt }}>
              <span>{report.data.cover.name}</span>
              <span>{page.items[0]?.block.chapter.title}</span>
            </p>
          )}
          <div className="rb-flow" style={{ ...flowStyle(geom), marginLeft: geom.mx, marginTop: geom.mt }}>
            {page.type === "contents" && <ContentsPage toc={toc} onOpen={onOpen} />}
            {page.items?.map(({ block, from, to }) => (
              <div key={`${block.key}-${from}`} className={`rb-b rb-b-${block.kind ?? "text"}`}>
                <BlockView block={block} from={from} to={to} />
              </div>
            ))}
          </div>
          <p className="rb-folio" style={{ height: geom.mb }}>
            {page.number}
          </p>
        </>
      )}
    </article>
  );
};

export default memo(BookPage);