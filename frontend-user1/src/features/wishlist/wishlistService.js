import api from "../../services/api";

const getWishlist = async () => {
  const response = await api.get("/wishlist");
  return response.data;
};

const addWishlistItem = async ({ itemType, itemId }) => {
  const response = await api.post("/wishlist", { itemType, itemId });
  return response.data;
};

const removeWishlistItem = async (wishlistItemId) => {
  const response = await api.delete(`/wishlist/${wishlistItemId}`);
  return response.data;
};

const wishlistService = {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
};

export default wishlistService;
