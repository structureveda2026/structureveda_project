import { useState, useEffect } from "react";
import {
  useParams,
  useNavigate,
  useSearchParams,
  useLocation,
  Link,
} from "react-router-dom";
import { AlertCircle, ArrowRight, Flame } from "lucide-react";
import upcomingPujaService from "../../../services/upcomingPujaService";
import finalCtaBg from "../../../assets/images/upcoming_puja_hero.jpg";
import PujaHero from "../components/PujaHero";
import PujaAbout from "../components/PujaAbout";
import PujaWhyMatters from "../components/PujaWhyMatters";
import PujaWhatsIncluded from "../components/PujaWhatsIncluded";
import PujaProcedure from "../components/PujaProcedure";
import PujaPackages from "../components/PujaPackages";
import PujaFAQ from "../components/PujaFAQ";
import PujaReviewsSection from "../components/PujaReviewsSection";

const PujaDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const requestedPackageId = searchParams.get("packageId");

  const [puja, setPuja] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPackageId, setSelectedPackageId] = useState(null);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    let isMounted = true;

    const fetchPujaData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await upcomingPujaService.getUpcomingPujaBySlug(slug);
        if (!isMounted) return;

        if (data) {
          setPuja(data);
          const matchedPkg = requestedPackageId
            ? data.packages?.find(
                (p) => String(p.id) === String(requestedPackageId)
              )
            : null;
          const defaultPkg =
            matchedPkg ||
            data.packages?.find((p) => p.isDefault) ||
            data.packages?.[0];
          setSelectedPackageId(defaultPkg ? defaultPkg.id : null);
        } else {
          setPuja(null);
        }
      } catch (err) {
        console.error("Error loading puja details:", err);
        if (isMounted) {
          setError(
            "Unable to load ceremony details. Please check your connection."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPujaData();

    return () => {
      isMounted = false;
    };
  }, [slug, requestedPackageId, location.hash]);

  useEffect(() => {
    if (!loading && puja && location.hash === "#packages") {
      setTimeout(() => {
        const el = document.getElementById("packages");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 60);
    }
  }, [loading, puja, location.hash]);

  const handleScrollToBooking = () => {
    const el = document.getElementById("packages");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectPackage = (packageId) => {
    setSelectedPackageId(packageId);
  };

  const handleProceedToBooking = (packageId) => {
    const targetId = packageId || selectedPackageId;
    const matched = puja?.packages?.find(
      (p) => String(p.id) === String(targetId)
    );
    if (!matched || !puja?.isBookingOpen) return;
    navigate(
      `/yagya-puja/puja/upcoming/${slug}/book?packageId=${encodeURIComponent(
        matched.id
      )}`
    );
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-veda-surface-tint flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-12 w-12 rounded-full border-4 border-veda-primary/30 border-t-veda-primary animate-spin" />
          <p className="font-serif text-[18px] font-bold text-veda-text">
            Loading Sacred Ceremony Details...
          </p>
          <p className="text-[13px] text-veda-muted">
            Connecting with consecrated Vedic schedule
          </p>
        </div>
      </div>
    );
  }

  if (error || !puja) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6 text-center bg-veda-surface-tint">
        <div className="rounded-[24px] border border-veda-border bg-veda-surface p-10 max-w-[520px] shadow-sm">
          <AlertCircle size={42} className="mx-auto text-veda-warning mb-3" />
          <h2 className="font-serif text-[26px] sm:text-[28px] font-bold text-veda-text">
            {error ? "Unable to Load Ceremony" : "Puja Not Found"}
          </h2>
          <p className="mt-2.5 text-[14px] leading-relaxed text-veda-muted">
            {error ||
              "The sacred ritual you are looking for is either unavailable or has been rescheduled."}
          </p>
          <Link
            to="/yagya-puja/puja/upcoming"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-veda-primary px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-sm transition hover:bg-veda-primary-hover"
          >
            Browse Upcoming Pujas
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-veda-surface-tint text-veda-text">
      {/* SECTION 1: Hero Banner */}
      <PujaHero puja={puja} onBookClick={handleScrollToBooking} />

      {/* SECTION 2: About the Puja */}
      <PujaAbout puja={puja} />

      {/* SECTION 3: Why This Puja Matters (Benefits + Spiritual Significance) */}
      <PujaWhyMatters puja={puja} />

      {/* SECTION 4: What's Included */}
      <PujaWhatsIncluded items={puja.whatsIncluded} />

      {/* SECTION 5: How the Puja is Performed */}
      <PujaProcedure steps={puja.procedureSteps} />

      {/* SECTION 6: Select Your Puja Package */}
      <PujaPackages
        packages={puja.packages}
        selectedPackageId={selectedPackageId}
        onSelectPackage={handleSelectPackage}
        onProceed={handleProceedToBooking}
        isBookingOpen={puja.isBookingOpen}
      />

      {/* SECTION 7: FAQs */}
      <PujaFAQ faqs={puja.faqs} />

      {/* SECTION 8: User Reviews (renders only when genuine API reviews exist) */}
      <PujaReviewsSection puja={puja} />

      {/* SECTION 9: Final Booking CTA */}
      <section
        className="relative overflow-hidden px-5 py-16 text-center sm:px-8 sm:py-22"
        style={{
          backgroundImage: `url(${finalCtaBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Warm Dark Overlay for High Text Contrast */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a1109]/82 via-[#21160c]/78 to-[#1a1109]/88"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[740px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-veda-primary/45 bg-[#1c130b]/70 px-3.5 py-1 backdrop-blur-sm">
            <Flame size={13} className="text-veda-primary" />
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-veda-secondary">
              {puja.eyebrow || puja.category}
            </span>
          </div>

          <h2 className="mt-4 font-serif text-[32px] font-semibold leading-tight text-[#fffaf0] sm:text-[42px]">
            Participate in {puja.name}
          </h2>

          <p className="mt-3.5 text-[15.5px] leading-relaxed text-[#ebd9bc]">
            Scheduled on {puja.formattedDate} at{" "}
            {puja.temple || puja.location}. Select your participation package
            above to reserve your Sankalp.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleScrollToBooking}
              className="group inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14.5px] font-bold text-veda-text shadow-[0_10px_28px_rgba(252,163,18,0.34)] transition hover:bg-veda-primary-hover cursor-pointer"
            >
              <span>Book This Puja</span>
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>

            <Link
              to="/yagya-puja/puja/upcoming"
              className="inline-flex items-center gap-2 rounded-full border border-veda-border/60 bg-veda-surface-tint/95 px-7 py-3.5 text-[14px] font-bold text-veda-text transition hover:bg-veda-surface hover:border-veda-primary"
            >
              Explore All Upcoming Pujas
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PujaDetails;
