"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calculator,
  Heart,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  UserStar,
  Wallet,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FaFire, FaRegHeart, FaRegUser } from "react-icons/fa";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { MdOutlineShoppingCart, MdSupportAgent } from "react-icons/md";
import { TbCreditCardRefund } from "react-icons/tb";
import { useDispatch, useSelector } from "react-redux";
import logo from "../../../public/logo/Logo1.png";
import help from "../../../public/logo/help.png";
import seller from "../../../public/logo/seller.png";
import { useGetFavoritesQuery } from "../../../redux/api/favoriteApi";
import {
  clearAddressList,
  clearSelectedAddress,
} from "../../../redux/slices/addressSlice";
import { removeUser } from "../../../redux/slices/authSlices";
import { clearCart } from "../../../redux/slices/cartApi/cartSlices";
import { clearSelectedCartIds } from "../../../redux/slices/checkoutSlice";
import AllCategory from "./AllCategory";

const Nav = ({ session }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(""); // desktop/tablet search
  const [mobileSearchTerm, setMobileSearchTerm] = useState(""); // mobile search
  const [desktopSuggestions, setDesktopSuggestions] = useState([]);
  const [mobileSuggestions, setMobileSuggestions] = useState([]);
  const [desktopSuggestionsLoading, setDesktopSuggestionsLoading] =
    useState(false);
  const [mobileSuggestionsLoading, setMobileSuggestionsLoading] =
    useState(false);
  const [desktopSearchFocused, setDesktopSearchFocused] = useState(false);
  const [mobileSearchFocused, setMobileSearchFocused] = useState(false);
  const cartCount = useSelector((state) => state.cart.count);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();

  const userEmail = session?.user?.email;

  const { data: favoriteData } = useGetFavoritesQuery(
    { userEmail },
    { skip: !userEmail },
  );

  const favoriteCount = favoriteData?.favorites?.length || 0;

  const getSearchSuggestions = async (query) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/products?search=${encodeURIComponent(query)}&limit=6`,
      { cache: "no-store" },
    );

    if (!res.ok) {
      throw new Error("Failed to fetch search suggestions");
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  };

  // if pathname chnage ,mobile menu automatic off
  useEffect(() => {
    setMobileMenuOpen(false);
    setDesktopSuggestions([]);
    setMobileSuggestions([]);
    setDesktopSearchFocused(false);
    setMobileSearchFocused(false);
  }, [pathname]);

  useEffect(() => {
    let isCancelled = false;
    const trimmedQuery = searchTerm.trim();

    if (trimmedQuery.length < 2) {
      setDesktopSuggestions([]);
      setDesktopSuggestionsLoading(false);
      return undefined;
    }

    const timeoutId = setTimeout(async () => {
      setDesktopSuggestionsLoading(true);

      try {
        const suggestions = await getSearchSuggestions(trimmedQuery);
        if (!isCancelled) {
          setDesktopSuggestions(suggestions);
        }
      } catch (error) {
        console.error("Desktop search suggestion error:", error);
        if (!isCancelled) {
          setDesktopSuggestions([]);
        }
      } finally {
        if (!isCancelled) {
          setDesktopSuggestionsLoading(false);
        }
      }
    }, 250);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [searchTerm]);

  useEffect(() => {
    let isCancelled = false;
    const trimmedQuery = mobileSearchTerm.trim();

    if (trimmedQuery.length < 2) {
      setMobileSuggestions([]);
      setMobileSuggestionsLoading(false);
      return undefined;
    }

    const timeoutId = setTimeout(async () => {
      setMobileSuggestionsLoading(true);

      try {
        const suggestions = await getSearchSuggestions(trimmedQuery);
        if (!isCancelled) {
          setMobileSuggestions(suggestions);
        }
      } catch (error) {
        console.error("Mobile search suggestion error:", error);
        if (!isCancelled) {
          setMobileSuggestions([]);
        }
      } finally {
        if (!isCancelled) {
          setMobileSuggestionsLoading(false);
        }
      }
    }, 250);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [mobileSearchTerm]);

  const isActive = (href) => pathname === href;

  const MOBILE_ACCOUNT_ROUTES = {
    user: [
      {
        label: "My Profile",
        path: "/user-dashboard/profile",
        icon: FaRegUser,
      },
      {
        label: "My Orders",
        path: "/user-dashboard/my-orders",
        icon: Package,
      },
      {
        label: "Become a Seller",
        path: "/become-seller",
        icon: UserStar,
      },
    ],

    seller: [
      {
        label: "My Profile",
        path: "/sellerDashboard/profile",
        icon: User,
      },
      {
        label: "Overview",
        path: "/sellerDashboard",
        icon: LayoutDashboard,
      },
      {
        label: "Add Product",
        path: "/sellerDashboard/vendor/add-product",
        icon: Plus,
      },
      {
        label: "My Products",
        path: "/sellerDashboard/vendor/my-product",
        icon: ShoppingBag,
      },
      {
        label: "Orders",
        path: "/sellerDashboard/vendor/orders",
        icon: Package,
      },
      {
        label: "Calculator",
        path: "/sellerDashboard/vendor/calculator",
        icon: Calculator,
      },

      {
        label: "Settings",
        path: "/sellerDashboard/vendor/settings",
        icon: Settings,
      },

      {
        label: "Earning & Wallet",
        path: "/sellerDashboard/vendor/payouts",
        icon: Wallet,
      },
    ],

    admin: [
      {
        label: "Overview",
        path: "/adminDashboard",
        icon: LayoutDashboard,
      },
      {
        label: "Orders",
        path: "/adminDashboard/orders",
        icon: Package,
      },
      {
        label: "Settings",
        path: "/adminDashboard/settings",
        icon: Settings,
      },
    ],
  };

  const handleLogout = () => {
    dispatch(clearCart());
    dispatch(clearSelectedCartIds());
    dispatch(clearSelectedAddress());
    dispatch(clearAddressList());
    localStorage.removeItem("checkoutData");
    localStorage.removeItem("userLocation");
    localStorage.removeItem("selectedAddress");
    dispatch(removeUser());
    signOut({ callbackUrl: `${window.location.origin}/login` });
  };

  const clearSearchSuggestionState = () => {
    setDesktopSuggestions([]);
    setMobileSuggestions([]);
    setDesktopSearchFocused(false);
    setMobileSearchFocused(false);
  };

  const goToSearchResults = (query, isMobile = false) => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) return;

    clearSearchSuggestionState();

    if (isMobile) {
      setMobileMenuOpen(false);
    }

    router.push(`/products?search=${encodeURIComponent(trimmedQuery)}`);
  };

  const goToSuggestedProduct = (productId, isMobile = false) => {
    clearSearchSuggestionState();

    if (isMobile) {
      setMobileMenuOpen(false);
    }

    router.push(`/products/${productId}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    goToSearchResults(searchTerm);
  };

  const handleMobileSearchSubmit = (e) => {
    e.preventDefault();
    goToSearchResults(mobileSearchTerm, true);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuOpen(false);
  };

  const handlePrivateNav = (path) => {
    if (!session) {
      router.push(`/login?callbackUrl=${path}`);
    } else {
      router.push(path);
    }
  };

  const renderSuggestionPanel = ({
    query,
    suggestions,
    loading,
    isMobile = false,
  }) => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
      return null;
    }

    return (
      <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-80 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="border-b border-slate-100 px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
          Product Suggestions
        </div>

        {loading ? (
          <div className="px-4 py-4 text-sm text-slate-500">
            Loading suggestions...
          </div>
        ) : suggestions.length ? (
          <div className="max-h-80 overflow-y-auto">
            {suggestions.map((product) => (
              <button
                key={product._id}
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                  goToSuggestedProduct(product._id, isMobile);
                }}
                className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {product.name}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {product.brand || product.category || "View product"}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-medium text-[#FF4647]">
                  View
                </span>
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onMouseDown={(event) => {
              event.preventDefault();
              goToSearchResults(trimmedQuery, isMobile);
            }}
            className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-slate-50"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Search for "{trimmedQuery}"
              </p>
              <p className="mt-1 text-xs text-slate-500">
                No exact product suggestions found.
              </p>
            </div>
            <Search className="h-4 w-4 shrink-0 text-[#FF4647]" />
          </button>
        )}
      </div>
    );
  };

  // mobile button
  const MobileNavItem = ({
    children,
    onClick,
    isActive,
    disabled,
    className = "",
  }) => {
    return (
      <motion.button
        whileTap={{ scale: 0.95 }}
        whileHover={{ x: 3 }}
        onClick={onClick}
        disabled={disabled}
        className={`relative overflow-hidden flex items-center gap-3 py-2 px-2 w-full rounded-md transition-all
      ${isActive ? "bg-[#FF4647]/10 font-bold" : "font-medium"}
      ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "cursor-pointer hover:bg-gray-100 active:bg-[#FF4647]/20"
      }
      ${className}`}
      >
        {/* Click ripple */}
        <motion.span
          initial={{ opacity: 0 }}
          whileTap={{ opacity: 0.15 }}
          className="absolute inset-0 bg-[#FF4647] rounded-md"
        />

        {children}
      </motion.button>
    );
  };

  return (
    <div
      className={`w-full sticky top-0 z-50 shadow-sm ${
        pathname.startsWith("/products/") && pathname.split("/").length === 3
          ? "hidden lg:block"
          : ""
      }`}
    >
      {/* ========== TOP BAR ========== */}
      <div className="bg-primary text-white shadow-sm ">
        <div className=" max-w-[1370px] mx-auto px-4 py-2 md:py-2">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-0"
              onClick={handleMobileMenuClose}
            >
              <div className="relative w-30 h-8 md:w-30 md:h-10 lg:w-36 lg:h-12 -ml-3.5 shrink-0">
                <Image
                  src={logo}
                  alt="Bazarica Logo"
                  fill
                  priority
                  sizes="(min-width: 1024px) 250px, (min-width: 768px) 145px, 80px"
                  className="object-cover"
                />
              </div>
            </Link>

            {/* ===== Desktop / Tablet Search ===== */}
            <div className="flex-1 max-w-xl hidden md:flex">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <Input
                  placeholder="Search for product,brand and more...."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setDesktopSearchFocused(true)}
                  onBlur={() => {
                    setTimeout(() => {
                      setDesktopSearchFocused(false);
                    }, 120);
                  }}
                  className="
                    h-9
                    focus-visible:ring-2 focus-visible:ring-white
                    w-full
                    bg-[#FF4647]
                    text-white
                    placeholder:text-white/70
                    border border-white
                    rounded-full
                    pr-14
                  "
                />

                <Button
                  type="submit"
                  size="md"
                  className="
                    absolute right-0 top-0
                    h-9
                    w-10
                    bg-white
                    text-[#FF4647]
                    rounded-full rounded-l-none
                    flex items-center justify-center
                    hover:bg-[#f7dfdf] hover:text-[#FF4647]
                  "
                >
                  <Search className="w-5 h-5" />
                </Button>

                {desktopSearchFocused &&
                  renderSuggestionPanel({
                    query: searchTerm,
                    suggestions: desktopSuggestions,
                    loading: desktopSuggestionsLoading,
                  })}
              </form>
            </div>

            {/* ===== Desktop Right Section ===== */}
            <div className="hidden lg:flex items-center gap-6">
              {session?.user?.role !== "seller" && (
                <div className="flex items-center gap-6">
                  {/* ডেস্কটপ উইশলিস্ট বাটন */}
                  <button
                    onClick={() =>
                      handlePrivateNav("/user-dashboard/my-favorites")
                    }
                    className="flex flex-col items-center transition-colors font-bold relative"
                  >
                    <FaRegHeart className="w-5 h-5 " />
                    <span className="text-xs font-normal">Wishlist</span>

                    {/* favorite count badge*/}
                    {favoriteCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-white text-red-500 text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold border border-red-500 shadow-sm">
                        {favoriteCount}
                      </span>
                    )}
                  </button>

                  {/*............. Cart (Integrated) ................*/}

                  <button
                    onClick={() => handlePrivateNav("/user-dashboard/my-cart")}
                    className="flex flex-col items-center transition-colors font-bold relative"
                  >
                    <MdOutlineShoppingCart className="w-5 h-5" />
                    <span className="text-xs font-normal">Cart</span>
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-2.5 bg-white text-red-500 border border-red-500 text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold shadow-sm">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </div>
              )}

              {session ? (
                <div className="flex items-center gap-3 pl-6 border-l border-gray-700">
                  {session.user.role === "seller" && (
                    <Link
                      href="/sellerDashboard"
                      className="flex items-center gap-2 transition-colors"
                    >
                      <LayoutDashboard className="w-5 h-5" />
                      <span className="text-sm font-medium">Vendor</span>
                    </Link>
                  )}
                  {session.user.role === "user" && (
                    <Link
                      href="/user-dashboard"
                      className="flex items-center gap-2 transition-colors"
                    >
                      <LayoutDashboard className="w-5 h-5" />
                      <span className="text-sm font-medium">Dashboard</span>
                    </Link>
                  )}
                  {session.user.role === "admin" && (
                    <Link
                      href="/adminDashboard"
                      className="flex items-center gap-2 transition-colors"
                    >
                      <LayoutDashboard className="w-5 h-5" />
                      <span className="text-sm font-medium">Admin</span>
                    </Link>
                  )}

                  <span className="text-gray-600">|</span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-6 h-6" />
                    <span className="text-sm font-medium">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center">
                  <Link
                    href="/login"
                    className="flex items-center gap-2 transition-colors"
                  >
                    <FaRegUser className="h-6 w-6" />
                    <span className="text-sm font-medium">Login</span>
                  </Link>
                </div>
              )}
            </div>

            {/*................. Mobile Favorite ........*/}
            <div className="flex items-center gap-2 lg:hidden">
              {/* ❤️ Favorite Button: শুধুমাত্র সেলার না হলে দেখাবে */}
              {/* ❤️ Mobile Favorite Button */}
              {session?.user?.role !== "seller" && (
                <button
                  onClick={() => router.push("/user-dashboard/my-favorites")}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors flex flex-col items-center relative" // relative যোগ করুন
                >
                  <Heart className="w-5 h-5 text-white" fill="currentColor" />
                  <span className="text-[10px] text-white">Wishlist</span>

                  {/* মোবাইল কাউন্ট ব্যাজ */}
                  {favoriteCount > 0 && (
                    <span className="absolute top-1 right-1 bg-white text-red-500 text-[9px] rounded-full w-3.5 h-3.5 flex items-center justify-center font-bold">
                      {favoriteCount}
                    </span>
                  )}
                </button>
              )}

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className=" hover:bg-gray-800 rounded-lg transition-colors"
              >
                {mobileMenuOpen ? (
                  <X className="w-7 h-7 text-white" />
                ) : (
                  <Menu className="w-7 h-7 text-white" />
                )}
              </button>
            </div>
          </div>

          {/* ===== Mobile Search ===== */}
          <div className="md:hidden mt-1 px-2">
            <form
              onSubmit={handleMobileSearchSubmit}
              className="relative w-full"
            >
              <Input
                placeholder="Search products..."
                value={mobileSearchTerm}
                onChange={(e) => setMobileSearchTerm(e.target.value)}
                onFocus={() => setMobileSearchFocused(true)}
                onBlur={() => {
                  setTimeout(() => {
                    setMobileSearchFocused(false);
                  }, 120);
                }}
                className="h-9 pr-12 bg-white/70 text-[#FF4647] rounded-full border border-gray-200 focus-visible:ring-2 focus-visible:ring-[#FF4647]"
              />

              <button
                type="submit"
                className="absolute right-2 top-1 h-7 w-7 flex items-center justify-center "
              >
                <Search className="w-5 h-5 text-gray-600" />
              </button>

              {mobileSearchFocused &&
                renderSuggestionPanel({
                  query: mobileSearchTerm,
                  suggestions: mobileSuggestions,
                  loading: mobileSuggestionsLoading,
                  isMobile: true,
                })}
            </form>
          </div>
        </div>
      </div>

      {/* ========== BOTTOM BAR (Desktop) ========== */}
      {session?.user?.role !== "seller" && (
        <div className="bg-white hidden lg:block text-[#FF4647]">
          <div className="max-w-[1370px] mx-auto px-4 py-0.5">
            <div className="flex items-center justify-between">
              <AllCategory />
              <nav className="flex items-center gap-8">
                {/* ===============Product============== */}
                <Link
                  href="/products"
                  className={`flex items-center gap-1 py-2 transition-colors text-sm hover:underline font-medium ${
                    isActive("/products") ? "font-bold underline" : ""
                  }`}
                >
                  Products
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all group-hover:w-full"></span>
                </Link>
                {/* ================special offer================= */}
                <Link
                  href="/special-offers"
                  className={`flex items-center gap-1 py-2 transition-colors text-sm hover:underline font-medium ${
                    isActive("/special-offers") ? "font-bold underline" : ""
                  }`}
                >
                  <span className="animate-pulse">
                    <FaFire />
                  </span>
                  Special Offers
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all group-hover:w-full"></span>
                </Link>
                {/* =======================pre order-=============== */}
                {/* <Link
                href="/pre-order"
                className={`flex items-center gap-1 py-2 transition-colors text-sm hover:underline font-medium ${
                isActive("/pre-order") ? "font-bold underline" : ""
                 }`}
              >
                Pre Order
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all group-hover:w-full"></span>
              </Link> */}

                <Link
                  href="/shop"
                  className={`flex items-center gap-1 py-2 transition-colors text-sm hover:underline font-medium ${
                    isActive("/shop") ? "font-bold underline" : ""
                  }`}
                >
                  Shops
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all group-hover:w-full"></span>
                </Link>
              </nav>

              <div className="gap-4 flex justify-between">
                {session?.user?.role !== "seller" && (
                  <Link
                    href="/become-seller"
                    className="relative group flex items-center gap-1"
                  >
                    <Image
                      src={seller}
                      alt="Become a Seller"
                      width={16}
                      height={16}
                      className="object-contain"
                    />
                    <span
                      className={`text-sm font-medium ${
                        isActive("/become-seller")
                          ? "font-extrabold underline"
                          : "hover:underline"
                      }`}
                    >
                      Become a Seller
                    </span>
                    <span
                      className={`absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all ${
                        isActive("/become-seller")
                          ? "w-full"
                          : "group-hover:w-full"
                      }`}
                    ></span>
                  </Link>
                )}

                <Link
                  href="/helpSupport"
                  className="relative group flex items-center gap-1"
                >
                  <Image
                    src={help}
                    alt="Help & Support"
                    width={16}
                    height={16}
                    className="object-contain"
                  />
                  <span
                    className={`text-sm font-medium ${
                      isActive("/helpSupport")
                        ? "font-extrabold underline"
                        : "hover:underline"
                    }`}
                  >
                    Help & Support
                  </span>
                  <span
                    className={`absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all ${
                      isActive("/helpSupport") ? "w-full" : "group-hover:w-full"
                    }`}
                  ></span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========== MOBILE MENU ========== */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden"
            />

            {/* Drawer */}
            <motion.div
              key="mobileMenu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 34 }}
              className="lg:hidden fixed top-0 right-0 h-screen w-[85%] max-w-[340px] bg-white text-primary shadow-2xl z-50"
            >
              <div className="px-4 pt-2 pb-20  h-full overflow-y-auto">
                {/* ===== Top Close Button ===== */}
                <div className="flex justify-end mb-2">
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className=" rounded-lg hover:bg-gray-100"
                  >
                    <X className="w-6 h-6 text-primary" />
                  </button>
                </div>

                {/* ===== USER PROFILE HEADER ===== */}
                {session && (
                  <div className="flex items-center gap-3 pb-2   border-gray-300">
                    {/* User Image */}
                    <div className="w-13 h-13 rounded-full overflow-hidden border border-primary/60 shadow-md shadow-primary/30 bg-gray-200 flex items-center justify-center">
                      {session?.user?.image ? (
                        <Image
                          src={session.user.image}
                          alt="User"
                          width={44}
                          height={44}
                          className="object-cover"
                        />
                      ) : (
                        <FaRegUser className="w-5 h-5 text-gray-500" />
                      )}
                    </div>

                    {/* User Name + Email */}
                    <div className="flex flex-col leading-tight">
                      <span className="text-md font-semibold text-gray-800">
                        {session?.user?.name || "User"}
                      </span>

                      <span className="text-[11px] text-gray-500 truncate max-w-[180px]">
                        {session?.user?.email}
                      </span>
                    </div>
                  </div>
                )}
                {/* ===== AUTH SECTION ===== */}
                {session ? (
                  <div className="pb-2 border-b border-gray-300">
                    {session.user.role === "admin" && (
                      <Link
                        href="/adminDashboard"
                        onClick={handleMobileMenuClose}
                        className="flex items-center gap-3 py-2"
                      >
                        <LayoutDashboard className="w-5 h-5" />
                        <span className="font-medium">Admin</span>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="border-b border-gray-300 pb-2">
                    <Link
                      href="/login"
                      onClick={handleMobileMenuClose}
                      className="flex items-center gap-3 py-2"
                    >
                      <User className="w-5 h-5" />
                      <span className="font-medium">Login</span>
                    </Link>

                    <Link
                      href="/register"
                      onClick={handleMobileMenuClose}
                      className="flex items-center gap-3 py-2"
                    >
                      <User className="w-5 h-5" />
                      <span className="font-medium">Sign Up</span>
                    </Link>
                  </div>
                )}

                {/* ===== MY ACCOUNT ===== */}
                <p className="text-gray-500 text-[13px] py-2">MY ACCOUNT</p>

                <div className="-space-y-2">
                  {session &&
                    MOBILE_ACCOUNT_ROUTES[session.user.role]?.map(
                      ({ label, path, icon: Icon }) => {
                        const isSeller = session.user.role === "seller";

                        const allowedSellerRoutes = [
                          "Add Product",
                          "My Products",
                          "My Profile",
                          "Calculator",
                          "Orders",
                          "Overview",
                          "Settings",
                          "Earning & Wallet",
                        ];

                        const isDisabled =
                          isSeller && !allowedSellerRoutes.includes(label);

                        return (
                          <MobileNavItem
                            key={path}
                            isActive={isActive(path)}
                            disabled={isDisabled}
                            onClick={() => {
                              if (!isDisabled) {
                                handlePrivateNav(path);
                                handleMobileMenuClose();
                              }
                            }}
                          >
                            <Icon
                              className={`w-5 h-5 transition-transform ${
                                isActive(path) ? "scale-110 text-[#FF4647]" : ""
                              } ${isDisabled ? "text-gray-400" : ""}`}
                            />
                            <span>{label}</span>
                          </MobileNavItem>
                        );
                      },
                    )}

                  {/* ===== SELLER / HELP SECTION ===== */}
                  <nav>
                    {!session && (
                      <MobileNavItem
                        isActive={isActive("/become-seller")}
                        onClick={() => {
                          router.push("/become-seller");
                          handleMobileMenuClose();
                        }}
                      >
                        <Image
                          src={seller}
                          alt="Seller"
                          width={20}
                          height={20}
                          className={`object-contain transition-transform ${
                            isActive("/become-seller") ? "scale-110" : ""
                          }`}
                        />
                        <span>Become a Seller</span>
                      </MobileNavItem>
                    )}

                    <MobileNavItem
                      isActive={isActive("/helpSupport")}
                      onClick={() => {
                        router.push("/helpSupport");
                        handleMobileMenuClose();
                      }}
                    >
                      <MdSupportAgent className="w-5 h-5 " />
                      <span>Help & Support</span>
                    </MobileNavItem>
                  </nav>
                </div>

                {/* ===== SHOPPING ===== */}
                {session?.user?.role !== "seller" && (
                  <div>
                    <p className="text-gray-500 text-[13px] py-2">SHOPPING</p>

                    <div className="-space-y-2  ">
                      {/* Products */}
                      <MobileNavItem
                        isActive={isActive("/products")}
                        onClick={() => {
                          router.push("/products");
                          handleMobileMenuClose();
                        }}
                      >
                        <ShoppingBag className="w-5 h-5" />
                        <span>Products</span>
                      </MobileNavItem>

                      {/* Special Offers */}
                      <MobileNavItem
                        isActive={isActive("/special-offers")}
                        onClick={() => {
                          router.push("/special-offers");
                          handleMobileMenuClose();
                        }}
                      >
                        <FaFire className="w-5 h-5" />
                        <span>Special Offers</span>
                      </MobileNavItem>
                      {/* Shops */}
                      <MobileNavItem
                        isActive={isActive("/shop")}
                        onClick={() => {
                          router.push("/shop");
                          handleMobileMenuClose();
                        }}
                      >
                        <Store className="w-5 h-5" />
                        <span>Shops</span>
                      </MobileNavItem>
                    </div>
                    <div>
                      <p className="text-gray-500 text-[13px] py-2">ABOUT</p>

                      <div className="-space-y-1.5 pb-4">
                        {/* About US */}
                        <MobileNavItem
                          isActive={isActive("/about")}
                          onClick={() => {
                            router.push("/about");
                            handleMobileMenuClose();
                          }}
                        >
                          <Info className="w-5 h-5" />
                          <span>About Us</span>
                        </MobileNavItem>

                        {/* Term and condition */}
                        <MobileNavItem
                          isActive={isActive("/terms&conditions")}
                          onClick={() => {
                            router.push("/terms&conditions");
                            handleMobileMenuClose();
                          }}
                        >
                          <ShieldCheck className="w-5 h-5" />
                          <span>Terms & Conditions</span>
                        </MobileNavItem>

                        {/* Refund policy  */}

                        <MobileNavItem
                          isActive={isActive("/refund&return")}
                          onClick={() => {
                            router.push("/refund&return");
                            handleMobileMenuClose();
                          }}
                        >
                          <TbCreditCardRefund className="w-5 h-5" />
                          <span>Refund & Return Policy</span>
                        </MobileNavItem>
                      </div>
                    </div>
                  </div>
                )}

                {session && (
                  <div className="  border-t border-gray-300">
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-3 py-2 w-full text-red-500 font-semibold hover:pl-1 transition-all"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Nav;
