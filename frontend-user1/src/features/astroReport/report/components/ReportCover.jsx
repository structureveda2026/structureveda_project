import { CalendarDays, ChevronDown, Clock3, MapPin } from "lucide-react";

import AstroWheel from "../../components/hero/AstroWheel";
import StarField from "../../components/hero/StarField";
import useAstroImage from "../../hooks/useAstroImage";
import { ASTRO_REPORT_IMAGES } from "../../data/astroReportImages";

const Lotus = () => (
  <svg viewBox="0 0 120 40" className="arv-lotus" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
      <path d="M60 4C52 12 52 24 60 34C68 24 68 12 60 4Z" fill="currentColor" fillOpacity=".2" />
      <path d="M60 34C46 33 36 24 33 13C46 14 56 22 60 34Z" />
      <path d="M60 34C74 33 84 24 87 13C74 14 64 22 60 34Z" />
      <path d="M60 34C40 37 22 30 14 20C30 20 50 26 60 34Z" strokeOpacity=".7" />
      <path d="M60 34C80 37 98 30 106 20C90 20 70 26 60 34Z" strokeOpacity=".7" />
    </g>
  </svg>
);

/** The opening page: mantra, the customer's name, birth chips and the wheel (or your own picture). */
const ReportCover = ({ cover, content }) => {
  const { src, onError } = useAstroImage(ASTRO_REPORT_IMAGES.report.coverImage);
  const { brand } = content;

  return (
    <header className="arv-cover" aria-label="Report cover">
      <StarField />
      <div className="arv-cover-inner">
        <div className="arv-cover-copy">
          {(content.cover.mantra || content.cover.wordLeft) && (
            <p className="arv-mantra ar-deva" lang="sa">
              {content.cover.wordLeft && <span>{content.cover.wordLeft}</span>}
              <strong>{content.cover.mantra}</strong>
              {content.cover.wordRight && <span>{content.cover.wordRight}</span>}
            </p>
          )}
          <Lotus />
          <p className="arv-cover-kicker">{content.cover.title}</p>
          <h1 className="arv-cover-name ar-heading ar-gold-text">{cover.name}</h1>

          <ul className="arv-cover-chips">
            <li>
              <CalendarDays size={17} aria-hidden="true" />
              <span className="sr-only">Date of birth: </span>
              {cover.birthDateLine}
            </li>
            <li>
              <Clock3 size={17} aria-hidden="true" />
              <span className="sr-only">Time of birth: </span>
              {cover.birthTimeLine}
            </li>
            <li>
              <MapPin size={17} aria-hidden="true" />
              <span className="sr-only">Place of birth: </span>
              {cover.place}
            </li>
          </ul>

          <p className="arv-cover-by">
            Prepared by <strong>{brand.astrologerName}</strong>
            <span aria-hidden="true"> · </span>
            {brand.name}
          </p>
        </div>

        <div className="arv-cover-art" aria-hidden="true">
          {src ? (
            <div className="arv-cover-photo">
              <img src={src} alt="" decoding="async" draggable="false" onError={onError} />
            </div>
          ) : (
            <AstroWheel showChart={false} />
          )}
        </div>
      </div>

      <a href="#report-start" className="arv-cover-scroll">
        Begin your reading
        <ChevronDown size={18} aria-hidden="true" />
      </a>
    </header>
  );
};

export default ReportCover;