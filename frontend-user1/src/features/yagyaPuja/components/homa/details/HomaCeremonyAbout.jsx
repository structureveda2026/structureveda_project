import RitualRichTextDescription from "../../RitualRichTextDescription";
import Band from "../Band";
export default function HomaCeremonyAbout({ service }) {
  return (
    <Band id="homa-about" title="About the" accent="Ceremony" tint>
      <div className="mx-auto max-w-5xl text-center">
        {service.purpose && (
          <p className="mb-3 font-serif text-xl italic text-veda-warning">
            {service.purpose}
          </p>
        )}
        <RitualRichTextDescription
          content={
            service.fullDescription ||
            service.description ||
            service.shortDescription
          }
          className="leading-8 text-veda-muted"
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [
              "Supported Havans",
              Array.isArray(service.availableHavanCounts) &&
                service.availableHavanCounts.join(", "),
            ],
            [
              "Available Durations",
              Array.isArray(service.availableDays) &&
                service.availableDays
                  .map((day) => day + (day === 1 ? " day" : " days"))
                  .join(", "),
            ],
            [
              "Vedic scholars",
              Array.isArray(service.requiredSkills)
                ? service.requiredSkills.join(", ")
                : service.requiredSkills,
            ],
            [
              "Your Sankalp",
              Object.entries({
                name: "Name",
                gotra: "Gotra",
                rashi: "Rashi",
                nakshatra: "Nakshatra",
                familyMembers: "Family details",
                specialSankalpa: "Personal intention",
              })
                .filter(([key]) => service.sankalpaFields?.[key])
                .map(([, label]) => label)
                .join(", "),
            ],
          ].map(
            ([title, text]) =>
              text && (
                <article
                  key={title}
                  className="border-t border-veda-border pt-4"
                >
                  <h3 className="font-serif text-xl font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-veda-muted">
                    {text}
                  </p>
                </article>
              ),
          )}
        </div>
      </div>
    </Band>
  );
}
