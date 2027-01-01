import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock3 } from "lucide-react";
import { getAstrologerBySlug, isComingSoon } from "../data/astrologers";

/** An astrologer marked "Coming soon" has no bookable profile yet: show that instead of the page or booking form. */
const ComingSoonGate = ({ slug, children }) => {
  const params = useParams();
  const activeSlug = slug || params.slug;
  if (!isComingSoon(activeSlug)) return children;

  return (
    <section className="min-h-[65vh] bg-[#fffaf0] px-5 py-16">
      <div className="mx-auto max-w-[620px] rounded-[24px] border border-[#e4cd9d] bg-[#fffdf9] p-10 text-center">
        <Clock3 className="mx-auto text-[#d49a25]" />
        <h1 className="mt-4 font-serif text-[34px] leading-tight text-[#2b241d]">{getAstrologerBySlug(activeSlug).name}</h1>
        <p className="mt-3 text-[14px] leading-6 text-[#75695c]">
          Consultations are coming soon. Booking is not open yet.
        </p>
        <Link to="/astrologers" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#eab12c] px-5 py-3 text-[12px] font-semibold text-[#2b241d]">
          <ArrowLeft size={15} />
          See available astrologers
        </Link>
      </div>
    </section>
  );
};

export default ComingSoonGate;