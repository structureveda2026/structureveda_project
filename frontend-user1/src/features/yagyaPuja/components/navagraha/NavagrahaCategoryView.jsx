import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Compass,
  Sparkles,
  Flame,
  ScrollText,
  Clock,
  Users,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  ChevronRight as BreadcrumbChevron,
  PackageCheck,
  Calendar,
} from "lucide-react";

import navagrahaHeroSacredFireImg from "../../../../assets/images/homa/navagraha-hero-sacred-fire.jpg";
import navagrahaRitualShowcaseImg from "../../../../assets/images/homa/navagraha-ritual-showcase.jpg";
import navagrahaSacredSamagriImg from "../../../../assets/images/homa/navagraha-sacred-samagri.jpg";
import navagrahaMandalaYantraImg from "../../../../assets/images/homa/navagraha-mandala-yantra.jpg";
import cardYagyaFireImg from "../../../../assets/images/library/cards/card-yagya-fire.jpg";

const NAVAGRAHA_FAQS = [
  {
    q: "Why are nine distinct sacred woods (Samidhas) used in Navagraha Homa?",
    a: "In Vedic Shastras, each celestial deity corresponds to a specific botanical Samidha—such as Arka for Surya, Palasha for Chandra, Khadira for Mangala, Apamarga for Budha, Ashvattha for Guru, Audumbara for Shukra, Shami for Shani, Durva for Rahu, and Kusha for Ketu. Offering these prescribed woods into consecrated Agni attracts harmonic planetary vibrations.",
  },
  {
    q: "Can I participate in the Navagraha Homa remotely?",
    a: "Yes. Devotees unable to visit Kashi (Varanasi) in person can participate remotely via a private, high-definition live video stream. Your Gotra, Nakshatra, and Rashi Sankalpa will be recited verbatim before the sacred fire, and energized Prasad will be safely dispatched to your residence.",
  },
  {
    q: "Which astrological details are required for the Sankalpa?",
    a: "To ensure precise cosmic resonance, you will provide the primary Yajman's full name, Gotra, Janma Nakshatra, and Rashi. If your Gotra is unknown, our Acharyas invoke the universal Kashyapa Gotra in accordance with traditional Vedic injunctions.",
  },
  {
    q: "How do I choose between 1, 3, or 5 Havan sessions?",
    a: "A 1-Havan ceremony is completed in a single 3–4 hour morning session, ideal for general planetary peace and birthday blessings. A 3-Havan ceremony extends Ahutis across multiple Sandhyas or 2 days for significant dasha transitions. A 5-Havan anushthan is a grand ritual recommended for pacifying deep doshas or during Sade Sati peaks.",
  },
  {
    q: "Can immediate family members be included in the Sankalpa?",
    a: "Yes. You can add up to 5 family members (spouse, children, parents) during the booking process. Their names and birth stars will be formally joined into the unified family Sankalpa during the Agni invocation.",
  },
  {
    q: "What consecrated Prasad will I receive after the ceremony?",
    a: "Following the Purnahuti, you will receive sanctified Agni Bhasma (sacred Homa ash), a blessed Navagraha coin token, consecrated Akshat (blessed unbroken rice), and energized Raksha Sutra threads dispatched by express post.",
  },
  {
    q: "How many Pandits perform the Navagraha Homa?",
    a: "A standard 1-day single Havan is conducted by 2 initiated Vedic scholars. For 3 or 5 Havan configurations, the Acharya team scales from 3 up to 9 initiated priests specializing in the Navagraha Samhita and Beeja Mantra traditions.",
  },
];

/**
 * NavagrahaCategoryView Component
 * Premium 5-Section Editorial Experience for /yagya-puja/homa/category/navagraha-planetary-homa
 */
export default function NavagrahaCategoryView({
  category,
  service,
  servicesLoading,
  categoryLoading,
}) {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [featuredImgError, setFeaturedImgError] = useState(false);

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? -1 : index);
  };

  // Safe service data resolution
  const startingDakshina =
    service?.formattedPrice ||
    (service?.startingPrice
      ? `₹${Number(service.startingPrice).toLocaleString("en-IN")}`
      : "₹9,500");
  const havanCounts =
    Array.isArray(service?.availableHavanCounts) &&
    service.availableHavanCounts.length > 0
      ? service.availableHavanCounts
      : [1, 3, 5];
  const durationDays =
    Array.isArray(service?.availableDays) && service.availableDays.length > 0
      ? service.availableDays
      : [1, 2];
  const samagriList =
    Array.isArray(service?.samagri) && service.samagri.length > 0
      ? service.samagri
      : [
          { name: "Havan Samagri", status: "Included" },
          { name: "Pure Cow Ghrita", status: "Included" },
          { name: "9 Planetary Sacred Woods", status: "Included" },
          { name: "Navadhanya (9 Grains)", status: "Included" },
          { name: "9 Colored Cloths", status: "Included" },
          { name: "Special Offerings (Planetary Herbs)", status: "Included" },
          { name: "Flowers", status: "Included" },
          { name: "Navagraha Yantra Archana", status: "Optional" },
        ];

  const featuredImageSrc = !featuredImgError
    ? navagrahaRitualShowcaseImg
    : cardYagyaFireImg;

  if (servicesLoading || categoryLoading)
    return (
      <p role="status" className="py-24 text-center">
        Loading ceremonies...
      </p>
    );
  if (!service)
    return (
      <div className="py-24 text-center">
        <p>No ceremonies available for {category?.name}.</p>
        <Link
          className="font-bold text-veda-warning"
          to="/yagya-puja/homa/all-services"
        >
          Browse all Homas
        </Link>
      </div>
    );
  const ceremonyUrl = "/yagya-puja/homa/" + service.slug;
  return (
    <div className="min-h-screen bg-veda-background text-veda-text">
      {/* ── BREADCRUMB NAVIGATION ── */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-veda-border bg-veda-surface-tint px-5 py-3.5 sm:px-8 lg:px-12"
      >
        <div className="mx-auto flex flex-wrap max-w-[1280px] items-center gap-2 text-[12.5px] text-veda-muted">
          <Link
            to="/"
            className="transition hover:text-veda-warning focus:outline-none focus-visible:ring-1 focus-visible:ring-veda-focus"
          >
            Home
          </Link>
          <BreadcrumbChevron size={12} className="text-veda-muted/60" />
          <Link
            to="/yagya-puja"
            className="transition hover:text-veda-warning focus:outline-none focus-visible:ring-1 focus-visible:ring-veda-focus"
          >
            Yagya &amp; Puja
          </Link>
          <BreadcrumbChevron size={12} className="text-veda-muted/60" />
          <Link
            to="/yagya-puja/homa"
            className="transition hover:text-veda-warning focus:outline-none focus-visible:ring-1 focus-visible:ring-veda-focus"
          >
            Homa / Havan
          </Link>
          <BreadcrumbChevron size={12} className="text-veda-muted/60" />
          <span
            aria-current="page"
            className="font-semibold text-veda-warning truncate max-w-[220px] sm:max-w-none"
          >
            Navagraha Planetary Homa
          </span>
        </div>
      </nav>

      {/* ═════════════════════════════════════════════════════════════
          SECTION 1: NAVAGRAHA CATEGORY HERO
      ══════════════════════════════════════════════════════════════ */}
      <header className="relative min-h-[360px] sm:min-h-[400px] lg:min-h-[440px] overflow-hidden bg-[#1C120C] text-white flex items-center">
        {/* Full-width High-Resolution Hero Visual */}
        <div className="absolute inset-0 z-0">
          <img
            src={navagrahaHeroSacredFireImg}
            alt="Navagraha Planetary Homa Sacred Fire Ceremony"
            className="h-full w-full object-cover object-[80%_center] lg:object-[85%_center]"
          />
          {/* Subtle multi-directional gradients preserving daylight on Kund while darkening left text space */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C120C]/95 via-[#231710]/85 via-45% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C120C]/90 via-transparent to-[#1C120C]/40" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="max-w-[720px]">
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-veda-secondary/35 bg-black/50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-veda-secondary backdrop-blur-md shadow-xs">
              <Compass size={13} className="text-veda-primary" />
              <span>VEDIC GRAHA SHANTI • 9 CELESTIAL DEITIES</span>
            </div>

            {/* H1 Heading */}
            <h1 className="mt-4 font-serif text-[34px] font-bold leading-[1.15] tracking-tight text-[#FFFDF9] sm:text-[46px] lg:text-[54px]">
              Navagraha Planetary{" "}
              <span className="text-veda-secondary">Homa</span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-7 text-white/90">
              Explore the nine planetary offerings, compare Havan counts and
              choose a schedule for your Sankalp.
            </p>
            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#featured-ritual"
                className="inline-flex items-center gap-2 rounded-full bg-veda-primary hover:bg-veda-primary-hover px-6 py-3.5 text-[13.5px] font-bold uppercase tracking-wider text-veda-text shadow-lg transition-all duration-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <span>Explore Ceremony</span>
                <ArrowRight size={15} />
              </a>

              <a
                href="#about-navagraha"
                className="inline-flex items-center gap-2 rounded-full border border-veda-border/35 bg-[#24170E]/60 px-6 py-3.5 text-[13.5px] font-semibold text-[#F0E3CE] backdrop-blur-xs transition hover:border-veda-secondary hover:bg-[#24170E]/85 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
              >
                <span>Learn About the Ritual</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* ═════════════════════════════════════════════════════════════
          SECTION 2: ABOUT NAVAGRAHA HOMA (TWO-COLUMN EDITORIAL)
      ══════════════════════════════════════════════════════════════ */}
      <section
        id="featured-ritual"
        className="scroll-mt-44 border-b border-veda-border bg-white px-5 py-12 sm:px-8 lg:px-12"
      >
        <div className="mx-auto max-w-[1280px]">
          <article className="grid items-center gap-7 lg:grid-cols-[.9fr_1.1fr] lg:gap-12">
            <Link
              to={ceremonyUrl}
              className="overflow-hidden rounded-3xl shadow-md"
            >
              <img
                src={featuredImageSrc}
                alt={service.name || "Navagraha Homa"}
                onError={() => setFeaturedImgError(true)}
                className="aspect-video w-full object-cover transition-transform duration-500 motion-safe:hover:scale-105 lg:aspect-[5/4]"
              />
            </Link>
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-veda-warning">
                <Flame size={16} /> {service.homaType || "Vedic fire ceremony"}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                {service.name || "Navagraha Homa"}
              </h2>
              <p className="mt-3 leading-7 text-veda-muted">
                {service.shortDescription || service.description}
              </p>
              <dl className="my-5 grid grid-cols-2 gap-5 border-y border-veda-border py-5">
                {[
                  [Flame, "Havan counts", havanCounts.join(", ")],
                  [
                    Calendar,
                    "Duration",
                    durationDays
                      .map((day) => day + (day === 1 ? " day" : " days"))
                      .join(" / "),
                  ],
                  [Clock, "Daily schedule", service.dailyHours],
                  [
                    Users,
                    "Pandit team",
                    [service.minimumPandits, service.maximumPandits]
                      .filter(Boolean)
                      .join(" ? "),
                  ],
                ].map(
                  ([Icon, label, value]) =>
                    value && (
                      <div key={label}>
                        <dt className="flex items-center gap-2 text-sm text-veda-muted">
                          <Icon size={16} className="text-veda-warning" />
                          {label}
                        </dt>
                        <dd className="mt-1 font-semibold">{value}</dd>
                      </div>
                    ),
                )}
              </dl>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-veda-muted">Starting Dakshina</p>
                  <strong className="font-serif text-3xl">
                    {startingDakshina}
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-5">
                  <Link
                    className="font-semibold text-veda-warning hover:underline"
                    to={ceremonyUrl}
                  >
                    View Details
                  </Link>
                  <Link
                    className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-6 py-3 font-bold hover:bg-veda-secondary"
                    to={ceremonyUrl + "/book"}
                  >
                    Book Homa <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
              {(service.requiredSkills || service.prasad) && (
                <details className="mt-5 text-sm leading-6 text-veda-muted">
                  <summary className="cursor-pointer font-semibold text-veda-warning">
                    Pandit qualifications &amp; Prasad
                  </summary>
                  <p>{service.requiredSkills}</p>
                  <p>{service.prasad}</p>
                </details>
              )}
            </div>
          </article>
        </div>
        <div className="mt-8 text-center">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-veda-primary bg-white px-6 py-3 text-sm font-bold text-veda-warning hover:bg-veda-surface-tint"
            to="/yagya-puja/homa/all-services"
          >
            View All Homa Services &rarr;
          </Link>
        </div>
      </section>
      <section
        id="about-navagraha"
        className="scroll-mt-44 border-b border-veda-border bg-veda-surface-tint px-5 py-12 sm:px-8 sm:py-16 lg:px-12"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 items-center">
            {/* Left Column: Dedicated Navagraha Ritual Visual */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-[24px] border border-veda-border bg-[#241A12] shadow-md">
                <img
                  src={navagrahaMandalaYantraImg}
                  alt="Navagraha Planetary Altar Setup with Sacred Lamps and Mandala"
                  className="w-full aspect-[4/3] lg:aspect-[4/5] object-cover"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-[11.5px] font-semibold text-veda-secondary backdrop-blur-md">
                    <Sparkles size={12} className="text-veda-primary" />
                    Consecrated Planetary Mandala &amp; Agni Sthapana
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Editorial Explanation & 3 Info Cards */}
            <div className="lg:col-span-7">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-veda-warning">
                SACRED CELESTIAL SACRIFICE
              </p>
              <h2 className="mt-2 font-serif text-[28px] font-bold leading-snug text-veda-text sm:text-[34px] lg:text-[38px]">
                The Vedic Science of{" "}
                <span className="text-veda-primary">Navagraha Shanti</span>
              </h2>
              <p className="mt-3.5 text-[14.5px] leading-relaxed text-veda-muted sm:text-[15.5px]">
                In Vedic cosmology, human life is intimately interwoven with the
                nine cosmic energy centers (Navagrahas). When planetary
                alignments create disharmony or during significant dasha
                periods, traditional fire oblations into consecrated Agni pacify
                adverse influences and invoke divine grace.
              </p>

              {/* 3 Compact Information Cards */}
              <div className="mt-5 divide-y divide-veda-border">
                <div className="flex items-start gap-4 py-4">
                  <div className="grid size-11 shrink-0 place-items-center rounded-full border border-veda-border bg-white text-veda-warning">
                    {" "}
                    <Compass size={18} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold">
                      Nine Celestial Deities
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-veda-muted">
                      Invoking Surya, Chandra, Mangala, Budha, Guru, Shukra,
                      Shani, Rahu, and Ketu through prescribed Beeja mantras and
                      Samhita hymns.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4 py-4">
                  <div className="grid size-11 shrink-0 place-items-center rounded-full border border-veda-border bg-white text-veda-warning">
                    {" "}
                    <Flame size={18} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold">
                      Sacred Botanical Woods
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-veda-muted">
                      Offering nine specific botanical woods (Arka, Palasha,
                      Khadira, Apamarga, Ashvattha, Audumbara, Shami, Durva,
                      Kusha) matched to each planetary vibration.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4 py-4">
                  <div className="grid size-11 shrink-0 place-items-center rounded-full border border-veda-border bg-white text-veda-warning">
                    {" "}
                    <ScrollText size={18} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold">
                      Yajman Sankalpa Vidhi
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-veda-muted">
                      Conducted with personalized Gotra, Nakshatra, and Rashi
                      Sankalpa, preliminary Ganapati Pujan, Navagraha Sthapana,
                      Ahuti cadence, and Purnahuti.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════
          SECTION 4: CEREMONY DETAILS AND SACRED INCLUSIONS
      ══════════════════════════════════════════════════════════════ */}
      <section
        id="ceremony-details"
        className="scroll-mt-44 border-b border-veda-border bg-white px-5 py-12 sm:px-8 sm:py-16 lg:px-12"
      >
        <div className="mx-auto max-w-[1280px]">
          {/* Section Header */}
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-veda-warning">
              AUTHENTIC RITUAL SPECIFICATIONS
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-bold text-veda-text sm:text-[34px] lg:text-[38px]">
              Ceremony Details &amp;{" "}
              <span className="text-veda-primary">Sacred Inclusions</span>
            </h2>
            <p className="mx-auto mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-veda-muted">
              Every Navagraha Homa is conducted with pure botanical Samidhas,
              certified Cow Ghrita, and traditional planetary grains according
              to the Rigvedic and Yajurvedic Grihya Sutras.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12 items-start">
            {/* Left Column: Samagri Visual & Key Specifications */}
            <div className="lg:col-span-5 space-y-6">
              <div className="overflow-hidden rounded-[22px] border border-veda-border bg-[#241A12] shadow-sm">
                <img
                  src={navagrahaSacredSamagriImg}
                  alt="Authentic Navagraha Homa Sacred Samagri and Woods"
                  className="w-full aspect-[4/3] object-cover transition-transform duration-700 hover:scale-105"
                  loading="lazy"
                />
                <div className="p-4 bg-veda-surface border-t border-veda-border">
                  <p className="text-[12px] font-semibold text-veda-muted uppercase tracking-wider">
                    Sacred Material Integrity
                  </p>
                  <p className="mt-1 text-[13px] text-veda-text">
                    Pure botanical Samidhas, Navadhanya (9 grains), and Cow
                    Ghrita assembled fresh in Kashi.
                  </p>
                </div>
              </div>

              {/* 2 Micro Cards */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[18px] border border-veda-border bg-veda-surface p-4 shadow-2xs">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-veda-surface-tint border border-veda-border text-veda-warning">
                    <ShieldCheck size={16} />
                  </div>
                  <h4 className="mt-2.5 font-serif text-lg font-bold text-veda-text">
                    Initiated Acharyas
                  </h4>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-veda-muted">
                    Conducted strictly by scholars proficient in Navagraha
                    Suktas and Beeja Mantra swaras.
                  </p>
                </div>

                <div className="rounded-[18px] border border-veda-border bg-veda-surface p-4 shadow-2xs">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-veda-surface-tint border border-veda-border text-veda-warning">
                    <PackageCheck size={16} />
                  </div>
                  <h4 className="mt-2.5 font-serif text-lg font-bold text-veda-text">
                    Dispatched Prasad
                  </h4>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-veda-muted">
                    Sanctified Homa Bhasma, energized coin, and Akshat delivered
                    post-Purnahuti.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Verified Samagri Inclusions Table / List */}
            <div className="lg:col-span-7">
              <div className="rounded-[22px] border border-veda-border bg-veda-surface p-6 sm:p-7 shadow-xs">
                <div className="flex items-center justify-between border-b border-veda-border pb-4">
                  <h3 className="font-serif text-[18px] font-bold text-veda-text">
                    Itemized Sacred Samagri
                  </h3>
                  <span className="text-[11.5px] font-medium text-veda-muted">
                    Verified Shastric Preparation
                  </span>
                </div>

                <div className="mt-4 divide-y divide-veda-border">
                  {samagriList.map((item, idx) => {
                    const itemName =
                      typeof item === "string" ? item : item.name;
                    const itemStatus =
                      typeof item === "string"
                        ? "Included"
                        : item.status || "Included";
                    const isOptional = itemStatus
                      .toLowerCase()
                      .includes("optional");

                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 py-3.5 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2
                            size={16}
                            className={
                              isOptional
                                ? "text-veda-primary-hover"
                                : "text-veda-success"
                            }
                          />
                          <span className="font-medium text-veda-text">
                            {itemName}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                            isOptional
                              ? "border border-veda-border bg-veda-surface-tint text-veda-warning"
                              : "border border-veda-success/25 bg-veda-success/10 text-veda-success"
                          }`}
                        >
                          {itemStatus}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Shastric Clarification Footer */}
                <div className="mt-6 rounded-xl border border-veda-border bg-veda-surface-tint p-4 text-[12px] text-veda-muted leading-relaxed">
                  <strong className="text-veda-text">
                    Shastric Discipline:
                  </strong>{" "}
                  All sacred materials are gathered according to the traditional
                  botanical calendar. Ghee is sourced exclusively from
                  indigenous Desi cows, ensuring purity for the sacrificial
                  flame.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════
          SECTION 5: NAVAGRAHA FAQs AND FINAL CONVERSION CTA
      ══════════════════════════════════════════════════════════════ */}
      <section
        id="navagraha-faqs"
        className="scroll-mt-44 bg-veda-surface-tint px-5 py-12 sm:px-8 sm:py-16 lg:px-12"
      >
        <div className="mx-auto max-w-[1280px]">
          {/* FAQ Section Header */}
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-veda-warning">
              COMMON QUESTIONS
            </p>
            <h2 className="mt-2 font-serif text-[28px] font-bold text-veda-text sm:text-[34px] lg:text-[38px]">
              Frequently Asked{" "}
              <span className="text-veda-primary">Questions</span>
            </h2>
            <p className="mx-auto mt-3 max-w-[580px] text-[14.5px] leading-relaxed text-veda-muted">
              Clarifications on planetary oblations, remote participation, birth
              details, and ceremony execution.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-4xl divide-y divide-veda-border rounded-2xl border border-veda-border bg-white px-5 sm:px-8">
            {NAVAGRAHA_FAQS.map((faq, idx) => (
              <div key={faq.q}>
                <button
                  type="button"
                  aria-expanded={openFaqIndex === idx}
                  onClick={() => toggleFaq(idx)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left font-semibold hover:text-veda-warning"
                >
                  {faq.q}
                  <ChevronDown
                    size={18}
                    className={
                      openFaqIndex === idx
                        ? "shrink-0 rotate-180 text-veda-warning"
                        : "shrink-0 text-veda-warning"
                    }
                  />
                </button>
                {openFaqIndex === idx && (
                  <p className="pb-5 text-[15px] leading-7 text-veda-muted sm:pr-8">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
          {/* ── FINAL CONVERSION CTA BANNER ── */}
          <div className="mt-16 overflow-hidden rounded-[26px] bg-[#241910] text-white shadow-xl relative">
            <img
              src={navagrahaHeroSacredFireImg}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0 bg-[#190d04]/80" />

            <div className="relative z-10 mx-auto max-w-4xl px-6 py-14 sm:px-10 sm:py-16 text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-veda-secondary/30 bg-white/5 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-veda-secondary">
                <Compass size={13} className="text-veda-primary" />
                <span>HARMONIZE YOUR COSMIC SPHERES</span>
              </div>

              <h2 className="mt-5 font-serif text-[30px] font-bold text-[#FAF4E6] sm:text-[42px] leading-tight">
                Arrange Your{" "}
                <span className="text-veda-secondary">Navagraha Homa</span>
              </h2>

              <p className="mx-auto mt-4 max-w-2xl text-[14.5px] font-light leading-relaxed text-[#D1C5B6] sm:text-[16.5px]">
                Select your Havan cadence, formulate your sacred Sankalpa, and
                receive blessings from the nine celestial deities through
                authentic Vedic fire rituals.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to={"/yagya-puja/homa/" + service.slug + "/book"}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-veda-primary hover:bg-veda-primary-hover px-8 py-3.5 text-[13px] font-bold uppercase tracking-wider text-veda-text shadow-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <span>Book Navagraha Homa</span>
                  <ArrowRight size={15} />
                </Link>

                <Link
                  to="/yagya-puja/homa/all"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-veda-border/30 bg-white/10 px-7 py-3.5 text-[13px] font-semibold text-[#F6ECE0] transition hover:bg-white/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                >
                  <span>Explore All Homa Categories</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
