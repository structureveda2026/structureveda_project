import { Landmark, Laptop, Clock, Users } from "lucide-react";
export default function HomaSpecifications({ service }) {
  const min = service.minimumPandits;
  const max = service.maximumPandits;
  const team =
    min && max && min !== max
      ? min + "–" + max
      : service.recommendedPandits || max || min;
  const facts = [
    [Landmark, service.isKashiAvailable && "Kashi, Varanasi"],
    [Laptop, service.isRemoteAvailable && "Remote available"],
    [Clock, service.dailyHours],
    [Users, team && team + " Acharya" + (Number(team) === 1 ? "" : "s")],
  ].filter(([, value]) => value);
  if (!facts.length) return null;
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-5 py-2 text-sm font-semibold sm:text-base">
      {facts.map(([Icon, value]) => (
        <li key={value} className="flex items-center gap-2 sm:gap-3">
          <Icon
            size={25}
            strokeWidth={1.7}
            aria-hidden="true"
            className="shrink-0 text-veda-primary"
          />
          {value}
        </li>
      ))}
    </ul>
  );
}
