import { all, primary } from "./catalogueConfig";
import { Link } from "react-router-dom";
import { ArrowRight, UsersRound, Users, User } from "lucide-react";
import Band from "./Band";
import individualPhoto from "../../../../assets/images/path/participate-individual.webp";
import familyPhoto from "../../../../assets/images/path/participate-family.webp";
import groupPhoto from "../../../../assets/images/path/participate-group.webp";
import online from "../../../../assets/images/homa/how-booking-works/step-4-yajman-sankalpa.jpg";

export default function HomaParticipation({ remote }) {
  return (
    <div className="bg-veda-surface-tint">
      <Band title="Individual, Family & Group" accent="Participation" tint>
        <div className="grid gap-6 md:grid-cols-3 md:gap-4 lg:gap-6">
          {[
            [
              User,
              individualPhoto,
              "Individual",
              "Give your name and personal intention for the opening Sankalp.",
            ],
            [
              Users,
              familyPhoto,
              "Family",
              "Add family members when the selected Homa supports family details.",
            ],
            [
              UsersRound,
              groupPhoto,
              "Group",
              "Ask the coordinator whether a shared ceremony is available for your group.",
            ],
          ].map(([Icon, photo, title, text], i) => (
            <Link
              key={title}
              to={i === 2 ? "/contact" : all}
              className="group mx-auto flex w-full max-w-lg flex-col overflow-hidden rounded-[22px] border border-veda-border bg-white text-center shadow-[0_6px_22px_rgba(80,45,12,0.07)] transition duration-300 hover:border-veda-primary hover:shadow-lg focus-visible:ring-2 focus-visible:ring-veda-focus motion-safe:hover:-translate-y-1"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-veda-surface-tint">
                <img
                  src={photo}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover object-[center_40%] transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#321805]/35 via-transparent to-transparent"
                />
              </div>
              <div className="relative mx-auto -mt-7 grid size-14 place-items-center rounded-full border-4 border-white bg-gradient-to-br from-[#fff2cf] to-[#ffd183] text-[#934309] shadow-md">
                <Icon aria-hidden="true" size={24} strokeWidth={1.7} />
              </div>
              <div className="flex flex-1 flex-col px-5 pb-5 pt-3 lg:px-7 lg:pb-6">
                <h3 className="font-serif text-2xl font-bold">{title}</h3>
                <p className="mb-5 mt-2 text-pretty text-[15px] leading-relaxed text-veda-muted">
                  {text}
                </p>
                <span className="mt-auto flex items-center justify-center gap-2 border-t border-veda-border pt-4 text-sm font-bold text-veda-warning">
                  {i === 2 ? "Ask about groups" : "Explore ceremonies"}{" "}
                  <ArrowRight
                    size={16}
                    className="transition-transform motion-safe:group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Band>
      <section className="mx-auto grid max-w-[1376px] items-center gap-9 px-5 py-14 sm:px-8 lg:grid-cols-[2fr_3fr] lg:px-12 ">
        <img
          src={online}
          alt="Preparing the Sankalp for a Homa"
          loading="lazy"
          className="h-72 w-full rounded-3xl object-cover"
        />
        <div>
          <h2 className="font-serif text-4xl font-semibold">
            Online Homa <span className="text-veda-primary">Participation</span>
          </h2>
          <p className="my-5 max-w-2xl leading-8 text-veda-muted">
            Choose a ceremony with remote participation, select an available
            date and submit your Sankalp details during booking. Check the
            chosen service for completion updates. Remote participation does not
            guarantee a live stream.
          </p>
          {remote && (
            <Link to={all + "?mode=remote"} className={primary}>
              Explore Remote Homas <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
