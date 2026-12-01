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
      <div className="min-h-[75vh] bg-[#fffaf0] flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-12 w-12 rounded-full border-4 border-[#eab12c]/30 border-t-[#c77722] animate-spin" />
          <p className="font-serif text-[18px] font-bold text-[#2b241d]">
            Loading Sacred Sankalp Checkout...
          </p>
          <p className="text-[13px] text-[#75695c]">
            Preparing your selected participation package
          </p>
        </div>
      </div>
    );
  }

  if (error || !puja) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#fffaf0] p-6 text-center">
        <div className="max-w-[520px] rounded-[28px] border border-[#ebdcc4] bg-[#fffdfa] p-10 shadow-sm">
          <AlertCircle size={44} className="mx-auto mb-3 text-[#c77722]" />
          <h2 className="font-serif text-[26px] font-bold text-[#2b241d]">
            {error ? "Unable to Load Ceremony" : "Ceremony Not Found"}
          </h2>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#75695c]">
            {error ||
              "The sacred ritual you are looking for is unavailable or has been rescheduled."}
          </p>
          <Link
            to="/yagya-puja/puja/upcoming"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#eab12c] px-7 py-3 text-[13.5px] font-bold text-[#1c1308] shadow-[0_4px_14px_rgba(234,177,44,0.3)] transition hover:bg-[#dda018]"
          >
            Browse Upcoming Pujas
          </Link>
        </div>
      </div>
    );
  }

  if (!packageId || !selectedPackage) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#fffaf0] p-6 text-center">
        <div className="max-w-[540px] rounded-[28px] border border-[#ebdcc4] bg-[#fffdfa] p-8 sm:p-10 shadow-sm">
          <AlertCircle size={42} className="mx-auto mb-3 text-[#c77722]" />
          <h1 className="font-serif text-[26px] font-bold text-[#2b241d]">
            Package Not Selected or Unavailable
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#75695c]">
            {packageId
              ? "The selected participation package could not be matched for this ceremony. Please choose an available package to continue."
              : "Please select a participation package on the ceremony details page before proceeding to checkout."}
          </p>
          <Link
            to={`/yagya-puja/puja/upcoming/${slug}#packages`}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#eab12c] px-7 py-3 text-[13.5px] font-bold text-[#1c1308] shadow-[0_4px_14px_rgba(234,177,44,0.3)] transition hover:bg-[#dda018]"
          >
            <ArrowLeft size={15} />
            <span>Choose a Package</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf0] text-[#2b241d]">
      {/* Compact Top Back Bar */}
      <div className="border-b border-[#ead8b8] bg-[#fffdfa]">
        <div className="mx-auto flex max-w-[860px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link
            to={backToPackagesUrl}
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#8f4a13] transition hover:text-[#2b241d]"
          >
            <ArrowLeft size={15} />
            <span>Back to {puja.name}</span>
          </Link>
          <span className="hidden text-[12px] font-medium text-[#75695c] sm:inline">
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
