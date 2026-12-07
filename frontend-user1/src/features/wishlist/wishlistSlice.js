import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import wishlistService from "./wishlistService";
import { loginUser, signupUser, logoutUser } from "../auth/authSlice";

export const normalizeClientItemType = (rawType) => {
  if (!rawType) return null;
  const cleaned = String(rawType).trim().toLowerCase().replace(/-/g, "_");
  if (cleaned === "puja" || cleaned === "regular_puja") return "puja";
  if (cleaned === "specialpuja") return "special_puja";
  return cleaned;
};

export const findMatchingWishlistItem = (items, { itemType, itemId, slug }) => {
  const normalizedType = normalizeClientItemType(itemType);
  if (!normalizedType || !Array.isArray(items)) return null;

  const targetId = itemId !== undefined && itemId !== null ? String(itemId) : "";
  const targetSlug = slug ? String(slug) : "";

  return (
    items.find((entry) => {
      if (entry.itemType !== normalizedType) return false;
      if (targetId && String(entry.itemId) === targetId) return true;
      if (targetSlug && String(entry.slug) === targetSlug) return true;
      if (targetId && String(entry.slug) === targetId) return true;
      return false;
    }) || null
  );
};

export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchAll",
  async (_, thunkAPI) => {
    const { auth } = thunkAPI.getState();
    if (!auth?.isAuthenticated || !auth?.accessToken) {
      return { data: [], count: 0 };
    }
    try {
      return await wishlistService.getWishlist();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Unable to load wishlist",
      );
    }
  },
);

export const toggleWishlistItem = createAsyncThunk(
  "wishlist/toggleItem",
  async ({ itemType, itemId, slug }, thunkAPI) => {
    const state = thunkAPI.getState();
    if (!state.auth?.isAuthenticated) {
      return thunkAPI.rejectWithValue("AUTH_REQUIRED");
    }

    const normalizedType = normalizeClientItemType(itemType);
    const existing = findMatchingWishlistItem(state.wishlist?.items || [], {
      itemType: normalizedType,
      itemId,
      slug,
    });

    try {
      if (existing) {
        await wishlistService.removeWishlistItem(existing.id);
        return { action: "removed", removedId: existing.id };
      }

      const payloadId = itemId || slug;
      const res = await wishlistService.addWishlistItem({
        itemType: normalizedType,
        itemId: payloadId,
      });

      return {
        action: "added",
        alreadyExists: Boolean(res?.alreadyExists),
        item: res?.data || null,
      };
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Unable to update wishlist",
      );
    }
  },
);

export const removeFromWishlistById = createAsyncThunk(
  "wishlist/removeById",
  async (wishlistItemId, thunkAPI) => {
    try {
      await wishlistService.removeWishlistItem(wishlistItemId);
      return wishlistItemId;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Unable to remove item from wishlist",
      );
    }
  },
);

const initialState = {
  items: [],
  isLoading: false,
  hasLoaded: false,
  pendingKeys: {},
  error: null,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlist: (state) => {
      state.items = [];
      state.isLoading = false;
      state.hasLoaded = false;
      state.pendingKeys = {};
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.isLoading = false;
        state.hasLoaded = true;
        state.items = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Unable to load wishlist";
      })

      .addCase(toggleWishlistItem.pending, (state, action) => {
        const arg = action.meta.arg || {};
        const key = `${normalizeClientItemType(arg.itemType)}:${arg.itemId || arg.slug}`;
        state.pendingKeys[key] = true;
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        const arg = action.meta.arg || {};
        const key = `${normalizeClientItemType(arg.itemType)}:${arg.itemId || arg.slug}`;
        delete state.pendingKeys[key];

        if (action.payload.action === "removed") {
          state.items = state.items.filter(
            (item) => item.id !== action.payload.removedId,
          );
        } else if (action.payload.action === "added" && action.payload.item) {
          const added = action.payload.item;
          const exists = state.items.some(
            (i) =>
              i.id === added.id ||
              (i.itemType === added.itemType &&
                String(i.itemId) === String(added.itemId)),
          );
          if (!exists) {
            state.items = [added, ...state.items];
          }
        }
      })
      .addCase(toggleWishlistItem.rejected, (state, action) => {
        const arg = action.meta.arg || {};
        const key = `${normalizeClientItemType(arg.itemType)}:${arg.itemId || arg.slug}`;
        delete state.pendingKeys[key];
      })

      .addCase(removeFromWishlistById.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      })

      // Keep wishlist synchronized on auth transitions
      .addCase(loginUser.fulfilled, (state) => {
        state.hasLoaded = false;
      })
      .addCase(signupUser.fulfilled, (state) => {
        state.hasLoaded = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.items = [];
        state.hasLoaded = false;
        state.pendingKeys = {};
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.items = [];
        state.hasLoaded = false;
        state.pendingKeys = {};
        state.error = null;
      });
  },
});

export const { clearWishlist } = wishlistSlice.actions;

export const selectWishlistItems = (state) => state.wishlist?.items || [];
export const selectWishlistCount = (state) =>
  Array.isArray(state.wishlist?.items) ? state.wishlist.items.length : 0;

export default wishlistSlice.reducer;
