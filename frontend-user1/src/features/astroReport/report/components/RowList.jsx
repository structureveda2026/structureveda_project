/** "Label ........ value" list. Highlighted rows get a gold wash. */
const RowList = ({ rows }) => (
  <dl className="arv-rows">
    {rows.map((row) => (
      <div key={row.label} className={`arv-row${row.highlight ? " is-hl" : ""}`}>
        <dt>{row.label}</dt>
        <dd>{row.value}</dd>
      </div>
    ))}
  </dl>
);

export default RowList;