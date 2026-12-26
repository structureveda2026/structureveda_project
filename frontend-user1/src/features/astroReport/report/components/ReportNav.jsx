import { contactLinks } from "../utils/reportModel";

/** Sticky chapter list (desktop) and a swipeable chapter bar (mobile). */
export const ReportRail = ({ chapters, activeId, content }) => {
  const links = contactLinks(content.brand);
  return (
    <aside className="arv-rail arv-no-print" aria-label="Report contents">
      <p className="arv-rail-title">Contents</p>
      <nav>
        <ol>
          {chapters.map((chapter) => (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                className={`arv-rail-link${activeId === chapter.id ? " is-active" : ""}`}
                aria-current={activeId === chapter.id ? "location" : undefined}
              >
                <span className="arv-rail-no ar-heading">{chapter.number}</span>
                {chapter.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="arv-rail-card">
        <strong>{content.brand.astrologerName}</strong>
        {links.tel && <a href={links.tel}>{content.brand.phone}</a>}
        {links.mail && <a href={links.mail}>{content.brand.email}</a>}
      </div>
    </aside>
  );
};

export const MobileChapterBar = ({ chapters, activeId }) => (
  <nav className="arv-mobile-nav arv-no-print" aria-label="Report chapters">
    {chapters.map((chapter) => (
      <a
        key={chapter.id}
        href={`#${chapter.id}`}
        className={`arv-chip${activeId === chapter.id ? " is-active" : ""}`}
        aria-current={activeId === chapter.id ? "location" : undefined}
      >
        {chapter.title}
      </a>
    ))}
  </nav>
);