import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Heart,
  Loader2,
  LogIn,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  fetchWishlist,
  removeFromWishlistById,
  selectWishlistItems,
} from "../wishlistSlice";
import {
  getWishlistFallbackImage,
  resolveWishlistItemImage,
} from "../wishlistImageResolver";
import { useToast } from "../../../components/ui/toastContext";

const WishlistCard = ({ item, removing, onRemove }) => {
  const fallbackImg = getWishlistFallbackImage(item);
  const resolvedSrc = resolveWishlistItemImage(item);
  const itemKey = `${item.id}:${resolvedSrc}`;
  const [failedKey, setFailedKey] = useState(null);
  const imgSrc = failedKey === itemKey ? fallbackImg : resolvedSrc;

  return (
    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface shadow-[0_6px_22px_rgba(43,36,29,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-veda-primary hover:shadow-[0_14px_34px_rgba(252,163,18,0.14)]">
      <div>
        {/* Image Frame */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#241a12]">
          <Link to={item.detailUrl} className="block h-full w-full">
            <img
              src={imgSrc}
              alt={item.name}
              onError={() => {
                if (imgSrc !== fallbackImg) {
                  setFailedKey(itemKey);
                }
              }}
              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
          </Link>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a120b]/75 via-[#1a120b]/15 to-transparent" />

          {/* Category Pill */}
          <div className="absolute left-3.5 top-3.5 max-w-[70%]">
            <span className="inline-flex items-center gap-1.5 truncate rounded-full border border-veda-primary/35 bg-[#1c130b]/85 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-veda-secondary backdrop-blur-sm">
              <Sparkles size={10} className="shrink-0 text-veda-primary" />
              <span className="truncate">{item.category}</span>
            </span>
          </div>

          {/* Remove from Wishlist Icon Button */}
          <button
            type="button"
            onClick={() => onRemove(item)}
            disabled={removing}
            aria-label={`Remove ${item.name} from wishlist`}
            title="Remove from Wishlist"
            className="absolute right-3.5 top-3.5 z-10 grid h-9 w-9 place-items-center rounded-full border border-veda-primary/70 bg-veda-surface/95 text-[#DC2626] shadow-sm transition-all hover:scale-105 hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer disabled:opacity-60"
          >
            {removing ? (
              <Loader2 size={15} className="animate-spin text-veda-muted" />
            ) : (
              <Heart size={16} strokeWidth={2.2} className="fill-current" />
            )}
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          <Link to={item.detailUrl} className="block">
            <h2 className="font-serif text-[20px] font-bold leading-snug text-veda-text transition-colors group-hover:text-veda-primary-hover line-clamp-2">
              {item.name}
            </h2>
          </Link>

          {item.shortDescription && (
            <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-veda-muted">
              {item.shortDescription}
            </p>
          )}

          {item.formattedPrice && (
            <div className="mt-3.5 flex items-baseline gap-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-veda-muted">
                Starting From
              </span>
              <span className="font-serif text-[19px] font-bold text-veda-text">
                {item.formattedPrice}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Actions Footer */}
      <div className="border-t border-veda-border/70 bg-veda-surface-tint/55 p-4 sm:px-6 sm:py-4 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <Link
            to={item.detailUrl}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-veda-border bg-veda-surface px-3.5 py-2.5 text-[12px] font-bold text-veda-text transition-colors hover:border-veda-primary hover:text-veda-warning"
          >
            <span>View Details</span>
          </Link>

          <Link
            to={item.bookUrl}
            state={
              item.itemType === "special_puja" && item.subType !== "samskar"
                ? {
                    specialPujaContext: {
                      name: item.name,
                      category: item.category,
                      slug: item.slug,
                    },
                  }
                : undefined
            }
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-veda-primary px-3.5 py-2.5 text-[12px] font-bold text-veda-text shadow-2xs transition-colors hover:bg-veda-primary-hover"
          >
            <span>Book Now</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item)}
          disabled={removing}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-[12px] font-semibold text-veda-muted transition-colors hover:bg-rose-50 hover:text-veda-error cursor-pointer disabled:opacity-60"
        >
          <Trash2 size={13} />
          <span>{removing ? "Removing..." : "Remove from Wishlist"}</span>
        </button>
      </div>
    </article>
  );
};

const WishlistPage = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { showToast } = useToast();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const currentReturnPath = `${location.pathname}${location.search}${location.hash}`;
  const items = useSelector(selectWishlistItems);
  const { isLoading, hasLoaded, error } = useSelector(
    (state) => state.wishlist,
  );
  const [removingIds, setRemovingIds] = useState({});

  useEffect(() => {
    document.title = "My Sacred Wishlist • Veda Structure";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (isAuthenticated && !hasLoaded && !isLoading) {
      dispatch(fetchWishlist());
    }
  }, [dispatch, isAuthenticated, hasLoaded, isLoading]);

  const handleRemove = async (item) => {
    setRemovingIds((prev) => ({ ...prev, [item.id]: true }));
    const res = await dispatch(removeFromWishlistById(item.id));
    setRemovingIds((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });

    if (removeFromWishlistById.fulfilled.match(res)) {
      showToast(`Removed ${item.name} from your wishlist.`);
    } else {
      showToast(res.payload || "Unable to remove item.", "error");
    }
  };

  return (
    <div className="min-h-[75vh] bg-veda-surface-tint px-4 py-10 text-veda-text sm:px-6 sm:py-14 lg:px-10">
      <div className="mx-auto max-w-[1320px]">
        {/* Page Header */}
        <header className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-veda-border pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-veda-warning">
              <Heart size={13} className="fill-current text-veda-primary" />
              <span>SAVED RITUALS</span>
            </div>
            <h1 className="mt-2 font-serif text-[32px] font-bold leading-tight text-veda-text sm:text-[40px]">
              My Sacred Wishlist
            </h1>
            <p className="mt-1.5 text-[14.5px] text-veda-muted">
              {isAuthenticated && user?.fullName
                ? `Saved Vedic pujas and rituals curated for ${user.fullName}.`
                : "Save Pujas, Yagyas, Japa, Path, Homa, and Special Pujas for quick booking."}
            </p>
          </div>

          {isAuthenticated && items.length > 0 && (
            <div className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface px-4 py-2 text-[13px] font-semibold text-veda-text shadow-2xs">
              <Heart size={14} className="fill-[#DC2626] text-[#DC2626]" />
              <span>
                {items.length} {items.length === 1 ? "Saved Ritual" : "Saved Rituals"}
              </span>
            </div>
          )}
        </header>

        {/* State 1: Logged Out */}
        {!isAuthenticated ? (
          <div className="mx-auto max-w-[600px] rounded-[24px] border border-veda-border bg-veda-surface p-8 text-center shadow-xs sm:p-10">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-primary">
              <Heart size={28} strokeWidth={1.8} />
            </div>
            <h2 className="mt-5 font-serif text-[26px] font-bold text-veda-text">
              Sign in to access your Wishlist
            </h2>
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-veda-muted">
              Your saved rituals are linked securely to your Veda Structure account so you can revisit and book them anytime.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/login"
                state={{ from: currentReturnPath }}
                className="inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-sm transition hover:bg-veda-primary-hover"
              >
                <LogIn size={16} />
                <span>Login / Sign Up</span>
              </Link>
              <Link
                to="/yagya-puja"
                className="inline-flex items-center gap-2 rounded-full border border-veda-border bg-veda-surface-tint px-6 py-3 text-[13.5px] font-semibold text-veda-text transition hover:border-veda-primary"
              >
                <span>Explore Rituals</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ) : isLoading && !hasLoaded ? (
          /* State 2: Loading */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-[22px] border border-veda-border bg-veda-surface p-5 shadow-2xs animate-pulse"
              >
                <div className="aspect-[16/10] w-full rounded-xl bg-veda-border/40" />
                <div className="mt-4 h-5 w-3/4 rounded bg-veda-border/50" />
                <div className="mt-2.5 h-4 w-full rounded bg-veda-border/35" />
                <div className="mt-2 h-4 w-2/3 rounded bg-veda-border/35" />
                <div className="mt-6 flex gap-2.5">
                  <div className="h-10 flex-1 rounded-full bg-veda-border/40" />
                  <div className="h-10 flex-1 rounded-full bg-veda-border/50" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          /* State 3: Error */
          <div className="mx-auto max-w-[580px] rounded-[24px] border border-veda-error/30 bg-veda-surface p-8 text-center shadow-xs sm:p-10">
            <AlertCircle size={38} className="mx-auto text-veda-error" />
            <h2 className="mt-4 font-serif text-[24px] font-bold text-veda-text">
              Unable to Load Wishlist
            </h2>
            <p className="mt-2 text-[14px] text-veda-muted">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(fetchWishlist())}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-veda-primary px-7 py-3 text-[13.5px] font-bold text-veda-text shadow-sm transition hover:bg-veda-primary-hover cursor-pointer"
            >
              <RefreshCw size={15} />
              <span>Try Again</span>
            </button>
          </div>
        ) : items.length === 0 ? (
          /* State 4: Empty Wishlist */
          <div className="mx-auto max-w-[600px] rounded-[24px] border border-veda-border bg-veda-surface p-8 text-center shadow-xs sm:p-12">
            <div className="mx-auto grid h-18 w-18 place-items-center rounded-full border border-veda-border bg-veda-surface-tint text-veda-primary">
              <Heart size={30} strokeWidth={1.7} />
            </div>
            <h2 className="mt-5 font-serif text-[26px] font-bold text-veda-text">
              Your wishlist is empty
            </h2>
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-veda-muted">
              You have not saved any sacred rituals yet. Tap the heart icon on any Puja, Yagya, Japa, Path, Homa, or Special Puja to save it here.
            </p>
            <Link
              to="/yagya-puja"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-veda-primary px-8 py-3.5 text-[14px] font-bold text-veda-text shadow-sm transition hover:bg-veda-primary-hover"
            >
              <Sparkles size={16} />
              <span>Explore Rituals</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          /* State 5: Populated Wishlist Grid */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <WishlistCard
                key={item.id}
                item={item}
                removing={Boolean(removingIds[item.id])}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
