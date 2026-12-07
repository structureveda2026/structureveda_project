import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import consultationReducer from "../features/consultation/consultationSlice";
import wishlistReducer from "../features/wishlist/wishlistSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    consultation: consultationReducer,
    wishlist: wishlistReducer,
  },
});
