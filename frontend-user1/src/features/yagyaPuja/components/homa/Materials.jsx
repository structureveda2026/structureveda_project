import Band from "./Band";
import materials from "../../../../assets/images/homa/navagraha-sacred-samagri.jpg";
export default function Materials({ service, children }) {
  return (
    <Band
      id="homa-materials"
      title="Homa Samagri &"
      accent="Ritual Arrangements"
      intro="The materials used for each Ahuti depend on the ceremony. Check the list for your chosen Homa."
    >
      <div className="grid items-center gap-8 lg:grid-cols-[2fr_3fr]">
        <img
          src={materials}
          loading="lazy"
          alt="Ritual materials arranged for Homa"
          className="h-56 w-full rounded-3xl object-cover lg:h-80"
        />
        <div>
          {children}
          {service && (
            <>
              <h3 className="mb-4 font-serif text-2xl font-semibold">
                {service.name}
              </h3>
              {service.samagri?.length ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {service.samagri.map(({ name, status }, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-3 rounded-xl border border-veda-border px-4 py-3 text-sm font-medium"
                    >
                      {name}
                      <span className="rounded-full bg-veda-surface-tint px-2 py-1 text-xs text-veda-warning">
                        {status || "Check details"}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  Confirm the materials with the coordinator before booking.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </Band>
  );
}
