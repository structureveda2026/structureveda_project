import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { all, primary } from "./catalogueConfig";
import cta from "../../../../assets/images/homa/shiva-rudra-homa-hero.jpg";
export default function HomaFinalCta({ directory = false }) {
  return (
    <section className="relative isolate bg-[#201109] px-5 py-20 text-center text-white">
      <img
        loading="lazy"
        className="absolute inset-0 -z-10 size-full object-cover opacity-30"
        alt=""
        src={cta}
      />
      <h2 className="mb-7 font-serif text-4xl font-bold">
        Begin Your Sacred{" "}
        <span className="text-veda-primary">Homa in Kashi</span>
      </h2>
      {directory ? (
        <a className={primary} href="#homa-services">
          Browse Ceremonies
        </a>
      ) : (
        <Link className={primary} to={all}>
          Explore Homa Services <ArrowRight size={16} />
        </Link>
      )}
    </section>
  );
}
