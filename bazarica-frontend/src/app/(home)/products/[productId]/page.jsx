"use client";

import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AddToCart from "../components/AddToCart";
import ReviewAndRatingSection from "../components/ReviewAndRatingSection";

import { useProductCompare } from "@/Components/Common/ProductCompareContext";
import { motion } from "framer-motion";
import {
  Heart,
  Info,
  MessageCircleQuestionMark,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { FaBangladeshiTakaSign } from "react-icons/fa6";
import {
  useGetFavoritesQuery,
  useToggleFavoriteMutation,
} from "../../../../../redux/api/favoriteApi";
import {
  showErrorToast,
  showSuccessToast,
} from "../../../../Components/ui/toast";
import SuggestedProductsCarousel from "../components/SuggestedProductsCarousel";

import { isCloudinaryImage } from "@/lib/utils";
import Image from "next/image";
import { AiFillThunderbolt } from "react-icons/ai";
import { FaCheckCircle } from "react-icons/fa";
import ProductDetailsMobileNav from "../../../../Components/Common/ProductDetailsMobileNav";
import Breadcrumb from "../components/Breadcrumb";
import BuyToCart from "../components/BuytToCart";
import ProductDetailsSection from "../components/ProductDetailsSection";
import ProductDetailsSkeleton from "../components/ProductDetailsSkeleton";
import ReturnWarrantySection from "../components/ReturnWarrantySection";
import SellerSection from "../components/SellerSection";

import AskQuestionBox from "../components/AskQuestionBox";
import ProductQuestions from "../components/ProductQuestions";

export default function SingleProductPage() {
  const { productId } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const { addItem, isCompared } = useProductCompare();

  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const imgContainerRef = useRef(null);
  const lensRef = useRef(null);
  const [imageWidth, setImageWidth] = useState(0);
  const [imageHeight, setImageHeight] = useState(0);

  const shouldSkipMainImageOptimisation = isCloudinaryImage(mainImage);

  // Tabs & refs
  const [activeTab, setActiveTab] = useState("specs");
  const specsRef = useRef(null);
  const detailsRef = useRef(null);
  const reviewsRef = useRef(null);
  const warrantyRef = useRef(null);
  const sellerRef = useRef(null);
  const colorContainerRef = useRef(null);
  // const [vendor, setVendor] = useState(null);
  // const [loadingVendor, setLoadingVendor] = useState(true);

  const tabs = [
    {
      id: "specs",
      label: "Specification",
      ref: specsRef,
      icon: SlidersHorizontal,
    },
    { id: "details", label: "Product Details", ref: detailsRef, icon: Info },
    { id: "reviews", label: "Reviews", ref: reviewsRef, icon: Star },
    {
      id: "warranty",
      label: "Return & Warranty",
      ref: warrantyRef,
      icon: ShieldCheck,
    },
    { id: "seller", label: "Seller", ref: sellerRef, icon: Store },
  ];

  const colorMap = {
    //  Basic
    red: "#FF0000",
    blue: "#0000FF",
    green: "#00FF00",
    yellow: "#FFFF00",
    orange: "#FFA500",
    purple: "#800080",
    pink: "#FFC0CB",
    brown: "#A52A2A",
    black: "#000000",
    white: "#FFFFFF",
    gray: "#808080",
    ash: "#808080",
    lightgray: "#D3D3D3",
    darkgray: "#505050",
    coksu: "#b06a57",
    nude: "#b06a57",

    // 🟢 Variations
    lightred: "#FF6F6F",
    darkred: "#8B0000",
    lightblue: "#ADD8E6",
    darkblue: "#00008B",
    lightgreen: "#90EE90",
    darkgreen: "#006400",

    // 🌿 Mint
    mintgreen: "#98FF98",
    "mint green": "#98FF98",

    // 🟡 Special
    cyan: "#00FFFF",
    magenta: "#FF00FF",
    lime: "#00FF00",
    limegreen: "#32CD32",
    indigo: "#4B0082",
    violet: "#EE82EE",

    // 🟠 Premium / Fashion
    gold: "#FFD700",
    silver: "#C0C0C0",
    bronze: "#CD7F32",
    beige: "#F5F5DC",
    ivory: "#FFFFF0",
    cream: "#FFFDD0",

    // 🟤 Earth / Natural
    maroon: "#800000",
    navy: "#000080",
    teal: "#008080",
    olive: "#808000",
    khaki: "#F0E68C",
    tan: "#D2B48C",
    chocolate: "#D2691E",
    coffee: "#6F4E37",
    sand: "#C2B280",

    // 🟣 Soft / Pastel
    coral: "#FF7F50",
    salmon: "#FA8072",
    peach: "#FFE5B4",
    plum: "#DDA0DD",
    orchid: "#DA70D6",
    lavender: "#E6E6FA",
    rose: "#FF007F",
    blush: "#DE5D83",
    mauve: "#E0B0FF",

    // 🔵 Cool tones
    turquoise: "#40E0D0",
    mint: "#98FF98",
    mintgreen: "#98FF98",
    skyblue: "#87CEEB",
    "sky blue": "#87CEEB",
    babyblue: "#89CFF0",
    iceblue: "#AFEEEE",
    aqua: "#00FFFF",
    azure: "#F0FFFF",

    // 🔴 Strong / Dark
    crimson: "#DC143C",
    burgundy: "#800020",
    wine: "#722F37",
    charcoal: "#36454F",
    midnightblue: "#191970",

    // 🧡 Extra fashion-friendly
    mustard: "#FFDB58",
    rust: "#B7410E",
    copper: "#B87333",
    denim: "#1560BD",
    slate: "#708090",
    smoke: "#738276",
  };

  useEffect(() => {
    if (!productId) return;

    (async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/products/${productId}`,
        );

        const data = res.data;

        // convert color string → array
        const colorArray =
          typeof data.color === "string"
            ? data.color
                .split(",")
                .map((c) => c.trim())
                .filter((c) => c.length > 0) // ✅ empty remove
            : Array.isArray(data.color)
              ? data.color.filter((c) => c && c.trim().length > 0)
              : [];

        // convert size string → array
        const sizeArray =
          typeof data.size === "string"
            ? data.size
                .split(",")
                .map((s) => s.trim())
                .filter((s) => s.length > 0)
            : Array.isArray(data.size)
              ? data.size.filter((s) => s && s.trim().length > 0)
              : [];

        // save final product with converted arrays
        setProduct({
          ...data,
          color: colorArray,
          size: sizeArray,
        });

        setMainImage(data.imageUrl);
        // default select
        if (colorArray?.length > 0) setSelectedColor(colorArray[0]);
        if (sizeArray?.length > 0) setSelectedSize(sizeArray[0]);
      } catch (err) {
        console.error("Failed to load product:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [productId]);

  // // fetch vendor
  // useEffect(() => {
  //   if (!product?.vendorId) return;

  //   console.log("Fetching vendor for ID:", product.vendorId); // ✅
  //   const fetchVendor = async () => {
  //     try {
  //       const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/products/${product.vendorId}`);
  //       setVendor(res.data);
  //     } catch (err) {
  //       console.error("Error fetching vendor:", err);
  //     } finally {
  //       setLoadingVendor(false);
  //     }
  //   };

  //   fetchVendor();
  // }, [product?.vendorId]);

  // Quantity handlers
  const increaseQty = () => setQuantity((q) => q + 1);
  const decreaseQty = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // show page top

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  // Scroll spy to set active tab
  useEffect(() => {
    const handler = () => {
      const scrollY = window.scrollY + 200; // offset
      // iterate tabs in reverse so when overlapping chooses the deepest visible
      for (let i = tabs.length - 1; i >= 0; i--) {
        const tab = tabs[i];
        const el = tab.ref.current;
        if (!el) continue;
        const top = el.offsetTop;
        if (scrollY >= top) {
          setActiveTab(tab.id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handler);
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, []);

  //Fetch current favorites

  const { data: favData, refetch: refetchFavorites } = useGetFavoritesQuery(
    { userEmail: session?.user?.email },
    { skip: !session?.user?.email },
  );

  const favoriteIds = new Set(
    favData?.favorites?.map((f) => f.productId.toString()) || [],
  );
  const isFavorite = favoriteIds.has(productId);
  const compared = isCompared(productId);

  // favorite mutation

  const [toggleFavorite] = useToggleFavoriteMutation();

  //  handle favorite
  const handleToggleFavorite = async () => {
    if (!session?.user?.email) {
      showErrorToast("Login to add to favorites!");
      router.push("/login");
      return;
    }

    try {
      await toggleFavorite({ userEmail: session.user.email, productId });
      refetchFavorites(); // refresh local favorites

      if (isFavorite) {
        showSuccessToast(`Removed from favorites!`, { type: "success" });
      } else {
        showSuccessToast(`Added to favorites!`, { type: "success" });
      }
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
      showErrorToast("Something went wrong!");
    }
  };

  const handleCompareProduct = () => {
    const result = addItem(product);

    if (result.ok) {
      showSuccessToast("Added to compare");
      return;
    }

    if (result.reason === "exists") {
      showErrorToast("This product is already in compare");
      return;
    }

    if (result.reason === "limit") {
      showErrorToast("You can compare up to 4 products at once");
      return;
    }

    showErrorToast("Unable to add this product to compare");
  };

  // Image Zoom Effect
  useEffect(() => {
    if (!imgContainerRef.current) return;
    const rect = imgContainerRef.current.getBoundingClientRect();
    setImageWidth(rect.width * 2); // zoom level
    setImageHeight(rect.height * 2);
  }, []);

  const handleMouseMove = (e) => {
    const lens = lensRef.current;
    const container = imgContainerRef.current;
    if (!lens || !container) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Lens dimensions
    const lensWidth = lens.offsetWidth / 2;
    const lensHeight = lens.offsetHeight / 2;

    // Allow lens to go slightly outside for full edge visibility
    const left = Math.min(Math.max(x, 0), rect.width);
    const top = Math.min(Math.max(y, 0), rect.height);

    lens.style.left = `${left - lensWidth}px`;
    lens.style.top = `${top - lensHeight}px`;

    lens.style.backgroundImage = `url(${mainImage})`;
    lens.style.backgroundSize = `${rect.width * 2}px ${rect.height * 2}px`;

    // Correct the background position for edges
    let bgX = Math.max(
      0,
      Math.min(rect.width * 2 - lens.offsetWidth, left * 2 - lensWidth),
    );
    let bgY = Math.max(
      0,
      Math.min(rect.height * 2 - lens.offsetHeight, top * 2 - lensHeight),
    );

    lens.style.backgroundPosition = `-${bgX}px -${bgY}px`;
  };

  const handleMouseEnter = () => {
    lensRef.current.style.display = "block";
  };

  const handleMouseLeave = () => {
    lensRef.current.style.display = "none";
  };

  // ✅ Rating fallback
  const ratingValue =
    product?.rating && typeof product.rating === "number" && product.rating > 0
      ? product.rating
      : 0;

  const totalReviews = product?.totalReviews ?? 0;

  if (loading) {
    return <ProductDetailsSkeleton />;
  }

  if (!product)
    return (
      <div className="text-center text-primary py-10">Product not found.</div>
    );

  // ✅ STEP 1: Flash sale aware price
  const isFlashSale = product.status === "flashSale" && product.flashSalePrice;

  const displayPrice = isFlashSale ? product.flashSalePrice : product.price;

  // ✅ STEP 2: Discount logic (শুধু ডিসকাউন্ট থাকলে পার্সেন্টেজ বের হবে)
  const hasDiscount =
    product.originalPrice && product.originalPrice > displayPrice;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.originalPrice - displayPrice) / product.originalPrice) * 100,
      )
    : 0;

  return (
    <>
      <ProductDetailsMobileNav className="" productName={product.name} />
      <div className="hidden md:block">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: product.category, href: `/category/${product.category}` },
            { label: product.name },
          ]}
        />
      </div>

      <div className="px-2 md:px-4 pb-3 pt-14  md:pb-6 lg:pt-3  md:pt-5 max-w-[1370px] mx-auto">
        {/* Top grid: Image + Info */}
        <div className="grid grid-cols-1 md:grid-cols-20 md:gap-4 gap-2 items-start ">
          {/* Left: Image + thumbnails */}
          <div className="md:col-span-8">
            <div className="relative  ">
              {/* Discount Badge */}

              {discountPercent > 0 && (
                <span className="absolute top-4 left-4 z-10 bg-red-600 text-white text-xs font-semibold px-3 py-1 rounded-full animate-bounce">
                  -{discountPercent}% OFF
                </span>
              )}
              <div className=" rounded-xl border  px-3 py-3 md:px-4 md:pt-4 md:pb-4 bg-white">
                {/* Main Image */}
                <div
                  ref={imgContainerRef} // <-- ref to track mouse
                  className="relative w-full h-[330px] md:h-[380px] lg:h-[440px] bg-white rounded-lg overflow-hidden"
                  onMouseMove={handleMouseMove}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                >
                  <Image
                    src={mainImage}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-contain transition-transform duration-300"
                    placeholder="empty"
                    unoptimized={shouldSkipMainImageOptimisation}
                  />

                  {/* Magnifier Lens */}
                  <div
                    ref={lensRef}
                    className="pointer-events-none hidden absolute w-70 h-70 rounded-full border-2 border-gray-300 shadow-md"
                    style={{
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "0 0",
                    }}
                  />
                </div>
              </div>

              {/* Thumbnails */}
              <div className="flex items-center gap-1  mt-2 md:mt-2">
                {[product.imageUrl, ...(product.productImages || [])].map(
                  (img, i) => {
                    const isActive = mainImage === img;

                    return (
                      <button
                        key={i}
                        onClick={() => setMainImage(img)} // 👈 main image change
                        className={`relative w-14 h-13 md:w-18 md:h-16 rounded-lg border bg-white overflow-hidden transition
        ${
          isActive
            ? "border-primary ring-2 ring-primary/30"
            : "border-gray-200 hover:border-primary"
        }
      `}
                      >
                        <Image
                          src={img}
                          alt={`thumb-${i}`}
                          fill
                          sizes="64px"
                          className="object-contain rounded-lg p-0.5 md:p-1"
                          unoptimized={isCloudinaryImage(img)}
                        />
                      </button>
                    );
                  },
                )}
              </div>
            </div>
          </div>

          {/* Right: Info */}
          <div className="md:col-span-12 md:space-y-3  space-y-3 ">
            <div className="rounded-xl md:border  bg-white px-3 md:px-5  py-4 md:py-6">
              <div className="flex justify-between">
                {product.sku && (
                  <p className="text-[11px] text-primary bg-gray-100 font-semibold px-3 py-1     rounded">
                    {product.sku}
                  </p>
                )}
                <p className="text-xs   font-medium items-center text-green-500 gap-0.5 flex">
                  <FaCheckCircle className="text-green-500" size={12} />
                  <span> In Stock</span>{" "}
                </p>
              </div>
              <h1 className="text-xl md:text-[23px] font-semibold text-gray-900">
                {product.name}
              </h1>

              {/* rating */}
              <div className="flex items-center gap-2 mt-1">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => {
                    const full = i < Math.floor(ratingValue);

                    return (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          full
                            ? "fill-[#fde128] stroke-[#fec761]" // yellow
                            : "fill-gray-300 stroke-gray-400" // gray for empty
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Separator */}
                <div className="h-3 w-px bg-gray-400"></div>

                <span className="text-gray-500 text-xs ml-1">
                  {ratingValue} ({totalReviews} Reviews)
                </span>
              </div>

              {/* price */}
              <div className="flex items-end gap-2 mt-2 mb-3 flex-wrap">
                {/* Main Price (সব সময় দেখা যাবে) */}
                <div className="text-3xl font-bold flex items-center gap-1 text-primary">
                  {displayPrice}
                  <FaBangladeshiTakaSign className="w-5.5 h-6.5" />
                </div>

                {/* Original Price + Discount - শুধু ডিসকাউন্ট থাকলে দেখাবে */}
                {discountPercent > 0 && (
                  <div className="flex items-center gap-2">
                    <p
                      className="text-gray-400 flex text-sm items-center"
                      style={{
                        textDecoration: "line-through",
                        textDecorationColor: "red",
                        textDecorationThickness: "1.5px",
                      }}
                    >
                      {product.originalPrice}
                      <FaBangladeshiTakaSign className="w-3 h-3" />
                    </p>

                    <span className="text-sm text-red-600 bg-red-100 px-1.5 py-0.5 rounded-lg font-medium">
                      -{discountPercent}%
                    </span>

                    {/* Flash Sale Badge */}
                    {isFlashSale && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-red-50 text-red-600 px-2.5 py-1 rounded-full border border-red-300 shadow-sm">
                        <AiFillThunderbolt className="text-red-500 text-xs animate-pulse" />
                        Flash Sale
                      </span>
                    )}
                  </div>
                )}
              </div>

              {product?.freeDelivery?.isActive && (
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">
                  <Truck size={16} /> Free Delivery Available
                </div>
              )}

              <hr className="pb-2" />

              {/* Color Selector */}
              {product.color &&
                Array.isArray(product.color) &&
                product.color.length > 0 && (
                  <div className="space-y-2">
                    {/* Selected Color Text */}
                    <p className="text-sm font-medium text-gray-700">
                      Color:{" "}
                      <span className="font-semibold capitalize text-gray-800">
                        {selectedColor}
                      </span>
                    </p>

                    <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
                      {product.color.map((c, idx) => {
                        const color = colorMap[c.toLowerCase()] || "#ff4d4d";
                        const isActive = selectedColor === c;

                        return (
                          <button
                            key={idx}
                            onClick={() => setSelectedColor(c)}
                            className={`flex items-center gap-2
              px-2 py-1.5 md:px-4
              rounded-full border transition shrink-0
              ${
                isActive
                  ? "border-primary bg-primary/10"
                  : "border-gray-300 hover:border-primary"
              }`}
                          >
                            {/* Color Circle */}
                            <span
                              className={`w-5 h-5 md:w-4 md:h-4 rounded-full border
                ${isActive ? "ring-2 ring-primary ring-offset-1" : ""}`}
                              style={{ backgroundColor: color }}
                            />

                            {/* Color Name (desktop only) */}
                            <span
                              className={`hidden md:inline text-sm capitalize
                ${isActive ? "text-primary font-medium" : "text-gray-700"}`}
                            >
                              {c}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Size chooser */}

              {product.size &&
                Array.isArray(product.size) &&
                product.size.length > 0 && (
                  <div>
                    <p className="font-medium mb-2 text-sm text-gray-700 mt-2">
                      Size
                    </p>
                    <div className="flex gap-3 flex-wrap bg-white py-1 rounded-sm">
                      {product.size.map((s, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedSize(s)}
                          className={`px-4 py-1 border shadow-sm font-semibold text-gray-700 rounded-md transition ${
                            selectedSize === s
                              ? "bg-primary text-white border shadow-sm"
                              : "bg-white hover:bg-gray-50"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {/* Quantity */}
              <div className="w-full flex flex-col gap-2 mt-2">
                <span className="font-medium text-sm text-gray-700">
                  Quantity
                </span>

                <div className="flex items-center">
                  <div className="flex items-center border border-primary rounded-sm overflow-hidden mt-1">
                    {/* Minus */}
                    <button
                      onClick={decreaseQty}
                      className="px-4 py-1 bg-white text-primary  font-semibold"
                    >
                      -
                    </button>

                    {/* Quantity */}
                    <span className="px-5 py-1 bg-primary text-white font-semibold text-lg flex items-center justify-center">
                      {quantity}
                    </span>

                    {/* Plus */}
                    <button
                      onClick={increaseQty}
                      className="px-4 py-1 bg-white text-primary  font-semibold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="md:flex gap-5 md:gap-5  pt-2 hidden  ">
              {/* Add To Cart Button */}
              {session?.user?.role !== "seller" && (
                <AddToCart
                  product={product}
                  selectedColor={selectedColor}
                  selectedSize={selectedSize}
                  quantity={quantity}
                />
              )}

              {/* Buy Now Button */}
              {session?.user?.role !== "seller" && (
                <BuyToCart
                  product={product}
                  selectedColor={selectedColor}
                  selectedSize={selectedSize}
                  quantity={quantity}
                />

                //................. url to add to card method now off now ...........
                //   <Link
                //   href={`/products/${productId}/checkout?color=${encodeURIComponent(selectedColor||"")}&size=${encodeURIComponent(selectedSize||"")}&qty=${quantity}`}
                //   className={`w-full py-2 text-center border border-primary rounded-full font-medium  flex items-center justify-center gap-2 transform transition-all duration-500 ease-in-out
                //              hover:-translate-y-1 hover:scale-100  hover:shadow-lg
                //     ${product.stock > 0 ? "bg-gradient-to-br from-[#ffe8e8] to-[#ffc7c7] text-red-600" : "bg-gray-300 cursor-not-allowed"}`}
                // >
                //   <RiShoppingBag3Fill  size={20}/>
                //   {product.stock > 0 ? "Buy Now" : "Out of Stock"}
                // </Link>
              )}

              {/* Heart / Wishlist Button */}
              {session?.user?.role !== "seller" && (
                <button
                  onClick={handleToggleFavorite}
                  className={`w-10 h-10 flex px-2 items-center justify-center rounded-full transform transition-all duration-500 ease-in-out 
             hover:-translate-y-1 hover:scale-100  hover:shadow-lg ${
               isFavorite ? "bg-primary" : "bg-primary"
             }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill={isFavorite ? "white" : "none"} // filled if favorited
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke={isFavorite ? "white" : "#fff"}
                    className="w-6 h-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733C11.285 4.876 9.623 3.75 7.688 3.75 5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                    />
                  </svg>
                </button>
              )}

              {session?.user?.role !== "seller" && (
                <button
                  onClick={handleCompareProduct}
                  className={`h-10 px-4 flex items-center justify-center gap-2 rounded-full border font-semibold transition-all duration-500 ease-in-out hover:-translate-y-1 hover:shadow-lg ${
                    compared
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:border-slate-900"
                  }`}
                >
                  <Scale className="h-4 w-4" />
                  {compared ? "Compared" : "Compare"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sticky tabs */}
        <div className="md:mt-4 ">
          {/* Sticky Tabs */}
          <div className="md:sticky   md:top-[103px] z-40 bg-white border-b rounded-md">
            <div className="relative flex gap-3 md:gap-6 px-4 overflow-x-auto scrollbar-hide">
              {tabs.map((t) => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;

                return (
                  <button
                    key={t.id}
                    onClick={() => scrollToSection(t.ref)}
                    className={`relative flex items-center gap-2 py-3 text-sm font-medium  transition-colors
            ${isActive ? "text-primary" : "text-gray-600 hover:text-primary"}
          `}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>

                    {/* Animated Underline */}
                    {isActive && (
                      <motion.span
                        layoutId="activeTabUnderline"
                        className="absolute left-0 right-0 -bottom-px h-0.5 bg-primary rounded-full"
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 35,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sections */}
          <div className="">
            {/* Specification */}

            <section ref={specsRef} id="specs" className="pt-6 scroll-mt-20">
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-2"
              >
                <SlidersHorizontal className="w-5 h-5 text-primary" />
                Specification
              </motion.h2>

              <div className="  overflow-hidden rounded-md border border-white md:border-gray-200 bg-white">
                <table className="w-full border-collapse">
                  <tbody className="text-sm">
                    {[
                      { label: "Model", value: product.model },
                      { label: "Brand", value: product.brand },
                      { label: "Category", value: product.category },
                      { label: "SKU", value: product.sku },
                      { label: "Stock", value: product.stock ?? "-" },
                      {
                        label: "Weight",
                        value: product.weight ? `${product.weight} kg` : "-",
                      },
                      {
                        label: "Dimensions",
                        value: product.dimensions
                          ? `${product.dimensions.width} x ${product.dimensions.height} x ${product.dimensions.depth} cm`
                          : "-",
                      },
                    ].map((spec, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-b-gray-2 00 last:border-b-0"
                      >
                        <td className="p-2 border-r w-1/3 font-medium">
                          {spec.label}
                        </td>
                        <td className="p-2.5">{spec.value || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Product Details */}
            <ProductDetailsSection product={product} detailsRef={detailsRef} />

            {/* Reviews */}
            <section
              ref={reviewsRef}
              id="reviews"
              className=" mt-4 md:mt-6 scroll-mt-20"
            >
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xl md:text-2xl flex font-bold  items-center-safe gap-2 md:mb-4 mb-2 "
              >
                <Star className="w-5 h-5 text-primary" />
                Reviews
              </motion.h2>
              {/* card  */}
              <div className="grid grid-cols-1 md:gap-3 ">
                {/* Left: Review Section (takes 2 columns on desktop) */}

                <div className="">
                  <ReviewAndRatingSection entityId={productId} />
                </div>

                {/* Right: Assurance Card */}
                {/* <div className="bg-white p-5 rounded-md border flex items-center gap-2 hidden md:block">

   

    <div className="">
      <h3 className="font-semibold text-gray-800 text-lg flex items-center gap-2 py-2 ">
  <CheckCircle className="w-5 h-5 text-primary" />
  Bazarica Assured <span className="text-primary font-semibold">100% Authentic!</span>
</h3>

      <p className="text-gray-600 text-sm leading-relaxed mt-2">
        Our products are sourced directly from brands or authorized distributors.
        They’re stored and shipped from climate-controlled, certified warehouses.
      </p>
    </div>

  </div> */}
              </div>
            </section>

            {/* Ask Question Section */}
            <section className="mt-6 scroll-mt-20">
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xl md:text-2xl font-bold flex items-center gap-2 mb-4"
              >
                <MessageCircleQuestionMark size={20} className="text-primary" />{" "}
                Ask a Question
              </motion.h2>

              <div className="bg-white border rounded-md p-4 space-y-4">
                {/* Ask Question Input */}
                <AskQuestionBox productId={productId} />

                {/* Question List */}
                <ProductQuestions
                  productId={product._id}
                  productVendorId={product.vendorId}
                  vendorName={product.vendorName}
                />
              </div>
            </section>

            {/* Return & Warranty section */}
            <ReturnWarrantySection
              warrantyRef={warrantyRef}
              returnPolicy={product?.returnPolicy}
              warntyPolicy={product?.warntyPolicy}
            />

            {/* Seller section */}
            <SellerSection product={product} sellerRef={sellerRef} />
          </div>
        </div>

        {/* Suggested products section  */}
        <div className=" ">
          <SuggestedProductsCarousel
            category={product.category}
            productId={productId}
          />
        </div>

        {/*  Mobile Bottom Action Bar */}
        {session?.user?.role !== "seller" && (
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t md:hidden">
            <div className="flex items-center gap-2 px-3 py-2">
              {/* Favorite */}
              <button
                onClick={handleToggleFavorite}
                className={`
    w-10 h-10 md:w-12 md:h-12 
    flex items-center justify-center 
    rounded-full 
    bg-linear-to-br from-red-400 to-red-500
    shadow-lg shadow-pink-300/30
    transition-all duration-300 
    transform  active:scale-95
    ${isFavorite ? "" : ""}
  `}
              >
                <Heart
                  className={`
      w-6 h-6 
      transition-all duration-300 
      ${isFavorite ? "fill-white stroke-white " : "fill-none stroke-white"}
    `}
                />
              </button>

              <button
                onClick={handleCompareProduct}
                className={`
    w-10 h-10 md:w-12 md:h-12 
    flex items-center justify-center 
    rounded-full border shadow-sm
    transition-all duration-300 
    transform active:scale-95
    ${compared ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700"}
  `}
              >
                <Scale className="h-5 w-5" />
              </button>

              {/* Add to Cart */}

              <div className="flex-1">
                <AddToCart
                  product={product}
                  selectedColor={selectedColor}
                  selectedSize={selectedSize}
                  quantity={quantity}
                  fullWidth
                />
              </div>

              {/* Buy Now */}
              <div className="flex-1">
                <BuyToCart
                  product={product}
                  selectedColor={selectedColor}
                  selectedSize={selectedSize}
                  quantity={quantity}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
