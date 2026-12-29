export default function CatalogueStatus({ error, onRetry }) {
  return error ? (
    <div role="alert" className="text-center">
      Could not load the catalogue.{" "}
      <button className="font-bold text-veda-warning" onClick={onRetry}>
        Try again
      </button>
    </div>
  ) : (
    <div
      role="status"
      aria-label="Loading ceremonies"
      className="grid gap-5 sm:grid-cols-3"
    >
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-64 animate-pulse rounded-2xl bg-amber-100/60"
        />
      ))}
    </div>
  );
}
