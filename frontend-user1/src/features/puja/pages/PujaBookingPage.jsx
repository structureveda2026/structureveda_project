import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import upcomingPujaService from "../../../services/upcomingPujaService";
import SankalpForm from "../components/SankalpForm";

const PujaBookingPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const packageId = searchParams.get("packageId");

  const [puja, setPuja] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    let isMounted = true;

    const fetchPuja = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await upcomingPujaService.getUpcomingPujaBySlug(slug);
        if (!isMounted) return;
        setPuja(data || null);
      } catch (err) {
        console.error("Error loading booking ceremony:", err);
        if (isMounted) {
          setError("Unable to load ceremony booking details. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPuja();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const selectedPackage =
    puja?.packages?.find((p) => String(p.id) === String(packageId)) || null;

  const backToPackagesUrl = selectedPackage
    ? `/yagya-puja/puja/upcoming/${slug}?packageId=${encodeURIComponent(selectedPackage.id)}#packages`
    : `/yagya-puja/puja/upcoming/${slug}#packages`;

  if (loading) {
    return (
      <div className="min-h-[75vh] bg-veda-surface-tint flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-12 w-12 rounded-full border-4 border-veda-primary/30 border-t-veda-primary animate-spin" />
          <p className="font-serif text-[18px] font-bold text-veda-text">
            Loading Sacred Sankalp Checkout...
          </p>
          <p className="text-[13px] text-veda-muted">
            Preparing your selected participation package
          </p>
        </div>
      </div>
    );
  }

  if (error || !puja) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-veda-surface-tint p-6 text-center">
        <div className="max-w-[520px] rounded-[28px] border border-veda-border bg-veda-surface p-10 shadow-sm">
          <AlertCircle size={44} className="mx-auto mb-3 text-veda-warning" />
          <h2 className="font-serif text-[26px] font-bold text-veda-text">
            {error ? "Unable to Load Ceremony" : "Ceremony Not Found"}
          </h2>
          <p className="mt-2.5 text-[14px] leading-relaxed text-veda-muted">
            {error ||
              "The sacred ritual you are looking for is unavailable or has been rescheduled."}
          </p>
          <Link
            to="/yagya-puja/puja/upcoming"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-veda-primary px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.3)] transition hover:bg-veda-primary-hover"
          >
            Browse Upcoming Pujas
          </Link>
        </div>
      </div>
    );
  }

  if (!packageId || !selectedPackage) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-veda-surface-tint p-6 text-center">
        <div className="max-w-[540px] rounded-[28px] border border-veda-border bg-veda-surface p-8 sm:p-10 shadow-sm">
          <AlertCircle size={42} className="mx-auto mb-3 text-veda-warning" />
          <h1 className="font-serif text-[26px] font-bold text-veda-text">
            Package Not Selected or Unavailable
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-veda-muted">
            {packageId
              ? "The selected participation package could not be matched for this ceremony. Please choose an available package to continue."
              : "Please select a participation package on the ceremony details page before proceeding to checkout."}
          </p>
          <Link
            to={`/yagya-puja/puja/upcoming/${slug}#packages`}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-[0_4px_14px_rgba(252,163,18,0.3)] transition hover:bg-veda-primary-hover"
          >
            <ArrowLeft size={15} />
            <span>Choose a Package</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-veda-surface-tint text-veda-text">
      {/* Compact Top Back Bar */}
      <div className="border-b border-veda-border bg-veda-surface">
        <div className="mx-auto flex max-w-[860px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link
            to={backToPackagesUrl}
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-veda-warning transition hover:text-veda-text"
          >
            <ArrowLeft size={15} />
            <span>Back to {puja.name}</span>
          </Link>
          <span className="hidden text-[12px] font-medium text-veda-muted sm:inline">
            {selectedPackage.name} • {selectedPackage.formattedPrice}
          </span>
        </div>
      </div>

      <SankalpForm
        puja={puja}
        selectedPackage={selectedPackage}
        pujaTitle={puja.name}
        onChangePackage={() => navigate(backToPackagesUrl)}
      />
    </div>
  );
};

export default PujaBookingPage;
