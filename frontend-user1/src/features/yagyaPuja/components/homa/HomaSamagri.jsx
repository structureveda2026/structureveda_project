import { useState } from "react";
import { input } from "./catalogueConfig";
import Materials from "./Materials";
export default function HomaSamagri({ services, status }) {
  const [choice, choose] = useState("");
  const selected = services.find((s) => s.slug === choice) || services[0];
  return (
    <Materials service={selected}>
      {status ||
        (selected ? (
          <select
            aria-label="Choose a Homa for materials"
            className={input + " mb-4"}
            value={selected.slug}
            onChange={(e) => choose(e.target.value)}
          >
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        ) : (
          <p>No material lists available.</p>
        ))}
    </Materials>
  );
}
