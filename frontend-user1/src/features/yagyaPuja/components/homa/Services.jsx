import HomaServiceCard from "../HomaServiceCard";
export default function Services({ items }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => (
        <HomaServiceCard key={s.slug} service={s} />
      ))}
    </div>
  );
}
