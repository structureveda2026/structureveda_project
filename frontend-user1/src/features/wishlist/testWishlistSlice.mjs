import assert from "assert/strict";

const memoryStorage = new Map();
globalThis.localStorage = {
  getItem: (key) => (memoryStorage.has(key) ? memoryStorage.get(key) : null),
  setItem: (key, value) => memoryStorage.set(key, String(value)),
  removeItem: (key) => memoryStorage.delete(key),
  clear: () => memoryStorage.clear(),
};

globalThis.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
};

const [{ configureStore }, { default: api }, { default: authReducer, forceLogout, logoutUser }, wishlistModule] =
  await Promise.all([
    import("@reduxjs/toolkit"),
    import("../../services/api.js"),
    import("../auth/authSlice.js"),
    import("./wishlistSlice.js"),
  ]);

const {
  default: wishlistReducer,
  fetchWishlist,
  toggleWishlistItem,
  removeFromWishlistById,
  clearWishlist,
  normalizeClientItemType,
  findMatchingWishlistItem,
  selectWishlistItems,
  selectWishlistCount,
} = wishlistModule;

// Stub Axios adapter cleanly in-memory
const originalAdapter = api.defaults.adapter;
const apiCalls = [];
api.defaults.adapter = async (config) => {
  apiCalls.push({ method: config.method, url: config.url, data: config.data });
  const respond = (status, data) => ({
    data,
    status,
    statusText: "OK",
    headers: {},
    config,
  });

  if (config.method === "get" && config.url === "/wishlist") {
    return respond(200, {
      data: [
        {
          id: "w-1",
          itemType: "puja",
          itemId: "puja-1",
          slug: "rudrabhishek-puja",
          name: "Rudrabhishek Puja",
        },
      ],
      count: 1,
    });
  }

  if (config.method === "post" && config.url === "/wishlist") {
    const body = typeof config.data === "string" ? JSON.parse(config.data) : config.data;
    if (body.itemType === "yagya" && body.itemId === "yagya-1") {
      return respond(201, {
        alreadyExists: false,
        data: {
          id: "w-2",
          itemType: "yagya",
          itemId: "yagya-1",
          slug: "mahamrityunjaya-yagya",
          name: "Mahamrityunjaya Yagya",
        },
      });
    }
    if (body.itemType === "puja" && body.itemId === "puja-1") {
      return respond(200, {
        alreadyExists: true,
        data: {
          id: "w-1",
          itemType: "puja",
          itemId: "puja-1",
          slug: "rudrabhishek-puja",
          name: "Rudrabhishek Puja",
        },
      });
    }
  }

  if (config.method === "delete" && config.url.startsWith("/wishlist/")) {
    return respond(200, { message: "Removed" });
  }

  if (config.method === "post" && config.url === "/auth/logout") {
    return respond(200, { message: "Logged out" });
  }

  throw new Error(`Unexpected API call: ${config.method} ${config.url}`);
};

try {
  // 1. Normalization & matcher assertions
  assert.equal(normalizeClientItemType("regular-puja"), "puja");
  assert.equal(normalizeClientItemType("specialPuja"), "special_puja");
  assert.equal(normalizeClientItemType("HOMA"), "homa");

  const sampleList = [{ id: "w-1", itemType: "puja", itemId: "puja-1", slug: "rudrabhishek-puja" }];
  assert.equal(
    findMatchingWishlistItem(sampleList, { itemType: "puja", itemId: "puja-1" })?.id,
    "w-1",
  );
  assert.equal(
    findMatchingWishlistItem(sampleList, { itemType: "regular-puja", slug: "rudrabhishek-puja" })?.id,
    "w-1",
  );

  // 2. Unauthenticated behavior
  const guestStore = configureStore({
    reducer: { auth: authReducer, wishlist: wishlistReducer },
  });
  await guestStore.dispatch(fetchWishlist());
  assert.equal(apiCalls.length, 0, "Guest fetchWishlist must not call backend");
  assert.equal(selectWishlistCount(guestStore.getState()), 0);

  const guestToggle = await guestStore.dispatch(
    toggleWishlistItem({ itemType: "puja", itemId: "puja-1" }),
  );
  assert.equal(guestToggle.meta.requestStatus, "rejected");
  assert.equal(guestToggle.payload, "AUTH_REQUIRED");

  // 3. Authenticated hydration, add, dedup, toggle-remove, removeById, and logout cleanup
  const authedStore = configureStore({
    reducer: { auth: authReducer, wishlist: wishlistReducer },
    preloadedState: {
      auth: {
        user: { id: "u-1", fullName: "Test Devotee", email: "devotee@example.com" },
        accessToken: "mock-jwt-token",
        isLoading: false,
        isAuthenticated: true,
        error: null,
      },
    },
  });

  await authedStore.dispatch(fetchWishlist());
  assert.equal(selectWishlistCount(authedStore.getState()), 1);
  assert.equal(selectWishlistItems(authedStore.getState())[0].name, "Rudrabhishek Puja");

  // Add new item (yagya)
  const addRes = await authedStore.dispatch(
    toggleWishlistItem({ itemType: "yagya", itemId: "yagya-1", slug: "mahamrityunjaya-yagya" }),
  );
  assert.equal(addRes.meta.requestStatus, "fulfilled");
  assert.equal(selectWishlistCount(authedStore.getState()), 2);

  // Toggle existing item removes it
  const removeToggle = await authedStore.dispatch(
    toggleWishlistItem({ itemType: "puja", itemId: "puja-1", slug: "rudrabhishek-puja" }),
  );
  assert.equal(removeToggle.meta.requestStatus, "fulfilled");
  assert.equal(removeToggle.payload.action, "removed");
  assert.equal(selectWishlistCount(authedStore.getState()), 1);

  // Guard duplicate when item already exists in state: toggle off vs server dedup check
  // Re-add via removeFromWishlistById test
  const removeDirect = await authedStore.dispatch(removeFromWishlistById("w-2"));
  assert.equal(removeDirect.meta.requestStatus, "fulfilled");
  assert.equal(selectWishlistCount(authedStore.getState()), 0);

  // Re-hydrate and verify logoutUser clears wishlist state cleanly
  await authedStore.dispatch(fetchWishlist());
  assert.equal(selectWishlistCount(authedStore.getState()), 1);
  await authedStore.dispatch(logoutUser());
  assert.equal(selectWishlistCount(authedStore.getState()), 0);
  assert.equal(authedStore.getState().wishlist.hasLoaded, false);

  // Also check clearWishlist + forceLogout sync
  await authedStore.dispatch(fetchWishlist());
  assert.equal(selectWishlistCount(authedStore.getState()), 1);
  authedStore.dispatch(forceLogout());
  authedStore.dispatch(clearWishlist());
  assert.equal(selectWishlistCount(authedStore.getState()), 0);

  console.log("PASS: Wishlist Redux slice unit & synchronization tests passed.");
} finally {
  api.defaults.adapter = originalAdapter;
}
