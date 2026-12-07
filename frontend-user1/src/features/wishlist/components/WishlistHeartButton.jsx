import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  findMatchingWishlistItem,
  normalizeClientItemType,
  selectWishlistItems,
  toggleWishlistItem,
} from "../wishlistSlice";
import { useToast } from "../../../components/ui/toastContext";

const WishlistHeartButton = ({
  itemType,
  itemId,
  slug,
  name,
  className = "",
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const { isAuthenticated } = useSelector((state) => state.auth);
  const wishlistItems = useSelector(selectWishlistItems);
  const pendingKeys = useSelector((state) => state.wishlist?.pendingKeys || {});

  const normalizedType = normalizeClientItemType(itemType);
  const matchedItem = findMatchingWishlistItem(wishlistItems, {
    itemType: normalizedType,
    itemId,
    slug,
  });
  const isSaved = Boolean(matchedItem);

  const pendingKey = `${normalizedType}:${itemId || slug}`;
  const isPending = Boolean(pendingKeys[pendingKey]);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast("Please login to save rituals to your wishlist.", "error");
      navigate("/login", {
        state: {
          from: `${location.pathname}${location.search}${location.hash}`,
        },
      });
      return;
    }

    if (isPending || (!itemId && !slug)) return;

    const result = await dispatch(
      toggleWishlistItem({ itemType: normalizedType, itemId, slug }),
    );

    if (toggleWishlistItem.fulfilled.match(result)) {
      if (result.payload.action === "added") {
        showToast(
          result.payload.alreadyExists
            ? `${name || "Service"} is already in your wishlist.`
            : `Saved ${name || "service"} to wishlist.`,
        );
      } else {
        showToast(`Removed ${name || "service"} from wishlist.`);
      }
    } else if (result.payload === "AUTH_REQUIRED") {
      navigate("/login", {
        state: {
          from: `${location.pathname}${location.search}${location.hash}`,
        },
      });
    } else {
      showToast(result.payload || "Unable to update wishlist.", "error");
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      aria-label={
        isSaved
          ? `Remove ${name || "service"} from wishlist`
          : `Save ${name || "service"} to wishlist`
      }
      aria-pressed={isSaved}
      title={isSaved ? "Remove from Wishlist" : "Save to Wishlist"}
      className={`z-10 grid h-9 w-9 place-items-center rounded-full border backdrop-blur-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-veda-focus cursor-pointer disabled:opacity-60 ${
        isSaved
          ? "border-veda-primary/70 bg-veda-surface/95 text-[#DC2626] shadow-sm hover:scale-105"
          : "border-white/25 bg-[#1c130b]/60 text-white hover:border-veda-primary/70 hover:bg-veda-surface/95 hover:text-[#DC2626] shadow-xs"
      } ${className}`}
    >
      <Heart
        size={16}
        strokeWidth={2.2}
        className={isSaved ? "fill-current" : ""}
      />
    </button>
  );
};

export default WishlistHeartButton;
