import { useEffect, useState } from "react";
import { Star, User, X } from "lucide-react";
import { DEMO_PUJA_REVIEWS } from "../data/pujaReviewsDemoData";

function ReviewerAvatar({ avatarUrl, name }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!avatarUrl || imgFailed) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-warning">
        <User size={20} />
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={name}
      onError={() => setImgFailed(true)}
      className="h-11 w-11 shrink-0 rounded-full border border-veda-border object-cover"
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
              ? "fill-[var(--veda-primary)] text-veda-primary"
              : "fill-transparent text-veda-border"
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
        <h3 className="font-serif text-[16px] font-bold leading-snug text-veda-text sm:text-[17px]">
          {review.name}
        </h3>
        <p className="text-[12px] text-veda-muted">{review.date}</p>
        <div className="pt-0.5">
          <StarRow rating={review.rating} size={14} />
        </div>
        <p className="pt-1.5 text-[14px] leading-relaxed text-veda-muted sm:text-[14.5px]">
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
      className="scroll-mt-20 border-b border-veda-border bg-veda-surface px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20"
    >
      <div className="mx-auto max-w-[880px]">
        {/* Section Header */}
        <div className="mb-6 border-b border-veda-border pb-5">
          <h2 className="font-serif text-[28px] font-semibold leading-tight text-veda-text sm:text-[34px]">
            User Reviews
          </h2>
          <p className="mt-1.5 text-[14px] text-veda-muted sm:text-[15px]">
            Reflections shared by devotees after participating in sacred Kashi
            ceremonies.
          </p>
        </div>

        {/* Vertical Reviews List */}
        <div className="divide-y divide-veda-border">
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
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-veda-border bg-veda-surface-tint px-7 py-2.5 text-[13.5px] font-semibold text-veda-text transition-colors hover:border-veda-primary hover:bg-veda-surface hover:text-veda-warning focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus"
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
            className="relative flex max-h-[85vh] w-full max-w-[680px] flex-col overflow-hidden rounded-2xl border border-veda-border bg-veda-surface shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-veda-border bg-veda-surface-tint px-5 py-4 sm:px-6">
              <h3
                id="all-reviews-modal-title"
                className="font-serif text-[20px] font-bold text-veda-text sm:text-[22px]"
              >
                User Reviews
              </h3>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close reviews modal"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-veda-border bg-veda-surface text-veda-muted transition hover:border-veda-primary hover:text-veda-text"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Vertical Reviews List */}
            <div className="divide-y divide-veda-border overflow-y-auto px-5 sm:px-6">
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
