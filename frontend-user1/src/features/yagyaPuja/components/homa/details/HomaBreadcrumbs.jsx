import { Link } from "react-router-dom";

export default function HomaBreadcrumbs({ service }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="border-b border-veda-border bg-veda-surface-tint px-4 py-3 sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex max-w-[1280px] items-center gap-2 text-[12px] text-veda-muted">
        <Link to="/" className="hover:text-veda-warning transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link
          to="/yagya-puja"
          className="hover:text-veda-warning transition-colors"
        >
          Yagya &amp; Puja
        </Link>
        <span>/</span>
        <Link
          to="/yagya-puja/homa"
          className="hover:text-veda-warning transition-colors"
        >
          Homa &amp; Havan
        </Link>
        {(service.categoryDetails || service.category)?.slug && (
          <>
            <span>/</span>
            <Link
              to={`/yagya-puja/homa/category/${(service.categoryDetails || service.category).slug}`}
              className="hover:text-veda-warning transition-colors"
            >
              {(service.categoryDetails || service.category).name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-semibold text-veda-text truncate">
          {service.name}
        </span>
      </div>
    </nav>
  );
}
