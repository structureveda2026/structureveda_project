import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AppRoutes from "./routes/AppRoutes";
import { LibraryLanguageProvider } from "./library";
import { fetchCurrentUser, forceLogout } from "./features/auth/authSlice";
import { clearWishlist, fetchWishlist } from "./features/wishlist/wishlistSlice";
import { useToast } from "./components/ui/toastContext";

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const { showToast } = useToast();

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      dispatch(fetchCurrentUser());
      dispatch(fetchWishlist());
    }
  }, [dispatch, isAuthenticated, accessToken]);

  useEffect(() => {
    const handleExpired = () => {
      dispatch(forceLogout());
      dispatch(clearWishlist());
      showToast("Your session has expired. Please login again.", "error");
    };

    window.addEventListener("veda:auth-expired", handleExpired);
    return () => window.removeEventListener("veda:auth-expired", handleExpired);
  }, [dispatch, showToast]);

  return (
    <LibraryLanguageProvider>
      <AppRoutes />
    </LibraryLanguageProvider>
  );
}

export default App;

