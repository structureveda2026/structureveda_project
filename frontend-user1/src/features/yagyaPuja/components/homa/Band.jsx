export default function Band({ id, title, accent, intro, tint, children }) {
  return (
    <section
      id={id}
      className={
        "scroll-mt-44 border-b border-veda-border px-5 py-12 sm:px-8 lg:px-12 lg:py-16 " +
        (tint ? "bg-veda-surface-tint" : "bg-white")
      }
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="mx-auto mb-9 max-w-3xl text-center">
          <h2 className="font-serif text-[30px] font-semibold leading-tight sm:text-4xl lg:text-[40px]">
            {title} <span className="text-veda-primary">{accent}</span>
          </h2>
          {intro && (
            <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-veda-muted">
              {intro}
            </p>
          )}
          <div className="mx-auto mt-6 h-px w-32 bg-veda-border">
            <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-veda-primary" />
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
