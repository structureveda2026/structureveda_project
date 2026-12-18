export default function JapaSection({
  id,
  tint,
  title,
  accent,
  intro,
  children,
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-44 border-b border-veda-border px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14 xl:px-12 ${tint ? "bg-veda-surface-tint" : "bg-veda-background"}`}
    >
      <div className="mx-auto max-w-[1280px]">
        {title && (
          <header className="mx-auto mb-7 max-w-3xl text-center sm:mb-9">
            <h2 className="text-balance font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-4xl lg:text-[40px]">
              {title} <span className="text-veda-primary">{accent}</span>
            </h2>
            {intro && (
              <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-veda-muted">
                {intro}
              </p>
            )}
            <div
              aria-hidden="true"
              className="mt-4 flex items-center justify-center gap-2 text-veda-primary"
            >
              <span className="h-px w-14 bg-gradient-to-r from-transparent to-veda-secondary" />
              <span className="size-2 rotate-45 bg-current" />
              <span className="h-px w-14 bg-gradient-to-l from-transparent to-veda-secondary" />
            </div>
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
