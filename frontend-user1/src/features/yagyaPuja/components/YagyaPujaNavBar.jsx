
import { useState, useRef, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Heart,
  UserRound,
  ChevronDown,
  ArrowRight,
  Loader2,
  AlertCircle,
  Menu,
  X,
} from "lucide-react";

import { logoutUser } from "../../auth/authSlice";
import { selectWishlistCount } from "../../wishlist/wishlistSlice";
import { useToast } from "../../../components/ui/toastContext";
import pujaCatalogueService from "../../../services/pujaCatalogueService";
import yagyaCatalogueService from "../../../services/yagyaCatalogueService";
import japaCatalogueService from "../../../services/japaCatalogueService";
import pathCatalogueService from "../../../services/pathCatalogueService";
import homaCatalogueService from "../../../services/homaCatalogueService";
import { SPECIAL_PUJA_CATEGORIES } from "../data/specialPujaData";

import vedaLogo from "../../../assets/images/brand/vedalogo-new-v2.png (1).avif";

/* =========================================================
   NAVIGATION CONFIGURATION
========================================================= */

const RITUAL_NAV_TABS = [
  {
    id: "puja",
    label: "Puja",
    path: "/yagya-puja/puja",
    viewAllLabel: "View All Pujas",
    heading: "PUJA CATEGORIES",
    categoryRoutePrefix: "/yagya-puja/puja/category/",
    countLabel: "Categories",
  },
  {
    id: "yagya",
    label: "Yagya",
    path: "/yagya-puja/yagya",
    viewAllLabel: "View All Yagyas",
    heading: "YAGYA CATEGORIES",
    categoryRoutePrefix: "/yagya-puja/yagya/category/",
    countLabel: "Categories",
  },
  {
    id: "japa",
    label: "Japa | Chanting",
    path: "/yagya-puja/japa",
    viewAllLabel: "View All Japa Services",
    heading: "JAPA CATEGORIES",
    categoryRoutePrefix: "/yagya-puja/japa/category/",
    countLabel: "Categories",
  },
  {
    id: "path",
    label: "Path | Recitation",
    path: "/yagya-puja/path",
    viewAllLabel: "View All Path Services",
    heading: "PATH CATEGORIES",
    categoryRoutePrefix: "/yagya-puja/path/category/",
    countLabel: "Categories",
  },
  {
    id: "homa",
    label: "Homa | Havan",
    path: "/yagya-puja/homa",
    viewAllLabel: "View All Homa Services",
    heading: "HOMA CATEGORIES",
    categoryRoutePrefix: "/yagya-puja/homa/category/",
    countLabel: "Categories",
  },
  {
    id: "kashi",
    label: "Puja in Kashi",
    path: "/yagya-puja/kashi",
    viewAllLabel: "View All Kashi Ceremonies",
    heading: "KASHI PUJA CEREMONIES",
    categoryRoutePrefix: null,
    countLabel: "Ceremonies",
  },
  {
    id: "special-puja",
    label: "Special Puja",
    path: "/yagya-puja/special-puja",
    viewAllLabel: "View All Special Pujas & Samskars",
    heading: "SPECIAL PUJA & SAMSKARS",
    categoryRoutePrefix: "/yagya-puja/special-puja/",
    countLabel: "Categories",
  },
];

/* =========================================================
   NAVBAR TYPOGRAPHY
========================================================= */

const NAV_TEXT =
  "font-sans text-[13px] xl:text-[14px] font-bold uppercase tracking-[0.02em]";

/* =========================================================
   MAIN COMPONENT
========================================================= */

const YagyaPujaNavBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const wishlistCount = useSelector(selectWishlistCount);
  const displayName = user?.fullName || user?.name || user?.email || "Account";
  const currentReturnPath = `${location.pathname}${location.search}${location.hash}`;

  const [openDropdown, setOpenDropdown] = useState(null);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const navContainerRef = useRef(null);
  const accountDropdownRef = useRef(null);
  const dropdownTimeoutRef = useRef(null);
  const loadedRef = useRef(new Set());

  /* =========================================================
     CATEGORY DATA STATE
  ========================================================= */

  const [categoriesData, setCategoriesData] = useState(() => {
    const initial = {};

    RITUAL_NAV_TABS.forEach((tab) => {
      initial[tab.id] = {
        items: [],
        loading: false,
        error: false,
        loaded: false,
      };
    });

    return initial;
  });

  /* =========================================================
     FETCH CATEGORY DATA
  ========================================================= */

  const fetchCategories = useCallback(
    async (ritualId, forceRefresh = false) => {
      switch (ritualId) {
        case "puja": {
          const res =
            await pujaCatalogueService.getPujaCategories(forceRefresh);

          return Array.isArray(res) ? res : [];
        }

        case "yagya": {
          const res =
            await yagyaCatalogueService.getYagyaCategories(forceRefresh);

          return Array.isArray(res) ? res : [];
        }

        case "japa": {
          const res =
            await japaCatalogueService.getJapaCategories(forceRefresh);

          return Array.isArray(res) ? res : [];
        }

        case "path": {
          const res =
            await pathCatalogueService.getPathCategories(forceRefresh);

          return Array.isArray(res) ? res : [];
        }

        case "homa": {
          const res =
            await homaCatalogueService.getHomaCategories(forceRefresh);

          return Array.isArray(res) ? res : [];
        }

        case "kashi": {
          const result =
            await pujaCatalogueService.getPujaServices({
              limit: 100,
            });

          const list = Array.isArray(result?.services)
            ? result.services
            : [];

          const kashiList = list.filter(
            (service) => service.isKashiAvailable !== false
          );

          return kashiList.map((service) => ({
            id: service.id,
            name: service.name,
            slug: service.slug,
            path: `/yagya-puja/puja/${service.slug}`,
          }));
        }

        case "special-puja": {
          return SPECIAL_PUJA_CATEGORIES.map((cat) => ({
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            count: cat.count,
            description: cat.tagline,
            path: cat.path,
          }));
        }

        default:
          return [];
      }
    },
    []
  );

  /* =========================================================
     LOAD CATEGORY DATA
  ========================================================= */

  const loadCategoryData = useCallback(
    async (ritualId, forceRefresh = false) => {
      setCategoriesData((prev) => ({
        ...prev,
        [ritualId]: {
          ...prev[ritualId],
          loading: true,
          error: false,
        },
      }));

      try {
        const data = await fetchCategories(
          ritualId,
          forceRefresh
        );

        const filtered = Array.isArray(data)
          ? data.filter((item) => {
            const name = String(item?.name || "").trim();
            const slug = String(item?.slug || "").trim();
            if (!name) return false;
            if (/^duplicate\s+slug\s+test$/i.test(name)) return false;
            if (/^e2e\b/i.test(name) || /^e2e-/i.test(slug)) return false;
            if (/^test-/i.test(slug) && /\d{10,}$/.test(slug)) return false;
            return true;
          })
          : [];

        setCategoriesData((prev) => ({
          ...prev,
          [ritualId]: {
            items: filtered,
            loading: false,
            error: false,
            loaded: true,
          },
        }));
      } catch (error) {
        console.error(
          `Failed to load ${ritualId} categories:`,
          error
        );

        setCategoriesData((prev) => ({
          ...prev,
          [ritualId]: {
            ...prev[ritualId],
            loading: false,
            error: true,
            loaded: true,
          },
        }));
      }
    },
    [fetchCategories]
  );

  /* =========================================================
     INITIAL CATEGORY PRELOADING
  ========================================================= */

  useEffect(() => {
    RITUAL_NAV_TABS.forEach((tab) => {
      if (!loadedRef.current.has(tab.id)) {
        loadedRef.current.add(tab.id);
        loadCategoryData(tab.id);
      }
    });
  }, [loadCategoryData]);

  /* =========================================================
     SEARCH HANDLER
  ========================================================= */

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (query) {
      navigate(`/shop?q=${encodeURIComponent(query)}`);
    } else {
      navigate("/shop");
    }

    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setIsAccountDropdownOpen(false);
    setIsMobileMenuOpen(false);
    showToast("You have been logged out.");
  };

  /* =========================================================
     ROUTE CHANGE HANDLING
  ========================================================= */

  useEffect(() => {
    setOpenDropdown(null);
    setIsAccountDropdownOpen(false);
    setIsMobileMenuOpen(false);
    setMobileExpanded(null);
  }, [location.pathname]);

  /* =========================================================
     CLICK OUTSIDE AND ESCAPE
  ========================================================= */

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target)
      ) {
        setOpenDropdown(null);
      }
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target)
      ) {
        setIsAccountDropdownOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setIsAccountDropdownOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );

      clearTimeout(dropdownTimeoutRef.current);
    };
  }, []);

  /* =========================================================
     DROPDOWN HANDLERS
  ========================================================= */

  const handleMouseEnterTab = (tabId) => {
    clearTimeout(dropdownTimeoutRef.current);
    setOpenDropdown(tabId);
  };

  const handleMouseLeaveTab = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 220);
  };

  const handleDropdownMouseEnter = () => {
    clearTimeout(dropdownTimeoutRef.current);
  };

  const handleDropdownMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 220);
  };

  const toggleDropdown = (tabId) => {
    const next = openDropdown === tabId ? null : tabId;

    setOpenDropdown(next);

    if (next && !loadedRef.current.has(next)) {
      loadedRef.current.add(next);
      loadCategoryData(next);
    }
  };

  /* =========================================================
     ACTIVE TAB DETECTION
  ========================================================= */

  const getActiveTabId = () => {
    const path = location.pathname;

    if (path.startsWith("/yagya-puja/puja/upcoming")) {
      return null;
    }

    if (path.startsWith("/yagya-puja/special-puja")) {
      return "special-puja";
    }

    if (path.startsWith("/yagya-puja/yagya")) return "yagya";
    if (path.startsWith("/yagya-puja/japa")) return "japa";
    if (path.startsWith("/yagya-puja/path")) return "path";
    if (path.startsWith("/yagya-puja/homa")) return "homa";
    if (path.startsWith("/yagya-puja/kashi")) return "kashi";
    if (path.startsWith("/yagya-puja/puja")) return "puja";

    return null;
  };

  const activeTabId = getActiveTabId();

  /* =========================================================
     GET CATEGORY URL
  ========================================================= */

  const getCategoryUrl = (item, tab) => {
    if (item.path) {
      return item.path;
    }

    if (tab.categoryRoutePrefix) {
      return `${tab.categoryRoutePrefix}${item.slug}`;
    }

    return tab.path;
  };

  /* =========================================================
     RENDER NAVBAR
  ========================================================= */

  return (
    <header
      ref={navContainerRef}
      className="sticky top-0 z-50 w-full bg-[#FFFCF7]/95 backdrop-blur-md border-b border-[#EBDCC2] shadow-[0_2px_14px_rgba(50,35,15,0.05)] font-sans"
      aria-label="Veda Structure Yagya and Puja Navigation"
    >

      {/* =====================================================
          ROW 1: LOGO, SEARCH, WISHLIST AND LOGIN
      ===================================================== */}

      <div className="border-b border-[#EBDCC2]/70">
        <div className="mx-auto flex h-[76px] xl:h-[84px] max-w-[1536px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

          {/* LEFT: BRAND LOGO */}

          <Link
            to="/yagya-puja"
            onClick={() => setIsMobileMenuOpen(false)}
            className="group flex shrink-0 items-center transition-opacity hover:opacity-90"
            aria-label="Veda Structure Home"
          >
            <img
              src={vedaLogo}
              alt="Veda Structure - Yagya and Puja"
              className="h-[52px] w-[190px] sm:h-[58px] sm:w-[220px] xl:h-[62px] xl:w-[240px] object-contain object-left transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>

          {/* CENTER: DESKTOP SEARCH BAR */}

          <div className="hidden md:flex flex-1 max-w-[560px] mx-auto px-3">
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex h-[46px] w-full items-center rounded-full border border-[#EBDCC2] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.03)] transition-all focus-within:border-[#D99426] focus-within:ring-2 focus-within:ring-[#D99426]/10"
            >
              <Search
                size={19}
                strokeWidth={2}
                className="absolute left-4 text-[#8A7C6B]"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for Pujas, Yagyas, Sacred Rituals..."
                className="h-full w-full rounded-full bg-transparent pl-11 pr-4 text-[13px] text-[#2C2217] outline-none placeholder:text-[#A99C8E]"
                aria-label="Search Pujas and Yagyas"
              />

              <button
                type="submit"
                className="mr-1.5 flex h-[34px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#D99426] to-[#C98218] px-4 text-[11px] font-bold uppercase tracking-wider text-[#1A1106] transition-all hover:brightness-105 active:scale-95 cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>

          {/* RIGHT: WISHLIST AND LOGIN */}

          <div className="hidden md:flex shrink-0 items-center gap-3 xl:gap-4">

            {/* WISHLIST */}

            <Link
              to="/yagya-puja/wishlist"
              aria-label={wishlistCount > 0 ? `Wishlist (${wishlistCount} saved)` : "Wishlist"}
              className="relative grid h-[46px] w-[46px] place-items-center rounded-full border border-[#EBDCC2] bg-white text-[#2C2217] transition-all hover:border-[#D99426] hover:bg-[#FAF4E6] hover:text-[#B36A18]"
            >
              <Heart size={20} strokeWidth={2} />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#FCA312] px-1 text-[10px] font-bold leading-none text-[#2B241D] shadow-xs ring-2 ring-[#FFFCF7]">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* ACCOUNT OR LOGIN */}

            {isAuthenticated ? (
              <div className="relative" ref={accountDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsAccountDropdownOpen((prev) => !prev)}
                  aria-expanded={isAccountDropdownOpen}
                  aria-haspopup="true"
                  className="flex h-[46px] items-center gap-2 whitespace-nowrap rounded-full border border-[#EBDCC2] bg-white px-3.5 text-[13px] font-semibold text-[#2C2217] transition-all hover:border-[#D99426] hover:bg-[#FAF4E6] hover:text-[#B36A18] cursor-pointer"
                >
                  <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f5ce6f] to-[#d99426] text-[#1c1308]">
                    <UserRound size={13} strokeWidth={2.2} />
                  </div>
                  <span className="max-w-[130px] truncate">{displayName}</span>
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${
                      isAccountDropdownOpen ? "rotate-180 text-[#B36A18]" : "text-[#8A7C6B]"
                    }`}
                  />
                </button>

                {isAccountDropdownOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-[230px]">
                    <div className="overflow-hidden rounded-2xl border border-[#ebd2a0] bg-[#fffdf9] shadow-[0_16px_40px_rgba(80,60,30,0.14)]">
                      <div className="border-b border-[#ebdcc2] bg-gradient-to-r from-[#fbf3e4] to-[#faf0db] px-4 py-3">
                        <p className="truncate text-[13px] font-bold text-[#241c15]">
                          {displayName}
                        </p>
                        {user?.email && (
                          <p className="mt-0.5 truncate text-[11px] text-[#75695c]">
                            {user.email}
                          </p>
                        )}
                      </div>

                      <div className="p-1.5">
                        <Link
                          to="/yagya-puja/wishlist"
                          onClick={() => setIsAccountDropdownOpen(false)}
                          className="group flex items-center justify-between rounded-xl px-3.5 py-2 text-[13px] font-medium text-[#241c15] transition-colors hover:bg-[#faf4e6] hover:text-[#b36a18]"
                        >
                          <span className="flex items-center gap-2">
                            <Heart size={14} className="text-[#B77920]" />
                            <span>My Wishlist</span>
                          </span>
                          {wishlistCount > 0 && (
                            <span className="rounded-full bg-[#FDE7B0] px-2 py-0.5 text-[11px] font-bold text-[#8A4B08]">
                              {wishlistCount}
                            </span>
                          )}
                        </Link>
                      </div>

                      <div className="border-t border-[#ebdcc2] p-1.5">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full rounded-xl px-3.5 py-2 text-left text-[13px] font-medium text-[#241c15] transition-colors hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                state={{ from: currentReturnPath }}
                className="group flex h-[46px] items-center gap-2 rounded-full border border-[#EBDCC2] bg-white px-4 text-[13px] font-semibold text-[#2C2217] transition-all hover:border-[#D99426] hover:bg-[#FAF4E6] hover:text-[#B36A18]"
              >
                <UserRound
                  size={19}
                  strokeWidth={2}
                  className="transition-colors group-hover:text-[#B36A18]"
                />

                <span>Login</span>
              </Link>
            )}
          </div>

          {/* MOBILE RIGHT ACTIONS */}

          <div className="flex md:hidden items-center gap-2">

            <Link
              to="/yagya-puja/wishlist"
              aria-label={wishlistCount > 0 ? `Wishlist (${wishlistCount} saved)` : "Wishlist"}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-[#EBDCC2] bg-white text-[#2C2217]"
            >
              <Heart size={18} />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#FCA312] px-1 text-[9.5px] font-bold leading-none text-[#2B241D] ring-2 ring-[#FFFCF7]">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label={`Account: ${displayName}`}
                className="flex h-10 max-w-[115px] items-center gap-1.5 rounded-full border border-[#EBDCC2] bg-white px-2.5 text-[12px] font-semibold text-[#2C2217]"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f5ce6f] to-[#d99426] text-[#1c1308]">
                  <UserRound size={12} strokeWidth={2.2} />
                </span>
                <span className="truncate">{displayName}</span>
              </button>
            ) : (
              <Link
                to="/login"
                state={{ from: currentReturnPath }}
                aria-label="Login"
                className="grid h-10 w-10 place-items-center rounded-full border border-[#EBDCC2] bg-white text-[#2C2217]"
              >
                <UserRound size={18} />
              </Link>
            )}

            <button
              type="button"
              onClick={() =>
                setIsMobileMenuOpen(!isMobileMenuOpen)
              }
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="grid h-10 w-10 place-items-center rounded-full border border-[#EBDCC2] bg-white text-[#2C2217] hover:bg-[#FAF4E6]"
            >
              {isMobileMenuOpen ? (
                <X size={19} />
              ) : (
                <Menu size={19} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================
          ROW 2: DESKTOP MAIN NAVIGATION
      ===================================================== */}

      <nav className="relative hidden lg:block bg-[#FFFCF7]">
        <div className="mx-auto max-w-[1536px] px-4 xl:px-6 2xl:px-8">

          <div className="flex h-[52px] items-center justify-center gap-0.5 lg:gap-1.5 xl:gap-2.5 2xl:gap-3">

            {/* UPCOMING PUJA */}

            <Link
              to="/yagya-puja/puja/upcoming"
              className={`flex shrink-0 items-center rounded-full px-2.5 xl:px-3 py-2 whitespace-nowrap ${NAV_TEXT} transition-all duration-200 ${location.pathname.startsWith(
                "/yagya-puja/puja/upcoming"
              )
                ? "bg-[#F8EBD6] text-[#B36A18] shadow-[inset_0_-2px_0_#C77722]"
                : "text-[#3C3125] hover:bg-[#FAF4E6] hover:text-[#B36A18]"
                }`}
            >
              UPCOMING PUJA
            </Link>

            {/* RITUAL NAVIGATION ITEMS */}

            {RITUAL_NAV_TABS.map((tab, tabIndex) => {
              const isActive = activeTabId === tab.id;
              const isOpen = openDropdown === tab.id;
              const tabData = categoriesData[tab.id];
              const items = tabData?.items || [];
              const alignRight = tabIndex >= RITUAL_NAV_TABS.length - 3;
              const gridColsClass =
                items.length <= 5
                  ? "grid-cols-1"
                  : items.length <= 10
                    ? "grid-cols-1 sm:grid-cols-2"
                    : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

              return (
                <div
                  key={tab.id}
                  className={`relative flex shrink-0 items-center rounded-full whitespace-nowrap transition-all duration-200 ${isActive
                    ? "bg-[#F8EBD6] text-[#B36A18] shadow-[inset_0_-2px_0_#C77722]"
                    : isOpen
                      ? "bg-[#FAF2DF] text-[#B36A18]"
                      : "text-[#3C3125] hover:bg-[#FAF4E6] hover:text-[#B36A18]"
                    }`}
                  onMouseEnter={() =>
                    handleMouseEnterTab(tab.id)
                  }
                  onMouseLeave={handleMouseLeaveTab}
                >
                  <Link
                    to={tab.path}
                    onClick={() => setOpenDropdown(null)}
                    className={`py-2 pl-2.5 xl:pl-3 pr-1 ${NAV_TEXT} rounded-l-full`}
                  >
                    {tab.label}
                  </Link>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleDropdown(tab.id);
                    }}
                    className="flex items-center py-2 pl-0.5 pr-2 xl:pr-2.5 cursor-pointer rounded-r-full"
                    aria-label={`Toggle ${tab.label} categories`}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                  >
                    <ChevronDown
                      size={12}
                      strokeWidth={2}
                      className={`transition-transform duration-200 ${isOpen
                        ? "rotate-180 text-[#B36A18]"
                        : "text-[#8A7C6B]"
                        }`}
                    />
                  </button>

                  {/* ===================================================
                      ANCHORED PER-TAB DROPDOWN PANEL
                  =================================================== */}
                  {isOpen && (
                    <div
                      className={`absolute top-full ${alignRight ? "right-0" : "left-0"} pt-1.5 z-50`}
                      onMouseEnter={handleDropdownMouseEnter}
                      onMouseLeave={handleDropdownMouseLeave}
                    >
                      <div className="w-max min-w-[240px] max-w-[min(720px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-[#EBDCC2] bg-white shadow-[0_12px_32px_rgba(48,37,28,0.12)] animate-in fade-in slide-in-from-top-1 duration-150">
                        <div className="p-3">
                          {tabData?.loading ? (
                            <div className="flex items-center justify-center gap-2 px-3 py-3 text-[13px] text-[#75695C]">
                              <Loader2
                                size={15}
                                className="animate-spin text-[#B77920]"
                              />
                              <span>Loading {tab.label}...</span>
                            </div>
                          ) : tabData?.error ? (
                            <div className="flex flex-col items-center gap-1.5 px-4 py-3 text-center">
                              <AlertCircle
                                size={18}
                                className="text-[#B77920]"
                              />
                              <p className="text-[12.5px] text-[#75695C]">
                                Unable to load categories.
                              </p>
                              <button
                                type="button"
                                onClick={() => loadCategoryData(tab.id, true)}
                                className="text-[12px] font-bold text-[#B77920] underline cursor-pointer"
                              >
                                Retry
                              </button>
                            </div>
                          ) : items.length === 0 ? (
                            <div className="px-4 py-3 text-center text-[12.5px] text-[#75695C]">
                              No categories available at this time.
                            </div>
                          ) : (
                            <div className={`grid ${gridColsClass} gap-x-5 gap-y-1.5`}>
                              {items.map((item) => {
                                const itemUrl = getCategoryUrl(item, tab);
                                const isCurrent = location.pathname === itemUrl;

                                return (
                                  <Link
                                    key={item.id || item.slug}
                                    to={itemUrl}
                                    onClick={() => setOpenDropdown(null)}
                                    className={`flex min-w-0 items-center rounded-lg px-3 py-1.5 text-[13px] leading-snug whitespace-normal break-words transition-colors duration-150 ${isCurrent
                                      ? "bg-[#F8F1E6] font-semibold text-[#B36A18]"
                                      : "font-medium text-[#30251C] hover:bg-[#FAF4E6] hover:text-[#B36A18]"
                                      }`}
                                  >
                                    {item.name}
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* =====================================================
          MOBILE SEARCH BAR
      ===================================================== */}

      <div className="md:hidden border-t border-[#EBDCC2]/50 px-4 py-2.5">
        <form
          onSubmit={handleSearchSubmit}
          className="relative flex h-[40px] items-center rounded-full border border-[#EBDCC2] bg-white"
        >
          <Search
            size={16}
            className="absolute left-3.5 text-[#8A7C6B]"
          />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Pujas, Yagyas, Rituals..."
            className="h-full w-full rounded-full bg-transparent pl-10 pr-16 text-[12px] text-[#2C2217] outline-none placeholder:text-[#A99C8E]"
          />

          <button
            type="submit"
            className="absolute right-1 flex h-[32px] items-center rounded-full bg-[#D99426] px-3 text-[10px] font-bold uppercase text-[#1A1106]"
          >
            Search
          </button>
        </form>
      </div>

      {/* =====================================================
          MOBILE / TABLET NAVIGATION MENU
      ===================================================== */}

      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-[#EBDCC2] bg-[#FFFCF7] px-4 py-3 shadow-lg animate-in fade-in slide-in-from-top-1 duration-150">

          <p className="px-2 pb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B36A18]">
            RITUAL DISCIPLINES
          </p>

          <div className="overflow-hidden rounded-xl border border-[#EBDCC2] bg-white divide-y divide-[#EBDCC2]/60">

            {/* UPCOMING PUJA */}

            <Link
              to="/yagya-puja/puja/upcoming"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex min-h-[48px] items-center justify-between px-4 py-3 text-[13px] font-bold uppercase tracking-[0.02em] text-[#30251C] hover:bg-[#FAF4E6]"
            >
              UPCOMING PUJA
              <ArrowRight size={14} className="text-[#8A7C6B]" />
            </Link>

            {/* RITUAL NAVIGATION */}

            {RITUAL_NAV_TABS.map((tab) => {
              const data = categoriesData[tab.id];
              const isExpanded = mobileExpanded === tab.id;
              const isActive = activeTabId === tab.id;

              return (
                <div key={tab.id}>

                  <div className="flex min-h-[48px] items-center justify-between">

                    <Link
                      to={tab.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex flex-1 items-center px-4 py-3 text-[13px] font-bold uppercase tracking-[0.02em] ${isActive
                        ? "text-[#B36A18]"
                        : "text-[#30251C]"
                        }`}
                    >
                      {tab.label}
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        const next = isExpanded ? null : tab.id;

                        setMobileExpanded(next);

                        if (
                          next &&
                          !loadedRef.current.has(next)
                        ) {
                          loadedRef.current.add(next);
                          loadCategoryData(next);
                        }
                      }}
                      className="flex h-[48px] items-center justify-center px-4"
                      aria-label={`Toggle ${tab.label} categories`}
                      aria-expanded={isExpanded}
                    >
                      <ChevronDown
                        size={15}
                        className={`transition-transform duration-200 ${isExpanded
                          ? "rotate-180 text-[#B36A18]"
                          : "text-[#8A7C6B]"
                          }`}
                      />
                    </button>
                  </div>

                  {/* MOBILE CATEGORY LIST */}

                  {isExpanded && (
                    <div className="border-t border-[#EBDCC2]/50 bg-[#FFFAF2] px-4 py-3">

                      {data?.loading ? (
                        <div className="flex items-center gap-2 py-3 text-[12px] text-[#8A7C6B]">
                          <Loader2
                            size={14}
                            className="animate-spin text-[#B77920]"
                          />
                          Loading categories...
                        </div>
                      ) : data?.error ? (
                        <div className="py-2 text-[12px] text-[#75695C]">
                          Unable to load categories.{" "}

                          <button
                            type="button"
                            onClick={() =>
                              loadCategoryData(tab.id, true)
                            }
                            className="font-bold text-[#B36A18] underline"
                          >
                            Retry
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {data.items.map((item) => {
                            const itemUrl = getCategoryUrl(
                              item,
                              tab
                            );

                            const isCurrent =
                              location.pathname === itemUrl;

                            return (
                              <Link
                                key={item.id || item.slug}
                                to={itemUrl}
                                onClick={() =>
                                  setIsMobileMenuOpen(false)
                                }
                                className={`flex min-h-[40px] items-center rounded-lg px-3 py-2 text-[13px] ${isCurrent
                                  ? "bg-[#F8EBD6] font-bold text-[#B36A18]"
                                  : "font-medium text-[#30251C] hover:bg-[#FAF4E6]"
                                  }`}
                              >
                                {item.name}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* MOBILE QUICK LINKS */}

          <div className="mt-3 space-y-2.5">

            <Link
              to="/yagya-puja/wishlist"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#EBDCC2] bg-white px-3 py-3 text-[12px] font-semibold text-[#30251C]"
            >
              <Heart size={15} />
              <span>Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}</span>
            </Link>

            {isAuthenticated ? (
              <div className="space-y-2 rounded-xl border border-[#ebd6ab] bg-[#fbf4e5] p-3">
                <div>
                  <p className="truncate text-[13px] font-bold text-[#241c15]">
                    {displayName}
                  </p>
                  {user?.email && (
                    <p className="mt-0.5 truncate text-[11px] text-[#75695c]">
                      {user.email}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-700 transition cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                state={{ from: currentReturnPath }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-lg border border-[#EBDCC2] bg-white px-3 py-3 text-[12px] font-semibold text-[#30251C]"
              >
                <UserRound size={15} />
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default YagyaPujaNavBar;
