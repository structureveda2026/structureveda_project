import HomaServiceCard from "../../HomaServiceCard";
export default function RelatedHomas({ relatedHomas }) {
  return (
    <section className="py-14 sm:py-18 bg-veda-background border-b border-veda-border">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[10.5px] uppercase tracking-widest text-veda-warning font-bold">
            RELATED TRADITIONS
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-veda-text mt-1 font-bold">
            Other Sacred{" "}
            <span className="text-veda-primary">Homa Ceremonies</span>
          </h2>
          <p className="mt-2 text-[13.5px] text-veda-muted">
            Explore related canonical Vedic fire rituals consecrated in the
            sacred fire tradition.
          </p>
        </div>

        <div
          className={`mx-auto grid gap-6 ${relatedHomas.length === 1 ? "max-w-md" : relatedHomas.length === 2 ? "max-w-4xl md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}
        >
          {relatedHomas.map((rel) => (
            <HomaServiceCard key={rel.id || rel.slug} service={rel} />
          ))}
        </div>
      </div>
    </section>
  );
}
