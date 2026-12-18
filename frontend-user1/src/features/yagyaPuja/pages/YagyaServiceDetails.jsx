import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Flame,
  Package,
  MapPin,
  CalendarDays,
  Check,
  Users,
  Sun,
  Flower2,
  BookOpen,
  Plus,
  Gift,
  CircleDashed,
  Clock3,
} from "lucide-react";
import StepArt from "../components/YagyaDetailStepArt";
import api from "../../../services/api";
import {
  mapApiYagyaServiceDetailToUi,
  mapApiYagyaServiceToUi,
  isUnresolvableAsset,
} from "../../../services/yagyaCatalogueService";
import RitualRichTextDescription from "../components/RitualRichTextDescription";
import PublicSEO from "../../../components/common/PublicSEO";
import WishlistHeartButton from "../../wishlist/components/WishlistHeartButton";

const frame = "mx-auto w-full max-w-[1280px]";
const gutters = "px-5 sm:px-8 lg:px-10 xl:px-12";
const heading =
  "font-serif text-[30px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[40px]";
const eyebrow =
  "text-xs font-bold uppercase tracking-[0.14em] text-veda-warning";
const primary =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-veda-primary px-6 py-3 text-sm font-bold text-veda-text shadow-sm transition-colors hover:bg-veda-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-veda-warning";
const daysLabel = (days) => days + (Number(days) === 1 ? " day" : " days");
const price = (amount) =>
  Number(amount) > 0 && Number.isFinite(Number(amount))
    ? "₹" + Number(amount).toLocaleString("en-IN")
    : null;

// Resolve legacy API filenames to the same files in Vite's hashed asset output.
const legacyImages = import.meta.glob("../../../assets/images/puja-*.jpg", {
  eager: true,
  import: "default",
});

function imageUrl(url) {
  if (!isUnresolvableAsset(url)) return url;
  if (typeof url === "string" && url.startsWith("/assets/images/")) {
    return legacyImages["../../.." + url];
  }
}

// The shared mappers supply catalogue defaults. Keep the normalized booking record
// intact, but use only fields supplied by this response for the detail view.
function displayFields(raw, normalized) {
  const primaryImage = imageUrl(raw.bannerImage) || imageUrl(raw.image);
  const gallery = Array.isArray(raw.galleryImages)
    ? raw.galleryImages.map(imageUrl)
    : [];
  const images = [...new Set([primaryImage, ...gallery].filter(Boolean))];
  return {
    ...normalized,
    images,
    durationDisplay: raw.durationDisplay,
    availableDurations: Array.isArray(raw.availableDurations)
      ? normalized.availableDurations
      : [],
    location: raw.location,
    dailyHoursDisplay:
      raw.dailyHoursDisplay ||
      (raw.dailyRitualHours > 0 ? raw.dailyRitualHours + " hours / day" : null),
    panditRequirement: raw.panditRequirement,
    prasad: raw.prasad,
    formattedPrice:
      raw.formattedPrice && !raw.formattedPrice.includes("?")
        ? raw.formattedPrice
        : price(raw.startingPrice),
  };
}

function Section({ children, tint = false, id }) {
  return (
    <section
      id={id}
      className={`${gutters} scroll-mt-44 border-b border-veda-border py-10 sm:py-12 lg:py-14 ${tint ? "bg-veda-surface-tint" : "bg-veda-background"}`}
    >
      <div className={frame}>{children}</div>
    </section>
  );
}

function SectionTitle({ children, accent }) {
  return (
    <div className="mb-7 text-center sm:mb-9">
      <h2 className={heading + " text-balance"}>
        {children} <span className="text-veda-primary-hover">{accent}</span>
      </h2>
      <div
        className="mt-4 flex items-center justify-center gap-3 text-veda-primary"
        aria-hidden="true"
      >
        <span className="h-px w-14 bg-veda-secondary/70" />
        <span className="size-2 rotate-45 bg-current" />
        <span className="h-px w-14 bg-veda-secondary/70" />
      </div>
    </div>
  );
}

function SectionLinks({ service, related }) {
  const links = [
    ["overview", "Overview", true],
    [
      "about",
      "About",
      service.fullDescription ||
        service.shortDescription ||
        service.description ||
        service.significance.length ||
        service.whyPerform.length ||
        service.samagri.length ||
        service.prasad ||
        service.whatsIncluded.length,
    ],
    ["schedule", "Daily schedule", service.dailySchedule.length],
    ["procedure", "Sacred procedure", service.procedureSteps.length],
    [
      "questions",
      "FAQs",
      service.faqs.some((f) => f.question.trim() && f.answer.trim()),
    ],
    ["related", "Related Yagyas", related.length],
  ].filter(([, , visible]) => visible);
  return (
    <nav
      aria-label="Ceremony sections"
      className="border-y border-veda-border bg-white"
    >
      <div
        className={
          frame +
          " flex flex-wrap justify-center gap-x-5 px-4 text-sm font-semibold text-veda-muted sm:gap-x-9"
        }
      >
        {links.map(([id, title]) => (
          <a
            key={id}
            href={"#yagya-" + id}
            className="border-b-2 border-transparent py-3 hover:border-veda-primary hover:text-veda-warning focus-visible:text-veda-warning"
          >
            {title}
          </a>
        ))}
      </div>
    </nav>
  );
}

function Gallery({ service }) {
  const { images, name, category } = service;
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState([]);
  const valid = images.filter((image) => !failed.includes(image));
  const current = valid.includes(images[active]) ? images[active] : valid[0];
  if (!current) return null;
  const index = valid.indexOf(current);
  const remove = (image) =>
    setFailed((list) => (list.includes(image) ? list : [...list, image]));
  const move = (delta) =>
    setActive(
      images.indexOf(valid[(index + delta + valid.length) % valid.length]),
    );
  const categoryClass =
    "absolute left-4 top-4 flex max-w-[85%] items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-xs font-bold text-veda-warning shadow-sm";
  return (
    <div className="min-w-0 lg:sticky lg:top-40">
      <div className="rounded-[26px] border border-veda-border bg-white p-1.5 shadow-[0_10px_32px_rgba(65,40,9,0.09)] sm:p-2">
        <div className="relative isolate aspect-[4/3] overflow-hidden rounded-[20px] bg-veda-surface-tint md:aspect-square lg:aspect-[4/5] xl:aspect-[6/5]">
          <img
            key={current}
            src={current}
            fetchPriority="high"
            alt={name}
            onError={() => remove(current)}
            className="size-full object-cover"
          />
          {category?.name &&
            (category.slug ? (
              <Link
                className={categoryClass + " hover:underline"}
                to={`/yagya-puja/yagya/category/${category.slug}`}
              >
                <Flame size={16} />
                {category.name}
              </Link>
            ) : (
              <span className={categoryClass}>{category.name}</span>
            ))}
          {valid.length > 1 && (
            <>
              {[-1, 1].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => move(delta)}
                  aria-label={delta < 0 ? "Previous image" : "Next image"}
                  className={`absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-sm transition-colors hover:bg-veda-secondary ${delta < 0 ? "left-3" : "right-3"}`}
                >
                  <ChevronRight
                    size={20}
                    className={delta < 0 ? "rotate-180" : ""}
                  />
                </button>
              ))}
              <span
                aria-live="polite"
                className="absolute bottom-4 right-4 rounded-full bg-veda-text/80 px-3 py-1 text-xs font-semibold text-white"
              >
                {index + 1} / {valid.length}
              </span>
            </>
          )}
        </div>
      </div>
      {valid.length > 1 && (
        <div
          aria-label="Gallery"
          className="mt-3 flex flex-wrap justify-center gap-3"
        >
          {valid.map((image, i) => (
            <button
              key={image}
              type="button"
              className="w-[23%] max-w-24 overflow-hidden rounded-xl border-2 border-transparent p-0.5 opacity-70 transition hover:opacity-100 aria-pressed:border-veda-primary aria-pressed:opacity-100"
              aria-label={`Show image ${i + 1} of ${valid.length}`}
              aria-pressed={current === image}
              onClick={() => setActive(images.indexOf(image))}
            >
              <img
                src={image}
                alt=""
                onError={() => remove(image)}
                className="aspect-[4/3] w-full rounded-lg object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Overview({
  service,
  selectedDuration,
  setSelectedDuration,
  displayedPrice,
  selectedTier,
  handleBookNow,
}) {
  const team = service.panditRequirement;
  const counts = [
    ["Minimum", team?.minimumPandits],
    ["Recommended", team?.recommendedPandits],
    ["Maximum", team?.maximumPandits],
  ].filter(([, count]) => count > 0);
  return (
    <section
      id="yagya-overview"
      className={
        gutters +
        " scroll-mt-44 bg-gradient-to-b from-veda-surface-tint/70 to-white py-7 sm:py-10 lg:py-12"
      }
    >
      <div
        className={
          frame +
          " grid items-start gap-7 md:has-[img]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 xl:gap-14"
        }
      >
        <Gallery service={service} />
        <div className="min-w-0 md:max-lg:contents">
          <div className="md:max-lg:self-center">
            {service.eyebrow && <p className={eyebrow}>{service.eyebrow}</p>}
            <h1 className="mt-2 font-serif text-[34px] font-bold leading-[1.1] tracking-tight md:text-[36px] lg:text-[44px] xl:text-[48px]">
              {service.name}
            </h1>
            {service.tagline && (
              <p className="mt-3 font-serif text-[21px] font-semibold leading-tight text-veda-warning">
                {service.tagline}
              </p>
            )}
            {service.shortDescription && (
              <p className="mt-3 text-[15px] leading-relaxed text-veda-muted">
                {service.shortDescription}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              {service.location && (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="text-veda-warning" size={16} />
                  {service.location}
                </span>
              )}
              {service.dailyHoursDisplay && (
                <span className="inline-flex items-center gap-2">
                  <Clock3 className="text-veda-warning" size={16} />
                  {service.dailyHoursDisplay}
                </span>
              )}
            </div>
          </div>
          <div className="md:max-lg:col-span-full">
            <div className="mt-5 md:max-lg:mt-0 overflow-hidden rounded-[20px] border border-veda-border bg-white shadow-[0_6px_24px_rgba(65,40,9,0.05)]">
              {service.availableDurations.length > 0 && (
                <div className="p-4 sm:p-5">
                  <h2
                    id="duration-label"
                    className="flex items-center gap-2 font-serif text-[22px] font-bold"
                  >
                    <CalendarDays size={19} className="text-veda-warning" />
                    Choose duration
                  </h2>
                  <div
                    className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(76px,1fr))] gap-2"
                    role="group"
                    aria-labelledby="duration-label"
                  >
                    {service.availableDurations.map((days) => (
                      <button
                        key={days}
                        type="button"
                        aria-pressed={selectedDuration === days}
                        onClick={() => setSelectedDuration(days)}
                        className="relative flex min-h-[66px] flex-col items-center justify-center rounded-xl border border-veda-border text-veda-muted transition-colors hover:border-veda-primary aria-pressed:border-veda-primary aria-pressed:bg-veda-surface-tint aria-pressed:text-veda-warning aria-pressed:ring-1 aria-pressed:ring-veda-primary"
                      >
                        {selectedDuration === days && (
                          <Check
                            size={15}
                            className="absolute right-1 top-1 rounded-full bg-veda-primary p-0.5 text-veda-text"
                          />
                        )}
                        <span className="text-xl font-bold">{days}</span>
                        <span className="text-[13px] font-medium">
                          {days === 1 ? "Day" : "Days"}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {(counts.length > 0 ||
                team?.skillRequirements ||
                selectedTier?.panditCount > 0) && (
                <div className="mx-4 border-t border-veda-border py-4 sm:mx-5">
                  <h2 className="flex flex-wrap items-center gap-2 font-serif text-[21px] font-bold">
                    <Users className="text-veda-warning" size={19} />
                    Pandit team
                    {selectedTier?.panditCount > 0 && (
                      <span className="rounded-full bg-veda-surface-tint px-3 py-1 font-sans text-xs font-semibold text-veda-warning">
                        {selectedTier.panditCount} for{" "}
                        {daysLabel(selectedDuration)}
                      </span>
                    )}
                  </h2>
                  <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {counts.map(([label, count]) => (
                      <div key={label} className="flex gap-1.5">
                        <dt className="text-veda-muted">{label}</dt>
                        <dd className="font-bold">{count}</dd>
                      </div>
                    ))}
                  </dl>
                  {team?.skillRequirements && (
                    <p className="mt-2 text-[13px] leading-relaxed text-veda-muted">
                      {team.skillRequirements}
                    </p>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-veda-border bg-veda-surface-tint p-4 sm:p-5">
                {displayedPrice && (
                  <div aria-live="polite">
                    <p className="text-[13px] font-semibold text-veda-muted">
                      {selectedTier?.price &&
                      selectedDuration !== service.availableDurations[0]
                        ? "Estimated"
                        : "Starting"}{" "}
                      Dakshina
                      {selectedTier?.price
                        ? " · " + daysLabel(selectedDuration)
                        : ""}
                    </p>
                    <p className="mt-1 text-[28px] font-bold leading-tight tabular-nums">
                      {displayedPrice}
                    </p>
                  </div>
                )}
                <button
                  className={primary + " w-full sm:w-auto"}
                  onClick={handleBookNow}
                >
                  Book This Yagya <ArrowRight size={18} />
                </button>
              </div>
            </div>
            {displayedPrice && (
              <p className="mt-3 text-[13px] text-veda-muted">
                Final Dakshina is calculated during booking.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Points({ title, items, columns = false }) {
  const entries = items.filter((item) =>
    typeof item === "string" ? item.trim() : item?.title || item?.description,
  );
  if (!entries.length) return null;
  return (
    <div className="mt-6">
      <h3 className="font-serif text-2xl font-bold">{title}</h3>
      <ul
        className={
          columns
            ? "mt-3 grid gap-x-7 gap-y-3 sm:grid-cols-2 lg:grid-cols-3"
            : "mt-3 space-y-3"
        }
      >
        {entries.map((item, i) => (
          <li
            key={i}
            className="flex gap-3 text-[15px] leading-relaxed text-veda-muted"
          >
            <CheckCircle2
              className="mt-1 shrink-0 text-veda-warning"
              size={17}
            />
            <div>
              {typeof item === "string" ? (
                item
              ) : (
                <>
                  {item.title && (
                    <strong className="block text-veda-text">
                      {item.title}
                    </strong>
                  )}
                  {item.description}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
const statusClasses = {
  included: "bg-veda-success/10 text-veda-success",
  optional: "bg-veda-surface-tint text-veda-warning",
  additional: "bg-veda-text/5 text-veda-text",
};

function About({ service }) {
  const description =
    service.fullDescription || service.description || service.shortDescription;
  const materials = service.samagri.filter((item) => item?.name);
  const benefits = service.whyPerform.filter(
    (item) => item?.title || item?.description,
  );
  const hasAbout = description || service.significance.length;
  const hasPanel =
    materials.length || service.prasad || service.whatsIncluded.length;
  if (!hasAbout && !hasPanel && !benefits.length) return null;
  return (
    <Section id="yagya-about" tint>
      <SectionTitle accent={service.name}>About the</SectionTitle>
      <div
        className={`grid items-start gap-7 lg:gap-12 ${hasAbout && hasPanel ? "lg:grid-cols-[1.12fr_1fr]" : ""}`}
      >
        {Boolean(hasAbout) && (
          <div className="min-w-0">
            <RitualRichTextDescription
              content={description}
              className="text-base leading-7 text-veda-muted"
            />
            <Points
              title="Spiritual Significance"
              items={service.significance}
            />
          </div>
        )}
        {Boolean(hasPanel) && (
          <aside className="min-w-0 rounded-[20px] border border-veda-border bg-white px-5 py-4 shadow-sm sm:px-6">
            <h3 className="flex items-center gap-3 font-serif text-[25px] font-bold">
              <Package className="text-veda-warning" size={22} />
              Samagri &amp; Inclusions
            </h3>
            <ul className="mt-2 divide-y divide-veda-border/70">
              {materials.map(({ name, status }, i) => {
                const key = String(status || "").toLowerCase();
                const Icon =
                  key === "included"
                    ? CheckCircle2
                    : key === "optional"
                      ? CircleDashed
                      : Plus;
                return (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm font-medium"
                  >
                    {name}
                    {status && (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusClasses[key] || "text-veda-muted"}`}
                      >
                        <Icon size={14} />
                        {status}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            {service.prasad && (
              <div className="mt-3 flex gap-3 rounded-xl bg-veda-surface-tint p-4">
                <Gift size={19} className="mt-1 shrink-0 text-veda-warning" />
                <div>
                  <h4 className="font-serif text-xl font-bold">Prasad</h4>
                  <p className="mt-1 text-sm leading-relaxed text-veda-muted">
                    {service.prasad}
                  </p>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
      {service.whatsIncluded.length > 0 && (
        <div className="mt-7 border-t border-veda-border pt-6">
          <Points
            columns
            title="What’s Included"
            items={service.whatsIncluded}
          />
        </div>
      )}
      {benefits.length > 0 && (
        <div className="mt-8">
          <h3 className="font-serif text-[27px] font-bold">
            Why Perform This Yagya?
          </h3>
          <ul className="mt-4 grid gap-5 sm:grid-cols-[repeat(auto-fit,minmax(270px,1fr))]">
            {benefits.map((item, i) => {
              const Icon = [Sun, Flower2, BookOpen][i % 3];
              return (
                <li
                  key={i}
                  className="flex items-start gap-4 rounded-2xl border border-veda-border bg-white p-5"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-veda-surface-tint text-veda-warning">
                    <Icon size={22} />
                  </span>
                  <div>
                    {item.title && (
                      <h4 className="font-serif text-[21px] font-bold leading-tight">
                        {item.title}
                      </h4>
                    )}
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed text-veda-muted">
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Section>
  );
}

function Schedule({ items }) {
  const entries = items.filter(
    (item) => item?.day || item?.title || item?.details,
  );
  if (!entries.length) return null;
  return (
    <Section id="yagya-schedule">
      <SectionTitle accent="& Progression">Multi-Day Schedule</SectionTitle>
      <ol className="grid sm:grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] lg:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] xl:grid-cols-[repeat(auto-fit,minmax(250px,1fr))] sm:gap-y-7">
        {entries.map(({ day, title, details }, i) => {
          const final =
            /final|completion/i.test(day) || i === entries.length - 1;
          return (
            <li
              key={i}
              className="group relative flex gap-4 pb-6 last:pb-0 sm:flex-col sm:items-center sm:gap-4 sm:px-2 sm:pb-0"
            >
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-6 top-0 border-l border-dashed border-veda-secondary group-first:top-6 group-last:bottom-[calc(100%-24px)] sm:inset-x-0 sm:top-6 sm:h-px sm:border-l-0 sm:border-t sm:group-first:left-1/2 sm:group-last:right-1/2"
              />
              <span
                className={`relative grid size-12 shrink-0 place-items-center rounded-full border ring-4 ring-white ${final ? "border-veda-primary bg-veda-primary text-veda-text" : "border-veda-secondary bg-veda-surface-tint text-veda-warning"}`}
              >
                {final ? <Flame size={24} /> : <Sun size={22} />}
              </span>
              <div
                className={`flex-1 rounded-2xl border p-5 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 sm:w-full sm:text-center ${final ? "border-veda-secondary bg-veda-surface-tint shadow-sm" : "border-veda-border bg-white"}`}
              >
                {day != null && (
                  <p className={eyebrow}>
                    {/^\d+$/.test(day)
                      ? "Day " + String(day).padStart(2, "0")
                      : day}
                  </p>
                )}
                {title && (
                  <h3 className="mt-2 font-serif text-[22px] font-bold leading-tight">
                    {title}
                  </h3>
                )}
                {details && (
                  <p className="mt-2 text-[15px] leading-relaxed text-veda-muted">
                    {details}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Procedure({ items }) {
  const entries = items.filter((item) => item?.title || item?.description);
  if (!entries.length) return null;
  return (
    <Section id="yagya-procedure" tint>
      <SectionTitle accent="Sacred Procedure">Step-by-Step</SectionTitle>
      <ol className="grid gap-5 sm:grid-cols-[repeat(auto-fit,minmax(256px,1fr))] lg:grid-cols-[repeat(auto-fit,minmax(212px,1fr))] xl:grid-cols-[repeat(auto-fit,minmax(250px,1fr))]">
        {entries.map((step, i) => {
          const number = String(step.stepNumber || step.step || i + 1)
            .replace(/^0+(?=\d{2})/, "")
            .padStart(2, "0");
          return (
            <li
              key={i}
              className="group relative overflow-hidden rounded-[20px] border border-veda-border bg-white shadow-[0_6px_22px_rgba(77,47,17,.05)] transition-colors hover:border-veda-secondary"
            >
              <div className="border-b border-veda-border bg-gradient-to-b from-white to-veda-surface-tint px-3 pb-6 pt-3">
                <div className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105">
                  <StepArt title={step.title} />
                </div>
              </div>
              <div className="-mt-4 px-5 pb-6 text-center">
                <span className="relative inline-flex rounded-full border border-veda-secondary bg-white px-4 py-1 text-xs font-bold uppercase tracking-widest text-veda-warning">
                  Step {number}
                </span>
                {step.title && (
                  <h3 className="mt-3 font-serif text-[22px] font-bold leading-tight">
                    {step.title}
                  </h3>
                )}
                {step.description && (
                  <p className="mt-2 text-[15px] leading-relaxed text-veda-muted">
                    {step.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Questions({ faqs }) {
  const [open, setOpen] = useState(0);
  const items = faqs.filter((f) => f.question.trim() && f.answer.trim());
  if (!items.length) return null;
  return (
    <Section id="yagya-questions">
      <SectionTitle accent="Questions">Frequently Asked</SectionTitle>
      <div className="grid items-start gap-4 md:grid-cols-2">
        {items.map(({ question, answer }, i) => {
          const expanded = i === open;
          return (
            <div
              key={i}
              className={`overflow-hidden rounded-2xl border transition-colors ${expanded ? "border-veda-primary bg-veda-surface-tint/60 shadow-sm" : "border-veda-border bg-white hover:border-veda-secondary"}`}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={"answer-" + i}
                  onClick={() => setOpen(expanded ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left font-serif text-xl font-bold leading-tight focus-visible:outline-offset-[-4px] sm:px-6"
                >
                  {question}
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-full ${expanded ? "bg-veda-primary" : "bg-veda-surface-tint text-veda-warning"}`}
                  >
                    <ChevronDown
                      size={17}
                      className={`motion-safe:transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </span>
                </button>
              </h3>
              <div
                id={"answer-" + i}
                aria-hidden={!expanded}
                className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-300 ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <p className="mx-5 whitespace-pre-line border-t border-veda-border py-5 text-[15px] leading-7 text-veda-muted sm:mx-6">
                    {answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function Closing({ service, handleBookNow }) {
  return (
    <Section>
      <div className="relative isolate overflow-hidden rounded-[24px] bg-veda-text px-6 py-12 text-center text-white shadow-md sm:py-16">
        {service.images[0] && (
          <img
            className="absolute inset-0 -z-20 size-full object-cover object-center"
            src={service.images[0]}
            loading="lazy"
            alt=""
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-veda-text/70 via-veda-text/90 to-veda-text/70"
        />
        <div
          className="mb-3 flex items-center justify-center gap-3 text-veda-secondary"
          aria-hidden="true"
        >
          <span className="h-px w-12 bg-current" />
          <Flame size={24} />
          <span className="h-px w-12 bg-current" />
        </div>
        <h2 className="text-balance font-serif text-[32px] font-bold leading-tight sm:text-[42px]">
          Book <span className="text-veda-secondary">{service.name}</span>
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-white/90">
          Review your ceremony details and confirm the final Dakshina during
          booking.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <button className={primary} onClick={handleBookNow}>
            Book This Yagya <ArrowRight size={18} />
          </button>
          <Link
            to="/yagya-puja/yagya"
            className="rounded-full border border-white/60 bg-veda-text/30 px-6 py-3 text-sm font-semibold hover:bg-white hover:text-veda-text"
          >
            Explore All Yagyas
          </Link>
        </div>
      </div>
    </Section>
  );
}

function Related({ services }) {
  if (!services.length) return null;
  return (
    <Section id="yagya-related" tint>
      <SectionTitle accent="Yagyas">Explore Other Vedic</SectionTitle>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((item) => {
          const meta = [
            item.durationDisplay ||
              item.availableDurations.map(daysLabel).join(" / "),
            item.dailyHoursDisplay,
          ].filter(Boolean);
          return (
            <article
              key={item.slug}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-veda-border bg-white shadow-sm motion-safe:transition-all motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:border-veda-secondary hover:shadow-lg"
            >
              {item.images.length > 0 && (
                <div className="aspect-[16/10] overflow-hidden bg-veda-surface-tint">
                  <img
                    src={item.images[0]}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.parentElement.style.display = "none";
                    }}
                    className="size-full object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105"
                  />
                </div>
              )}
              {item.id && (
                <WishlistHeartButton
                  itemType="yagya"
                  itemId={item.id}
                  slug={item.slug}
                  name={item.name}
                  className="absolute right-4 top-4 z-10"
                />
              )}
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                {item.isFeatured && (
                  <span
                    className={
                      item.images.length
                        ? "absolute left-4 top-4 rounded-full bg-veda-text/90 px-3 py-1.5 text-xs font-bold text-veda-secondary"
                        : eyebrow
                    }
                  >
                    Featured Yagya
                  </span>
                )}
                {meta.length > 0 && (
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-veda-warning">
                    <CalendarDays size={16} className="shrink-0" />
                    {meta.join(" · ")}
                  </p>
                )}
                <h3 className="mt-2 font-serif text-2xl font-bold leading-tight">
                  <Link
                    className="transition-colors after:absolute after:inset-0 group-hover:text-veda-warning"
                    to={`/yagya-puja/yagya/${item.slug}`}
                  >
                    {item.name}
                  </Link>
                </h3>
                {(item.shortDescription || item.description) && (
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-veda-muted">
                    {item.shortDescription || item.description}
                  </p>
                )}
                {item.panditRequirement?.recommendedPandits > 0 && (
                  <p className="mt-3 flex items-center gap-2 text-sm">
                    <Users size={16} />
                    Recommended Pandits ·{" "}
                    {item.panditRequirement.recommendedPandits}
                  </p>
                )}
                <div className="mt-auto pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-veda-border pt-4">
                    {item.formattedPrice && (
                      <div>
                        <p className="text-xs text-veda-muted">Starting from</p>
                        <strong className="text-xl">
                          {item.formattedPrice}
                        </strong>
                      </div>
                    )}
                    <span className="inline-flex items-center gap-2 rounded-full border border-veda-secondary bg-veda-surface-tint px-4 py-2.5 text-sm font-bold group-hover:bg-veda-primary">
                      View Yagya <ArrowRight size={15} />
                    </span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <Link
        to="/yagya-puja/yagya"
        className="mx-auto mt-8 flex w-fit items-center gap-2 rounded-full border border-veda-primary bg-white px-6 py-3 text-sm font-bold hover:bg-veda-primary"
      >
        View All Yagyas <ArrowRight size={16} />
      </Link>
    </Section>
  );
}

export default function YagyaServiceDetails() {
  const { slug } = useParams();
  return <YagyaDetail key={slug} slug={slug} />;
}

function YagyaDetail({ slug }) {
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [relatedServices, setRelatedServices] = useState([]);
  const [error, setError] = useState("");
  const [selectedDuration, setSelectedDuration] = useState(null);
  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
    async function load() {
      try {
        const response = await api.get(
          "/yagya-services/" + encodeURIComponent(slug),
        );
        if (!active) return;
        const raw = response.data?.data;
        if (!response.data?.success || !raw?.slug) {
          setError("Yagya ceremony not found.");
          return;
        }
        const normalized = mapApiYagyaServiceDetailToUi(raw);
        const service = displayFields(raw, normalized);
        setRecord({ service, normalized });
        setSelectedDuration(service.availableDurations[0] ?? null);
      } catch (err) {
        if (active)
          setError(
            err.response?.status === 404
              ? "Yagya ceremony not found."
              : "Unable to load this ceremony. Please check your connection.",
          );
        return;
      }
      try {
        const response = await api.get("/yagya-services", {
          params: { limit: 4 },
        });
        if (active && Array.isArray(response.data?.data)) {
          setRelatedServices(
            response.data.data
              .filter(
                (item) =>
                  item?.slug &&
                  item.name &&
                  item.slug !== slug &&
                  item.isActive !== false,
              )
              .slice(0, 3)
              .map((item) => displayFields(item, mapApiYagyaServiceToUi(item))),
          );
        }
      } catch {
        // Related listings are optional and should never block the main ceremony.
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (error)
    return (
      <div role="alert" className="mx-auto min-h-[50vh] px-5 py-24 text-center">
        <Flame className="mx-auto mb-3 text-veda-warning" />
        <h1 className={heading}>{error}</h1>
        <Link className={primary + " mt-6"} to="/yagya-puja/yagya">
          Browse All Yagyas
        </Link>
      </div>
    );
  if (!record)
    return (
      <div
        role="status"
        className="grid min-h-[60vh] place-items-center bg-veda-surface-tint font-serif text-2xl"
      >
        Loading Yagya ceremony…
      </div>
    );
  const { service, normalized } = record;
  const selectedTier = Array.isArray(service.pricingTiers)
    ? service.pricingTiers.find(
        (t) => t?.days && Number(t.days) === Number(selectedDuration),
      )
    : null;
  const displayedPrice = price(selectedTier?.price) || service.formattedPrice;
  const handleBookNow = () =>
    navigate(`/yagya-puja/yagya/${service.slug}/book`, {
      state: { service: normalized },
    });
  const crumbs = [
    ["Home", "/"],
    ["Yagya & Puja", "/yagya-puja"],
    ["Vedic Yagya", "/yagya-puja/yagya"],
  ];
  if (service.category?.slug && service.category.name)
    crumbs.push([
      service.category.name,
      "/yagya-puja/yagya/category/" + service.category.slug,
    ]);
  return (
    <div className="veda-yagya-scope min-h-screen bg-veda-background text-veda-text [overflow-wrap:anywhere]">
      <PublicSEO service={normalized} serviceType="yagya" />
      <nav
        aria-label="Breadcrumb"
        className={gutters + " border-b border-veda-border py-3"}
      >
        <div
          className={
            frame +
            " flex flex-wrap items-center gap-2 text-[13px] text-veda-muted"
          }
        >
          {crumbs.map(([title, url]) => (
            <span key={url} className="inline-flex items-center gap-2">
              <Link to={url} className="hover:text-veda-warning">
                {title}
              </Link>
              <ChevronRight size={14} />
            </span>
          ))}
          <span aria-current="page" className="font-semibold text-veda-text">
            {service.name}
          </span>
        </div>
      </nav>
      <Overview
        {...{
          service,
          selectedDuration,
          setSelectedDuration,
          displayedPrice,
          selectedTier,
          handleBookNow,
        }}
      />

      <SectionLinks service={service} related={relatedServices} />
      <About service={service} />
      <Schedule items={service.dailySchedule} />
      <Procedure items={service.procedureSteps} />
      <Questions faqs={service.faqs} />
      <Related services={relatedServices} />
      <Closing service={service} handleBookNow={handleBookNow} />
    </div>
  );
}
