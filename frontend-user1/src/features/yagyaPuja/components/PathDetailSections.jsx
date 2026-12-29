import stepSankalpImg from "../../../assets/images/path/step-sankalp.webp";
import stepPothiImg from "../../../assets/images/path/step-pothi.webp";
import stepRecitationImg from "../../../assets/images/path/step-recitation.webp";
import stepAartiImg from "../../../assets/images/path/step-aarti.webp";
import stepPrasadImg from "../../../assets/images/path/step-prasad.webp";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Users,
  Package,
  Gift,
  ScrollText,
  MapPin,
  Clock,
  Globe,
} from "lucide-react";
import RitualRichTextDescription from "./RitualRichTextDescription";
import PathFaqSection from "./PathFaqSection";
import priest from "../../../assets/images/path/about-kashi-priest.webp";
import river from "../../../assets/images/path/why-kashi-ghat.webp";
import online from "../../../assets/images/path/participate-online.webp";
import family from "../../../assets/images/path/participate-family.webp";

const tabs = [
  ["about", "About the Ceremony"],
  ["purpose", "Why Choose This Path?"],
  ["meaning", "Spiritual Significance"],
  ["included", "What's Included"],
  ["process", "How Path Is Performed"],
  ["visit", "When & Where"],
  ["questions", "FAQs"],
  ["related", "Related Paths"],
];

function Navigation() {
  const ref = useRef(null);
  const [active, setActive] = useState("about");
  useEffect(() => {
    const nav = ref.current;
    const header = document.querySelector("header");
    const sections = tabs.map(([id]) => document.getElementById("path-" + id));
    const sync = () => {
      const top = nav.getBoundingClientRect().bottom + 24;
      const current = sections
        .filter((el) => el && el.getBoundingClientRect().top <= top)
        .pop();
      setActive(current?.id.slice(5) || "about");
    };
    const measure = () => {
      const height = header?.offsetHeight || 0;
      nav.style.top = height + "px";
      sections.forEach((el) => {
        if (el) el.style.scrollMarginTop = height + nav.offsetHeight + "px";
      });
      sync();
    };
    const observer = new ResizeObserver(measure);
    if (header) observer.observe(header);
    observer.observe(nav);
    measure();
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, []);
  useEffect(() => {
    const row = ref.current.firstElementChild;
    const tab = row.querySelector("[aria-current]");
    if (tab)
      row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
  }, [active]);
  return (
    <nav
      ref={ref}
      aria-label="Path details"
      className="sticky top-0 z-30 border-y border-veda-border bg-white/95 shadow-sm backdrop-blur"
    >
      <div className="veda-no-scrollbar relative mx-auto flex max-w-[1240px] gap-6 overflow-x-auto px-5 xl:justify-between">
        {tabs.map(([id, label]) => (
          <a
            key={id}
            aria-current={id === active ? "location" : undefined}
            href={"#path-" + id}
            className={
              "shrink-0 border-b-[3px] py-4 text-sm font-medium hover:text-[#ac5009] " +
              (id === active
                ? "border-veda-primary font-bold"
                : "border-transparent text-veda-muted")
            }
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
function Section({ id, title, accent, tint, children }) {
  return (
    <section
      id={"path-" + id}
      className={
        "border-b border-veda-border px-5 py-12 sm:px-8 lg:py-16 " +
        (tint ? "bg-veda-surface-tint" : "bg-white")
      }
    >
      <div className="mx-auto max-w-[1200px]">
        <h2 className="text-center font-serif text-[30px] font-semibold leading-tight sm:text-[36px]">
          {title} <span className="text-veda-primary">{accent}</span>
        </h2>
        <div className="mx-auto mb-8 mt-5 h-0.5 w-14 bg-veda-primary" />
        {children}
      </div>
    </section>
  );
}
function About({ service }) {
  const ref = useRef(null);
  const [long, setLong] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    const observer = new ResizeObserver(() => setLong(node.offsetHeight > 164));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <Section id="about" title="About the" accent="Ceremony" tint>
      <div className="mx-auto max-w-4xl">
        <div
          id="path-description"
          className={long && !open ? "relative max-h-40 overflow-hidden" : ""}
        >
          <div
            ref={ref}
            className="flow-root text-base leading-8 text-veda-muted"
          >
            <RitualRichTextDescription
              content={
                service.fullDescription ||
                service.description ||
                service.shortDescription
              }
            />
            <p className="mt-3">
              <strong className="text-veda-text">Recitation structure</strong>{" "}
              &middot; {service.chapterStructure}
            </p>
          </div>
          {long && !open && (
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-veda-surface-tint to-transparent" />
          )}
        </div>
        {long && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls="path-description"
            onClick={() => setOpen(!open)}
            className="mx-auto mt-4 block font-semibold text-[#b45309]"
          >
            {open ? "See Less" : "See More"}
          </button>
        )}
      </div>
    </Section>
  );
}

export default function PathDetailSections({
  service,
  faqs,
  duration,
  scholars,
  format,
}) {
  const reasons = [
    [
      "Devotional Remembrance",
      "Each verse offers a moment to remember the divine and reflect on the prayer behind your Sankalpa.",
      stepSankalpImg,
    ],
    [
      "Spiritual Discipline",
      "Following a set sequence of verses gives the recitation a steady rhythm.",
      stepPothiImg,
    ],
    [
      "Sacred Listening",
      "Follow the sound of each verse and listen for its meaning as the scholars chant.",
      stepRecitationImg,
    ],
    [
      "Traditional Recitation",
      "Scholars follow the pronunciation, pitch and metre passed down with the text.",
      stepAartiImg,
    ],
  ];
  const meaning = [
    [BookOpen, "Sacred text", service.scripture],
    [ScrollText, "The recitation", service.chapterStructure],
    [Users, "Your Sankalpa", service.purposeSummary],
  ];
  const included = [
    [
      ScrollText,
      "Sankalpa",
      "The opening prayer carries your intention for this Path.",
    ],
    [Users, "Recitation", scholars],
    [BookOpen, "Scripture", service.scripture],
  ];
  if (service.samagri?.length)
    included.push([
      Package,
      "Puja Samagri",
      service.samagri
        .map((item) => (typeof item === "string" ? item : item?.name))
        .filter(Boolean)
        .join(", "),
    ]);
  if (service.prasad)
    included.push([Gift, "Prasad & Completion", service.prasad]);
  const steps = service.procedureSteps?.length ? service.procedureSteps : STEPS;
  const venue = [
    [
      MapPin,
      "Venue",
      service.isKashiAvailable
        ? "Kashi (Varanasi)"
        : "Check the venue during booking",
      river,
    ],
    [
      Globe,
      "Participation",
      [
        service.isKashiAvailable && "In person in Kashi",
        service.isRemoteAvailable && "Remote participation",
      ]
        .filter(Boolean)
        .join(" or ") || "Check options during booking",
      service.isRemoteAvailable ? online : family,
    ],
    [Clock, format || "Recitation duration", duration, stepRecitationImg],
  ];
  return (
    <>
      <Navigation />
      <About service={service} />
      <Section id="purpose" title="Why Choose" accent="This Path?">
        <p className="mx-auto mb-8 max-w-2xl text-center text-veda-muted">
          {service.purposeSummary}
        </p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(([title, desc, img]) => (
            <article
              key={title}
              className="rounded-2xl border border-veda-border bg-white p-3 shadow-sm"
            >
              <img
                loading="lazy"
                src={img}
                alt=""
                className="aspect-[16/10] w-full rounded-xl object-cover"
              />
              <div className="p-2 pt-4">
                <h3 className="font-serif text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-veda-muted">
                  {desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section id="meaning" title="Spiritual" accent="Significance" tint>
        <div className="grid gap-7 lg:grid-cols-2">
          <div className="relative min-h-72 overflow-hidden rounded-3xl border-8 border-white shadow-lg">
            <img
              src={priest}
              alt="Scholar reading a scripture at the ghats"
              loading="lazy"
              className="absolute inset-0 size-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-7 pt-24 text-white">
              <p className="text-xs uppercase tracking-widest text-amber-200">
                {service.pathType}
              </p>
              <h3 className="mt-2 font-serif text-3xl font-semibold">
                {service.name}
              </h3>
            </div>
          </div>
          <div className="grid gap-4">
            {meaning.map(([Icon, title, desc]) => (
              <article
                key={title}
                className="flex gap-4 rounded-2xl border border-veda-border bg-white p-6 shadow-sm"
              >
                <Icon className="size-11 shrink-0 rounded-full border border-veda-border bg-veda-surface-tint p-2.5 text-[#b45309]" />
                <div>
                  <h3 className="font-serif text-xl font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-veda-muted">
                    {desc}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>
      <Section id="included" title="What's Included in" accent="Your Path">
        <div className="flex flex-wrap justify-center gap-5">
          {included.map(([Icon, title, desc]) => (
            <article
              key={title}
              className="flex w-full gap-4 rounded-2xl border border-veda-border p-5 shadow-sm sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
            >
              <Icon className="size-11 shrink-0 rounded-full bg-veda-surface-tint p-2.5 text-[#b45309]" />
              <div>
                <h3 className="font-serif text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-veda-muted">
                  {desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section id="process" title="How Path Is" accent="Performed" tint>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
          {steps.map((step, i) => (
            <li
              key={i}
              className="relative rounded-2xl border border-veda-border bg-white p-3 shadow-sm"
            >
              <img
                loading="lazy"
                alt=""
                src={step.image || STEPS[i]?.image || stepRecitationImg}
                className="aspect-[16/10] w-full rounded-xl object-cover"
              />
              <span className="absolute left-5 top-5 grid size-9 place-items-center rounded-full bg-white text-sm font-bold text-[#b45309]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mx-2 mt-4 font-serif text-xl font-semibold">
                {step.title}
              </h3>
              <p className="m-2 text-sm leading-relaxed text-veda-muted">
                {step.description || step.desc}
              </p>
            </li>
          ))}
        </ol>
      </Section>
      <Section id="visit" title="When" accent="& Where">
        <div className="grid gap-6 md:grid-cols-3">
          {venue.map(([Icon, title, desc, img]) => (
            <article
              key={title}
              className="overflow-hidden rounded-2xl border border-veda-border shadow-sm"
            >
              <img
                src={img}
                alt=""
                loading="lazy"
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="px-6 pb-6">
                <Icon className="relative -mt-6 size-12 rounded-full border-4 border-white bg-veda-primary p-2.5" />
                <h3 className="mt-3 font-serif text-2xl font-semibold">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-veda-muted">{desc}</p>
              </div>
            </article>
          ))}
        </div>
        <a
          href="#path-book"
          className="mx-auto mt-8 block w-fit rounded-full bg-veda-primary px-6 py-3 text-sm font-bold"
        >
          Review booking options &uarr;
        </a>
      </Section>
      <div id="path-questions">
        <PathFaqSection faqs={faqs} landing />
      </div>
    </>
  );
}
const STEPS = [
  {
    step: "1",
    title: "Sankalpa",
    desc: "Personal or family intention is consecrated with name, Gotra, and purpose before beginning.",
    image: stepSankalpImg,
    alt: "Hands holding water, rice grains, and marigold petals for Sankalpa",
  },
  {
    step: "2",
    title: "Pothi Preparation",
    desc: "The Granth, wooden stand, lamp, and traditional offerings are prepared cleanly.",
    image: stepPothiImg,
    alt: "Traditional pothi wrapped in saffron cloth on a carved wooden stand with flowers",
  },
  {
    step: "3",
    title: "Recitation",
    desc: "Trained Vedic scholars chant the chosen text with classical Swara, meter, and steady focus.",
    image: stepRecitationImg,
    alt: "Priest hands holding a traditional pothi page beside a glowing brass diya",
  },
  {
    step: "4",
    title: "Aarti",
    desc: "Concluding prayer and brass lamp Aarti mark the completion of the prescribed chapters.",
    image: stepAartiImg,
    alt: "Lit brass multi-wick aarti lamp held before a softly lit temple sanctum",
  },
  {
    step: "5",
    title: "Prasad & Completion",
    desc: "Prasad tokens and completion updates are shared according to the arrangement.",
    image: stepPrasadImg,
    alt: "Brass thali with traditional temple prasad, raksha sutra thread, and marigold petals",
  },
];
