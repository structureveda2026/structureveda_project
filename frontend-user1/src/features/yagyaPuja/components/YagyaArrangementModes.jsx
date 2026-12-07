
import { User, Users, HeartHandshake, Globe, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const YAGYA_ALL_URL = "/yagya-puja/yagya/all";

const YagyaArrangementModes = () => {
  const modes = [
    {
      id: "individual",
      title: "Individual",
      tagline: "A personal Sankalpa for your spiritual journey.",
      description:
        "Dedicated to personal spiritual growth, health-related intentions, or important life milestones with an individual Gotra prayer.",
      cta: "Explore Individual Yagya",
      icon: User,
    },
    {
      id: "couple",
      title: "Couple",
      tagline: "A shared Sankalpa for two.",
      description:
        "Arranged jointly for husband and wife, with applicable ritual configurations for mutual harmony, family prosperity, and spiritual alignment.",
      cta: "Explore Couple Yagya",
      icon: HeartHandshake,
    },
    {
      id: "family",
      title: "Family",
      tagline: "A collective prayer for your family.",
      description:
        "Include family members in the Sankalpa wherever supported, with prayers dedicated to children, parents, and multiple generations.",
      cta: "Explore Family Yagya",
      icon: Users,
    },
    {
      id: "remote",
      title: "Remote Devotees",
      tagline: "Participate in a Yagya from anywhere.",
      description:
        "Where supported by the selected service, arrangements can be made without physical presence, with applicable updates and Prasad coordination.",
      cta: "Explore Remote Yagya",
      icon: Globe,
    },
  ];

  return (
    <section className="border-b border-veda-border bg-veda-background px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto max-w-[1280px]">

        {/* Section Header */}
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className="font-serif text-[29px] font-semibold leading-tight text-veda-text sm:text-[36px] lg:text-[42px]">
            A Yagya Can Be Arranged{" "}
            <span className="text-veda-primary-hover">
              Around Your Sankalpa
            </span>
          </h2>

          <p className="mx-auto mt-3 max-w-[650px] text-[14px] leading-relaxed text-veda-muted sm:text-[15px]">
            Choose a participation arrangement that aligns with your
            devotional purpose and the requirements of your selected Yagya.
          </p>
        </div>

        {/* Participation Cards */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-5">
          {modes.map((mode) => {
            const Icon = mode.icon;

            return (
              <article
                key={mode.id}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-veda-border bg-veda-surface p-5 shadow-[0_3px_14px_rgba(43,36,29,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary/70 hover:shadow-[0_14px_30px_rgba(183,121,32,0.10)] sm:p-6"
              >
                {/* Subtle top accent */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-veda-primary to-veda-secondary transition-transform duration-300 group-hover:scale-x-100"
                />

                {/* Icon */}
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-veda-border bg-veda-surface-tint text-veda-primary-hover transition-all duration-300 group-hover:border-veda-primary/50 group-hover:bg-veda-primary group-hover:text-veda-text">
                  <Icon size={21} strokeWidth={1.8} />
                </div>

                {/* Card Content */}
                <div className="mt-5 flex-1">
                  <h3 className="font-serif text-[21px] font-semibold leading-snug text-veda-text transition-colors group-hover:text-veda-primary-hover">
                    {mode.title}
                  </h3>

                  <p className="mt-2 text-[13px] font-semibold leading-relaxed text-veda-warning">
                    {mode.tagline}
                  </p>

                  <p className="mt-3 text-[13px] leading-[1.75] text-veda-muted">
                    {mode.description}
                  </p>
                </div>

                {/* CTA */}
                <div className="mt-6 border-t border-veda-border/70 pt-4">
                  <Link
                    to={YAGYA_ALL_URL}
                    className="group/btn inline-flex min-h-[43px] w-full items-center justify-center gap-2 rounded-full border border-veda-border bg-veda-surface px-3 py-2.5 text-center text-[12px] font-bold text-veda-text transition-all duration-300 hover:border-veda-primary hover:bg-veda-primary hover:text-veda-text focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus focus-visible:ring-offset-2"
                    aria-label={`${mode.cta}, view all Yagya services`}
                  >
                    <span>{mode.cta}</span>
                    <ArrowRight
                      size={14}
                      className="shrink-0 transition-transform duration-300 group-hover/btn:translate-x-1"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default YagyaArrangementModes;
