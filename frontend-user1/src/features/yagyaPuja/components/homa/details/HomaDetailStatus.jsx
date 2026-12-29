import { Link } from "react-router-dom";
import { ChevronLeft, Flame, AlertCircle } from "lucide-react";

export default function HomaDetailStatus({ loading, error }) {
  if (loading) {
    return (
      <div className="veda-homa-scope min-h-screen bg-veda-background flex flex-col items-center justify-center p-8">
        <div className="relative mb-4">
          <Flame className="w-12 h-12 text-veda-primary animate-pulse" />
        </div>
        <h3 className="font-serif text-xl font-bold text-veda-text mb-2">
          Loading Sacred Homa Ceremony...
        </h3>
        <p className="text-sm text-veda-muted">
          Consulting Vedic repository and ritual parameters.
        </p>
      </div>
    );
  }
  return (
    <div className="veda-homa-scope min-h-screen bg-veda-background flex flex-col items-center justify-center p-8">
      <div className="bg-veda-surface p-8 rounded-2xl border border-veda-border max-w-md text-center shadow-md">
        <AlertCircle className="w-12 h-12 text-veda-error mx-auto mb-4" />
        <h3 className="font-serif text-xl font-bold text-veda-text mb-2">
          Ceremony Not Found
        </h3>
        <p className="text-sm text-veda-muted mb-6">
          {error || "The requested Vedic Homa ritual could not be found."}
        </p>
        <Link
          to="/yagya-puja/homa"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-veda-primary hover:bg-veda-primary-hover text-veda-text font-semibold text-xs uppercase tracking-wider rounded-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Return to Homa Catalogue</span>
        </Link>
      </div>
    </div>
  );
}
