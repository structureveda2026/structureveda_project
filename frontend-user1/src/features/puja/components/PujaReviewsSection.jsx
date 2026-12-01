import { useEffect, useState } from "react";
import { Star, User, X } from "lucide-react";
import { DEMO_PUJA_REVIEWS } from "../data/pujaReviewsDemoData";

function ReviewerAvatar({ avatarUrl, name }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!avatarUrl || imgFailed) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e6caa0] bg-[#f8edd8] text-[#9d5b12]">
        <User size={20} />
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={name}
      onError={() => setImgFailed(true)}
      className="h-11 w-11 shrink-0 rounded-full border border-[#e6caa0] object-cover"
      loading="lazy"
    />
  );
}

function StarRow({ rating = 5, size = 14 }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rating
              ? "fill-[#d4872b] text-[#d4872b]"
              : "fill-transparent text-[#d6b8a0]"
          }
        />
      ))}
    </div>
  );
}

function ReviewListItem({ review }) {
  return (
    <article className="flex items-start gap-3.5 py-5 sm:gap-4 sm:py-6">
      <ReviewerAvatar avatarUrl={review.avatarUrl} name={review.name} />

      <div className="min-w-0 flex-1 space-y-1">
        <h3 className="font-serif text-[16px] font-bold leading-snug text-[#2b241d] sm:text-[17px]">
          {review.name}
        </h3>
        <p className="text-[12px] text-[#8a7c6b]">{review.date}</p>
        <div className="pt-0.5">
          <StarRow rating={review.rating} size={14} />
        </div>
        <p className="pt-1.5 text-[14px] leading-relaxed text-[#5e5143] sm:text-[14.5px]">
          {review.comment}
        </p>
      </div>
    </article>
  );
}

const PujaReviewsSection = ({ puja }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const reviews =
    Array.isArray(puja?.reviews) && puja.reviews.length > 0
      ? puja.reviews
      : DEMO_PUJA_REVIEWS;

  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen]);

  const previewReviews = reviews.slice(0, 3);

  return (
    <section
      id="puja-reviews"
      aria-label="User Reviews"
      className="scroll-mt-20 border-b border-[#ead8b8] bg-[#fffaf0] px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20"
    >
      <div className="mx-auto max-w-[880px]">
        {/* Section Header */}
        <div className="mb-6 border-b border-[#ead8b8] pb-5">
          <h2 className="font-serif text-[28px] font-semibold leading-tight text-[#2b241d] sm:text-[34px]">
            User Reviews
          </h2>
          <p className="mt-1.5 text-[14px] text-[#685c4f] sm:text-[15px]">
            Reflections shared by devotees after participating in sacred Kashi
            ceremonies.
          </p>
        </div>

        {/* Vertical Reviews List */}
        <div className="divide-y divide-[#ead8b8]">
          {previewReviews.map((review) => (
            <ReviewListItem key={review.id} review={review} />
          ))}
        </div>

        {/* Centered View More Button */}
        {reviews.length > 3 && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#d6b8a0] bg-[#fffdfa] px-7 py-2.5 text-[13.5px] font-semibold text-[#2b241d] transition-colors hover:border-[#d4872b] hover:bg-[#fbf4e8] hover:text-[#b36c1e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#eab12c]"
            >
              View More
            </button>
          </div>
        )}
      </div>

      {/* All Reviews Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1308]/55 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-reviews-modal-title"
        >
          <div
            className="relative flex max-h-[85vh] w-full max-w-[680px] flex-col overflow-hidden rounded-2xl border border-[#ead8b8] bg-[#fffdfa] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#ead8b8] bg-[#fffaf0] px-5 py-4 sm:px-6">
              <h3
                id="all-reviews-modal-title"
                className="font-serif text-[20px] font-bold text-[#2b241d] sm:text-[22px]"
              >
                User Reviews
              </h3>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close reviews modal"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#ead8b8] bg-white text-[#5e5143] transition hover:border-[#d4872b] hover:text-[#2b241d]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Vertical Reviews List */}
            <div className="divide-y divide-[#ead8b8] overflow-y-auto px-5 sm:px-6">
              {reviews.map((review, idx) => (
                <ReviewListItem key={review.id || idx} review={review} />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PujaReviewsSection;
