import { Link } from "react-router-dom";
import vedaLogo from "../../assets/images/brand/veda-logo.png";

import {
  Mail,
  MapPin,
  ChevronRight,
  Flower2,
  Flame,
  Sun,
  BookOpen,
  Sparkles,
  Calendar,
  Layers,
  MessageSquare,
  UserCheck,
  Library,
  Users,
  Headphones,
  HelpCircle,
  ShieldCheck,
  FileText,
  RotateCcw,
  Truck,
} from "lucide-react";
import { COMMUNITY_ENABLED } from "../../features/community/communityConfig";

/* =========================================================
   FOOTER NAVIGATION DATA
========================================================= */

const SACRED_RITUAL_LINKS = [
  { label: "Puja Ceremonies", path: "/yagya-puja/puja", icon: Flower2 },
  { label: "Vedic Yagya", path: "/yagya-puja/yagya", icon: Flame },
  { label: "Japa Anushthana", path: "/yagya-puja/japa", icon: Sun },
  { label: "Shastric Path", path: "/yagya-puja/path", icon: BookOpen },
  { label: "Vedic Homa & Havan", path: "/yagya-puja/homa", icon: Sparkles },
  { label: "Upcoming Community Pujas", path: "/puja/upcoming", icon: Calendar },
  { label: "All Sacred Rituals", path: "/yagya-puja", icon: Layers },
];

const WISDOM_LINKS = [
  {
    label: "Book Consultation",
    path: "/book-consultation",
    icon: MessageSquare,
  },
  { label: "All Astrologers", path: "/astrologers", icon: UserCheck },
  { label: "Veda Library", path: "/library", icon: Library },
  ...(COMMUNITY_ENABLED ? [{ label: "Community", path: "/community", icon: Users }] : []),
];

const TRUST_POLICY_LINKS = [
  { label: "Contact Support", path: "/contact", icon: Headphones },
  { label: "Frequently Asked Questions", path: "/faqs", icon: HelpCircle },
  { label: "Privacy & Data Policy", path: "/privacy", icon: ShieldCheck },
  { label: "Terms & Conditions", path: "/terms", icon: FileText },
  {
    label: "Refund & Cancellation Policy",
    path: "/refund-policy",
    icon: RotateCcw,
  },
  {
    label: "Shipping & Delivery Policy",
    path: "/shipping-policy",
    icon: Truck,
  },
];

/* =========================================================
   VERIFIED SOCIAL MEDIA LINKS
========================================================= */

const VERIFIED_SOCIAL_LINKS = [
  {
    name: "Instagram",
    url: "https://www.instagram.com/vedastructure.official/",
    ariaLabel: "Follow Veda Structure on Instagram",
    svg: (
      <svg
        className="h-[17px] w-[17px] fill-current"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/veda-structure-ba7517355/",
    ariaLabel: "Connect with Veda Structure on LinkedIn",
    svg: (
      <svg
        className="h-[17px] w-[17px] fill-current"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.65 1.65 0 1 0-.02-3.3 1.65 1.65 0 0 0 .02 3.3m1.39 9.74V9.93H5.07v8.57h2.78z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    url: "https://www.facebook.com/vedastructure/",
    ariaLabel: "Follow Veda Structure on Facebook",
    svg: (
      <svg
        className="h-[17px] w-[17px] fill-current"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    url: "https://www.youtube.com/@vedastructure",
    ariaLabel: "Subscribe to Veda Structure on YouTube",
    svg: (
      <svg
        className="h-[17px] w-[17px] fill-current"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M23.498 6.186a2.994 2.994 0 0 0-2.107-2.117C19.531 3.5 12 3.5 12 3.5s-7.531 0-9.391.569A2.994 2.994 0 0 0 .502 6.186C0 8.058 0 12 0 12s0 3.942.502 5.814a2.994 2.994 0 0 0 2.107 2.117C4.469 20.5 12 20.5 12 20.5s7.531 0 9.391-.569a2.994 2.994 0 0 0 2.107-2.117C24 15.942 24 12 24 12s0-3.942-.502-5.814ZM9.6 15.5v-7l6.3 3.5-6.3 3.5Z" />
      </svg>
    ),
  },
];

/* =========================================================
   REUSABLE FOOTER NAVIGATION COLUMN
========================================================= */

const FooterLinkColumn = ({ title, links, ariaLabel }) => {
  return (
    <div className="min-w-0">
      <h3 className="mb-4 flex items-center gap-2 border-b border-veda-border/75 pb-2.5 font-serif text-[14.5px] font-bold uppercase tracking-[0.14em] text-[#8A4B08] sm:text-[15px]">
        <span className="text-[#B77920]" aria-hidden="true">
          ✦
        </span>
        <span>{title}</span>
      </h3>

      <nav aria-label={ariaLabel} className="flex flex-col gap-1.5">
        {links.map((link) => {
          const IconComponent = link.icon;

          return (
            <Link
              key={link.label}
              to={link.path}
              className="group flex min-h-[40px] items-center gap-3 rounded-xl px-1.5 py-1.5 transition-all duration-200 hover:translate-x-1 hover:bg-[#FDF3DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-veda-border bg-[#FDE7B0] text-[#B77920] transition-all duration-200 group-hover:border-veda-primary group-hover:bg-veda-primary group-hover:text-veda-text">
                <IconComponent size={15} strokeWidth={1.9} />
              </span>

              <span className="min-w-0 text-[13.5px] font-medium leading-snug text-veda-text transition-colors duration-200 group-hover:text-[#B77920]">
                {link.label}
              </span>

              <ChevronRight
                size={13}
                className="ml-auto shrink-0 text-[#B77920] opacity-0 -translate-x-1 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
              />
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

/* =========================================================
   MAIN FOOTER
========================================================= */

export default function Footer() {
  return (
    <footer className="overflow-x-hidden border-t border-veda-border bg-veda-surface-tint font-sans text-veda-text">
      {/* MAIN FOOTER CONTENT */}
      <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-12">
        <div className="grid grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 xl:gap-10">
          {/* =====================================================
              COLUMN 1: BRAND & CONTACT
          ====================================================== */}

          <div className="min-w-0 lg:col-span-4">
            {/* Brand Identity */}
            <Link
              to="/"
              className="group flex w-fit items-center gap-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
            >
              <div className="grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full border border-veda-border bg-veda-surface shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:border-[#B77920]">
                <img
                  src={vedaLogo}
                  alt="Veda Structure Emblem"
                  className="h-[46px] w-[46px] rounded-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <span className="block font-serif text-[22px] font-bold leading-tight tracking-tight text-veda-text transition-colors group-hover:text-[#B77920] sm:text-[24px]">
                  VEDA STRUCTURE
                </span>

                <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.25em] text-[#8A4B08]">
                  WISDOM, WORLDWIDE
                </span>
              </div>
            </Link>

            {/* Brand Description */}
            <div className="mt-5 max-w-[380px]">
              <p className="font-serif text-[15px] font-medium leading-relaxed text-veda-muted">
                Preserving the timeless wisdom of Sanatan Dharma through
                authentic Vedic rituals, sacred ceremonies and traditional
                Shastric learning.
              </p>

              <div className="mt-3.5 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8A4B08]">
                <span className="h-px w-8 bg-[#B77920]/45" aria-hidden="true" />
                <span>Rooted in Tradition</span>
              </div>
            </div>

            {/* Contact Information Card */}
            <div className="mt-5 w-full max-w-[390px] rounded-2xl border border-veda-border bg-[#FDF3DF] p-4 sm:p-5 shadow-[0_2px_12px_rgba(43,36,29,0.03)]">
              <p className="mb-3.5 font-serif text-[14.5px] font-bold text-veda-text">
                Connect With Veda Structure
              </p>

              {/* Address */}
              <div className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-veda-border bg-[#FDE7B0] text-[#B77920]">
                  <MapPin size={15} />
                </span>

                <div className="min-w-0 pt-0.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#8A4B08]">
                    Spiritual Sanctum
                  </p>

                  <p className="mt-1 text-[12.5px] leading-relaxed text-veda-muted">
                    Kashi (Varanasi), Uttar Pradesh, India
                  </p>
                </div>
              </div>

              <div className="my-3.5 border-t border-veda-border" />

              {/* Email */}
              <div className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-veda-border bg-[#FDE7B0] text-[#B77920]">
                  <Mail size={15} />
                </span>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#8A4B08]">
                    Email Support
                  </p>

                  <a
                    href="mailto:support@vedastructure.com"
                    className="mt-1 block break-all text-[12.5px] font-semibold text-veda-text underline decoration-[#B77920]/50 underline-offset-2 transition-colors hover:text-[#B77920]"
                  >
                    support@vedastructure.com
                  </a>
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div className="mt-5">
              <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.17em] text-[#8A4B08]">
                <span className="text-[#B77920]" aria-hidden="true">
                  ✦
                </span>
                <span>Follow Our Journey</span>
              </p>

              <div className="flex items-center gap-2.5">
                {VERIFIED_SOCIAL_LINKS.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.ariaLabel}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-veda-border bg-[#FDF3DF] text-veda-text shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-veda-primary hover:bg-veda-primary hover:text-veda-text hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
                  >
                    {soc.svg}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* =====================================================
              COLUMN 2: SACRED RITUALS
          ====================================================== */}

          <div className="min-w-0 lg:col-span-3">
            <FooterLinkColumn
              title="Sacred Rituals"
              links={SACRED_RITUAL_LINKS}
              ariaLabel="Sacred Rituals Navigation"
            />
          </div>

          {/* =====================================================
              COLUMN 3: WISDOM
          ====================================================== */}

          <div className="min-w-0 lg:col-span-2">
            <FooterLinkColumn
              title="Wisdom"
              links={WISDOM_LINKS}
              ariaLabel="Wisdom and Consultations Navigation"
            />
          </div>

          {/* =====================================================
              COLUMN 4: TRUST & POLICIES
          ====================================================== */}

          <div className="min-w-0 lg:col-span-3">
            <FooterLinkColumn
              title="Trust & Policies"
              links={TRUST_POLICY_LINKS}
              ariaLabel="Trust and Legal Policies Navigation"
            />
          </div>
        </div>
      </div>

      {/* =========================================================
          COPYRIGHT BAR
      ========================================================== */}
    </footer>
  );
}