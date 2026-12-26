import ChapterShell from "./ChapterShell";
import RowList from "./RowList";

/** Personal details, astronomical details and the Avakahada Chakra. */
const BirthDetailsChapter = ({ chapter, data }) => {
  const { personalRows, astronomyRows, avakahadaRows, avakahadaTitle } = data.profile;
  const highlights = personalRows.filter((row) => row.highlight);
  const plain = personalRows.filter((row) => !row.highlight);

  return (
    <ChapterShell chapter={chapter}>
      {highlights.length > 0 && (
        <ul className="arv-stats">
          {highlights.map((row) => (
            <li key={row.label} className="arv-stat">
              <span>{row.label}</span>
              <strong className="ar-heading">{row.value}</strong>
            </li>
          ))}
        </ul>
      )}

      <div className="arv-grid-2">
        {plain.length > 0 && (
          <section className="arv-card" aria-label="Personal details">
            <h3 className="arv-card-title">Personal details</h3>
            <RowList rows={plain} />
          </section>
        )}
        {astronomyRows.length > 0 && (
          <section className="arv-card" aria-label="Astronomical details">
            <h3 className="arv-card-title">Astronomical details</h3>
            <RowList rows={astronomyRows} />
          </section>
        )}
      </div>

      {avakahadaRows.length > 0 && (
        <section className="arv-card arv-avakahada" aria-label={avakahadaTitle ?? "Avakahada Chakra"}>
          <h3 className="arv-card-title">{avakahadaTitle ?? "Avakahada Chakra"}</h3>
          <ul className="arv-tiles">
            {avakahadaRows.map((row) => (
              <li key={row.label} className={`arv-tile${row.highlight ? " is-hl" : ""}`}>
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </ChapterShell>
  );
};

export default BirthDetailsChapter;