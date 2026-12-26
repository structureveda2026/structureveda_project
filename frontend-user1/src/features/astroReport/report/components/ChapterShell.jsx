/**
 * Every chapter sits on its own "sheet": a big outlined number, the title, a gold
 * rule and optional intro paragraphs. The sheet becomes a printed page in the PDF.
 */
const ChapterShell = ({ chapter, intro = [], className = "", children }) => (
  <section
    id={chapter.id}
    aria-labelledby={`${chapter.id}-title`}
    className={`arv-sheet arv-chapter ${className}`}
  >
    <header className="arv-head">
      <span className="arv-no ar-heading" aria-hidden="true">
        {chapter.number}
      </span>
      <div>
        <h2 id={`${chapter.id}-title`} className="arv-title ar-heading">
          {chapter.title}
        </h2>
        <div className="arv-rule" aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
      </div>
    </header>

    {intro.length > 0 && (
      <div className="arv-intro">
        {intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    )}

    {children}
  </section>
);

export default ChapterShell;