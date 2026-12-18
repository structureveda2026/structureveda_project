import { useId } from "react";
import { Link } from "react-router-dom";
import {
  Sparkle,
  Users,
  ScrollText,
  CalendarDays,
  BadgeCheck,
  Sparkles,
  Gift,
  Info,
  ArrowRight,
  MapPin,
} from "lucide-react";
import onlineYagyaKashiImg from "../../../assets/images/yagya/yagya-kashi.webp.png";

const PARTICIPATION_HIGHLIGHTS = [
  {
    label: "Individual, family, or group booking",
    Icon: Users,
  },
  {
    label: "Sankalp details submitted during booking",
    Icon: ScrollText,
  },
  {
    label: "Yagya performed on the specified date or schedule",
    Icon: CalendarDays,
  },
  {
    label: "Booking confirmation",
    Icon: BadgeCheck,
  },
  {
    label: "Completion information, where provided",
    Icon: Sparkles,
  },
  {
    label: "Sacred Prasad delivery, where included or available separately",
    Icon: Gift,
  },
];

const ARCH = "M200 16C158 61 63 46 60 116Q12 136 12 220V505Q12 521 28 521H372Q388 521 388 505V220Q388 136 340 116C337 46 242 61 200 16Z";

function KashiPhoto() {
  const clipId = useId();

  return (
    <figure className="relative mx-auto w-[210px] sm:w-[260px] lg:w-full lg:max-w-[420px]">
      <svg
        viewBox="0 0 400 540"
        className="w-full drop-shadow-[0_8px_12px_rgba(92,58,18,0.14)]"
        role="img"
        aria-label="Vedic priests performing sacred Yagya ceremony on the ghats of Kashi"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={ARCH} />
          </clipPath>
        </defs>
        <path d={ARCH} fill="#FFF8EB" stroke="#DFBE81" strokeWidth="13" strokeDasharray="1 5" strokeLinecap="round" />
        <path d={ARCH} fill="none" stroke="#FFF8EB" strokeWidth="10" />
        <image
          href={onlineYagyaKashiImg}
          width="400"
          height="522"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />
        <path d={ARCH} fill="none" stroke="#C98E2B" strokeWidth="1.6" />
        <path d="M200 16Q191 9 200 2Q209 9 200 16Z" fill="#FFF8EB" stroke="#C98E2B" />
      </svg>
      <figcaption className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-veda-border bg-veda-surface-tint px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#7B4F12] shadow-sm sm:text-[11px]">
        <MapPin size={14} className="text-veda-primary-hover" aria-hidden="true" />
        Performed in Kashi
      </figcaption>
    </figure>
  );
}

export default function YagyaOnlineParticipationSection() {
  return (
    <section
      id="online-yagya-participation"
      className="border-b border-veda-border bg-veda-background px-5 py-8 sm:px-8 lg:px-10 lg:py-10 xl:px-12"
    >
      <div className="mx-auto grid max-w-[1280px] items-center gap-6 lg:grid-cols-[2fr_3fr] lg:gap-10 xl:gap-14">
        <KashiPhoto />

        <div>
          <header className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface-tint/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#8F6518] shadow-sm sm:text-[11px]">
              <Sparkle size={14} className="shrink-0 text-veda-primary-hover" aria-hidden="true" />
              Participate in a Vedic Yagya from Anywhere
              <Sparkle size={14} className="shrink-0 text-veda-primary-hover" aria-hidden="true" />
            </div>

            <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-veda-text sm:text-4xl md:text-[42px] md:leading-[1.15]">
              Online Yagya <span className="text-veda-primary">Participation</span>
            </h2>

            <div className="my-4 flex items-center justify-center gap-2.5 lg:justify-start" aria-hidden="true">
              <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#C98E2B]/70" />
              <span className="size-2 rotate-45 bg-veda-primary" />
              <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#C98E2B]/70" />
            </div>
          </header>

          <div className="space-y-2 text-[14.5px] leading-relaxed text-veda-muted sm:text-[15px]">
            <p>
              Selected Yagya ceremonies performed in Kashi offer online
              participation for devotees living in different cities and
              countries.
            </p>
            <p>
              You can explore the available ceremonies, submit the
              required sankalp information, and participate according to
              the instructions provided for the specific offering.
            </p>
          </div>

          <h3 className="mt-5 text-[11px] font-bold uppercase leading-relaxed tracking-[0.16em] text-[#7B4F12]">
            Depending on the Yagya, participation may include:
          </h3>

          <ul className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {PARTICIPATION_HIGHLIGHTS.map(({ label, Icon }) => (
              <li
                key={label}
                className="flex items-center gap-2.5 rounded-xl border border-veda-border bg-veda-surface-tint/40 px-3 py-2.5 text-[13px] font-semibold leading-snug text-veda-text"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-veda-primary to-[#DE840C] text-white">
                  <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                </span>
                {label}
              </li>
            ))}
          </ul>

          <p className="mt-4 flex items-start gap-2 rounded-lg border border-veda-border bg-veda-surface-tint px-3 py-1.5 text-[12px] leading-5 text-veda-muted">
            <Info size={16} className="mt-0.5 shrink-0 text-[#B6781E]" aria-hidden="true" />
            Please check the individual Yagya page for exact participation details.
          </p>

          <div className="mt-4 flex justify-center lg:justify-start">
            <Link
              to="/yagya-puja/yagya/all"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#DE840C] via-[#FCA312] to-[#DE840C] px-7 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(222,132,12,0.34)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(222,132,12,0.42)] focus:outline-none focus:ring-2 focus:ring-[#FCA312] focus:ring-offset-2"
            >
              <span>Explore Online Yagya</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
