"use client";

import { Input } from "@/components/ui/input";
import axios from "axios";
import {
  Truck,
  CreditCard,
  PackageSearch,
  MapPin,
  ShoppingBag,
  ChevronRight,
  ShieldCheck,
  Info,
  CheckCircle2,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useForm } from "react-hook-form";
import { usePostMyOrderMutation } from "../../../../../../redux/slices/orderApi/orderApi";
import RedXLocationSelector from "../../../../../Components/RedXLocation/RedXLocationSelector";
import {
  useAddCartCheckoutSummaryMutation,
  useClearCartAfterCheckoutMutation,
} from "../../../../../../redux/slices/cartApi/cartApi";

export default function CheckoutPage() {
  const { productId } = useParams();
  const searchParams = useSearchParams();
  const idsParam = searchParams.get("ids");
  const isMultiCheckout = Boolean(idsParam);

  const colorFromUrl = searchParams.get("color");
  const sizeFromUrl = searchParams.get("size");
  const qtyFromUrl = Number(searchParams.get("qty")) || 1;

  const { data: session, status } = useSession();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [quantity, setQuantity] = useState(qtyFromUrl);
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [isCalculating, setIsCalculating] = useState(false);
  const [checkoutData, setCheckoutData] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm();

  const [postMyOrder] = usePostMyOrderMutation();
  const [getCheckoutSummary] = useAddCartCheckoutSummaryMutation();
  const [clearCartAfterCheckout] = useClearCartAfterCheckoutMutation();

  /*  AUTH GUARD */
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  /*  SINGLE PRODUCT FETCH */
  useEffect(() => {
    if (isMultiCheckout) return;
    if (!productId) return;

    axios
      .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/products/${productId}`)
      .then((res) => setProduct(res.data));
  }, [productId, isMultiCheckout]);
  console.log(product);
  /*  MULTI CART FETCH */
  useEffect(() => {
    if (!isMultiCheckout || !idsParam) return;

    getCheckoutSummary({ cartIds: idsParam.split(",") })
      .unwrap()
      .then(setCartItems);
  }, [isMultiCheckout, idsParam, getCheckoutSummary]);

  // get delivery charge from local storage
  /* LOAD LOCAL STORAGE DATA */
  useEffect(() => {
    // ১. চেকআউট সামারি ডাটা
    const summaryData = localStorage.getItem("checkoutData");
    if (summaryData) {
      const parsedSummary = JSON.parse(summaryData);
      setCheckoutData(parsedSummary);
      if (isMultiCheckout && parsedSummary.deliveryCharge) {
        setDeliveryCharge(parsedSummary.deliveryCharge);
      }
    }

    // ২. ইউজার লোকেশন ডাটা
    const locationData = localStorage.getItem("userLocation");
    console.log("Raw userLocation from Storage:", locationData); // চেক করুন স্টোরেজে ডাটা আছে কি না

    if (locationData && isMultiCheckout) {
      const parsedLocation = JSON.parse(locationData);

      // কনসোলে চেক করুন অবজেক্টের ভেতর কি (key) এর নাম কী
      console.log("Parsed Location Object:", parsedLocation);

      // স্টোরেজের কি নামের সাথে মিলিয়ে সেট করুন
      const areaId = parsedLocation.delivery_area_id;
      const areaName = parsedLocation.delivery_area;

      if (areaId && areaName) {
        setValue("delivery_area_id", areaId);
        setValue("delivery_area", areaName);
        console.log("Form Values Successfully Set:", { areaId, areaName });
      }
    }
  }, [isMultiCheckout, setValue]);

  //console.log(checkoutData?.deliveryCharge);
  const singleTotalProductWeight = product?.weight * quantity;
  const singleTotalPrice = product?.price * quantity;
  const singleTotalFlashPrice = product ? product.flashSalePrice * quantity : 0;
  //............................ redx DELIVERY CHARGE CALCULATION LOGIC ......................

  const calculateRedXCharge = async (areaId) => {
    if (!areaId) return;

    setIsCalculating(true);
    try {
      // পিকআপ এরিয়া আইডি (আপনার ভেন্ডর থেকে আসবে, আপাতত হার্ডকোডেড বা প্রোডাক্ট থেকে নিন)
      const pickup_id = isMultiCheckout
        ? cartItems[0]?.product?.areaId
        : product?.areaId;

      const res = await axios.get("/api/redx-charge", {
        // আপনার API রুট পাথ দিন
        params: {
          delivery_area_id: Number(areaId),
          pickup_area_id: pickup_id,
          cash_collection_amount:
            product.status === "flashSale" && product.flashSalePrice
              ? singleTotalFlashPrice
              : singleTotalPrice,
          weight: singleTotalProductWeight, // প্রয়োজন অনুযায়ী পরিবর্তন
        },
      });

      if (res.data && res.data.deliveryCharge !== undefined) {
        setDeliveryCharge(res.data.deliveryCharge); // 'charge' এর বদলে 'deliveryCharge'
      } else if (res.data && res.data.charge) {
        setDeliveryCharge(res.data.charge);
      }
    } catch (err) {
      console.error("Charge calculation failed", err);
      setDeliveryCharge(120); // এরর হলে একটি ডিফল্ট চার্জ সেট
    } finally {
      setIsCalculating(false);
    }
  };

  /*  DELIVERY CHARGE LOGIC */
  useEffect(() => {
    const selectedAreaId = watch("delivery_area_id");

    if (isMultiCheckout) {
      // মাল্টি-চেকআউট হলে সরাসরি checkoutData থেকে চার্জ নিবে
      if (checkoutData?.deliveryCharge) {
        setDeliveryCharge(checkoutData.deliveryCharge);
      }
    } else if (selectedAreaId && product) {
      // সিঙ্গেল চেকআউট হলে API থেকে ক্যালকুলেট করবে
      calculateRedXCharge(selectedAreaId);
    }
  }, [watch("delivery_area_id"), isMultiCheckout, checkoutData, product]);

  const getProductPrice = (product) => {
    if (!product) return 0;
    // যদি product এর status "flashSale" হয় এবং flashSalePrice থাকে
    if (product.status === "flashSale" && product.flashSalePrice) {
      return product.flashSalePrice;
    }
    return product.price;
  };

  const subtotal = isMultiCheckout
    ? cartItems.reduce((s, i) => {
        const itemPrice = getProductPrice(i.product);
        return s + itemPrice * i.quantity;
      }, 0)
    : getProductPrice(product) * quantity;

  const total = subtotal + deliveryCharge;

  //   const watchedAreaId = watch("delivery_area_id");
  // const watchedAreaName = watch("delivery_area");

  // console.log("Current Delivery Area ID:", watchedAreaId);
  // console.log("Current Delivery Area Name:", watchedAreaName)

  const onSubmit = async (data) => {
    if (!watch("delivery_area_id")) {
      Swal.fire({
        icon: "warning",
        title: "Wait!",
        text: "Please select delivery location first",
        confirmButtonColor: "#ea580c",
      });
      return;
    }

    const items = isMultiCheckout
      ? cartItems.map((item) => {
          const itemPrice = getProductPrice(item.product);
          return {
            productId: item.product._id,
            name: item.product.name,
            imageUrl: item.product.imageUrl,
            brand: item.product.brand,
            price: itemPrice, //  Use flash sale price if applicable
            originalPrice: item.product.price, // Save original price for reference
            flashSalePrice: item.product.flashSalePrice, //  Save flash sale price
            status: item.product.status, //  Save product status
            orderStatus: "pending", // order status
            quantity: item.quantity,
            color: item.selectedColor,
            size: item.selectedSize,
            vendorId: item.product.vendorId,
            vendorName: item.product.vendorName,
            vendorEmail: item.product.vendorEmail,
            storeId: item.product.storeId,
            areaId: item.product.areaId,
          };
        })
      : [
          {
            productId: product._id,
            name: product.name,
            imageUrl: product.imageUrl,
            brand: product.brand,
            price: getProductPrice(product), //  Use flash sale price if applicable
            originalPrice: product.price, //  Save original price
            flashSalePrice: product.flashSalePrice, //  Save flash sale price
            status: product.status, //  Save product status
            orderStatus: "pending", // order status
            quantity,
            color: colorFromUrl,
            size: sizeFromUrl,
            vendorId: product.vendorId,
            vendorEmail:product.vendorEmail,
            vendorName:product.vendorName,
            storeId: product.storeId,
            areaId: product.areaId,
          },
        ];

    const order = {
      type: isMultiCheckout ? "multi" : "single",
      items,
      subtotal,
      deliveryCharge,
      total,
      paymentMethod: data.payment,
      deliveryMethod: "RedX",
      status: "pending",
      date: new Date().toISOString(),
      customer: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        area_id: data.delivery_area_id,
        area_name: data.delivery_area,
        address: data.address,
        comment: data.comment,
      },
    };
    console.log("order",  order)

    try {
      await postMyOrder(order).unwrap();
      if (isMultiCheckout && idsParam) {
        await clearCartAfterCheckout(idsParam.split(","));
      }
      Swal.fire({
        icon: "success",
        title: "Order Success!",
        text: "Your order has been placed successfully.",
        confirmButtonColor: "#ea580c",
      }).then(() => {
        localStorage.removeItem("checkoutData"); // ক্লিনিং
  localStorage.removeItem("userLocation");
        router.push("/user-dashboard/my-orders");
      });
    } catch (err) {
      Swal.fire("Error", "Something went wrong, please try again", "error");
    }
  };
  

  return (
    <div className="min-h-screen text-slate-900 font-sans antialiased">
      <div className="max-w-6xl mx-auto px-4 py-12 lg:py-10">
        {/*  Stepper Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-center mb-4 tracking-tight">
            Checkout
          </h1>
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-400">
            <span className="text-primary">Cart</span>
            <ChevronRight size={14} />
            <span className="text-slate-900 border-b-2 border-primary/80 pb-1">
              Details & Shipping
            </span>
            <ChevronRight size={14} />
            <span>Success</span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* 📝 LEFT: Shipping Info */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white  py-3 px-6 md:px-10 md:py-7 rounded-[2rem] shadow-[0_10px_50px_rgba(0,0,0,0.04)] border border-slate-100">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-12 h-12 bg-red-50 text-primary rounded-2xl flex items-center justify-center">
                  <PackageSearch size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight">
                    Shipping Information
                  </h2>
                  <p className="text-slate-500 text-[10px] font-medium uppercase tracking-widest">
                    Delivery Details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Full Name
                  </label>
                  <Input
                    {...register("name", { required: "Name is required" })}
                    className="h-12 rounded-xl border-slate-200 focus:ring-red-500 focus:border-red-500 transition-all shadow-sm placeholder:text-[13px]"
                    placeholder="Enter your full name"
                    defaultValue={session?.user?.name}
                  />
                  {errors.name && (
                    <span className="text-rose-500 text-xs px-1">
                      {errors.name.message}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Phone Number
                  </label>
                  <Input
                    {...register("phone", { required: "Phone is required" })}
                    className="h-12 rounded-xl border-slate-200 placeholder:text-[13px]"
                    placeholder="01XXXXXXXXX"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Email Address
                  </label>
                  <Input
                    {...register("email")}
                    readOnly
                    className="h-12 bg-slate-50 rounded-xl text-slate-500 border-slate-200 cursor-not-allowed"
                    defaultValue={session?.user?.email}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 ml-1">
                    Delivery Address
                  </label>
                  <textarea
                    {...register("address", {
                      required: "Address is required",
                    })}
                    className="w-full min-h-[80px] p-4 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-gray-400 focus:border-gary-400 transition-all shadow-sm resize-none outline-none placeholder:text-[13px]"
                    placeholder="Street, House No, Landmark, Area details..."
                  />
                  {errors.address && (
                    <span className="text-rose-500 text-xs px-1">
                      {errors.address.message}
                    </span>
                  )}
                </div>

                <div className="md:col-span-2 mt-2">
                  <div className="p-5 rounded-2xl border border-red-100 bg-red-50/50">
                    <label className="text-sm font-bold text-red-900 mb-3 flex items-center gap-2">
                      <MapPin size={16} />
                      {isMultiCheckout
                        ? "Delivery Location (Saved)"
                        : "Choose Delivery Location"}
                    </label>
                    {isMultiCheckout && watch("delivery_area") ? (
                      // মাল্টি-চেকআউট হলে শুধু সংরক্ষিত নাম দেখাবে
                      <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-red-200">
                        <span className="text-sm font-medium">
                          {watch("delivery_area")}
                        </span>
                        <span className="text-[10px] bg-red-100 text-red-600 px-2 py-1 rounded-full uppercase">
                          Locked
                        </span>
                      </div>
                    ) : (
                      // সিঙ্গেল চেকআউট হলে সিলেক্টর দেখাবে
                      <RedXLocationSelector
                        onLocationSelect={(l) => {
                          setValue("delivery_area_id", l.id);
                          setValue("delivery_area", l.name);
                          calculateRedXCharge(l.id);
                        }}
                      />
                    )}
                  </div>
                  <input
                    type="hidden"
                    {...register("delivery_area_id", { required: true })}
                  />
                  <input type="hidden" {...register("delivery_area")} />
                </div>
              </div>
            </div>
          </div>

          {/* 💰 RIGHT: Modern Summary Box */}
          <div className="lg:col-span-5">
            <div className="bg-primary/20  p-8 md:px-10 md:py-6 rounded-[2.5rem] shadow-sm sticky top-10 overflow-hidden">
              {/* Background Glow Effect */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/40 blur-[80px] rounded-full"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-white/40 rounded-xl text-primary">
                    <ShoppingBag size={22} />
                  </div>
                  <h2 className="text-xl font-bold">Your Order</h2>
                </div>

                {/* 🏷️ Product List */}
                <div className="space-y-6 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar mb-2">
                  {!isMultiCheckout && product && (
                    <PremiumRow
                      product={product}
                      qty={quantity}
                      color={colorFromUrl}
                      size={sizeFromUrl}
                    />
                  )}

                  {isMultiCheckout &&
                    cartItems.map((item) => (
                      <PremiumRow
                        key={item._id}
                        product={item.product}
                        qty={item.quantity}
                        color={item.selectedColor}
                        size={item.selectedSize}
                      />
                    ))}
                </div>

                {/* 💳 Price Details */}
                <div className="space-y-3 border-t border-gray-400/60 pt-4">
                  <div className="flex justify-between text-slate-700 font-medium">
                    <span>Subtotal</span>
                    <span className="text-gray-950">{subtotal}৳</span>
                  </div>
                  <div className="flex justify-between text-slate-700 font-medium">
                    <span className="flex items-center gap-1.5">
                      Shipping{" "}
                      <Info size={14} className="opacity-60 text-red-500" />
                    </span>
                    <span className="text-gray-950">
                      {isCalculating ? "Calculating..." : `${deliveryCharge}৳`}
                    </span>
                  </div>
                  <div className="flex justify-between text-2xl font-black pt-4 border-t border-gray-400/60 mt-2">
                    <span>Total</span>
                    <span className="text-red-600 underline decoration-red-500/30 underline-offset-8">
                      {total}৳
                    </span>
                  </div>
                </div>

                {/* 🔒 Payment Selection */}
                <div className="mt-7">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600 mb-2">
                    Payment Selection
                  </p>
                  <label className="flex items-center justify-between px-4 py-3 border border-red-300 rounded-2xl bg-white/40 cursor-pointer hover:bg-white/50 transition-all">
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        value="Cash on Delivery"
                        {...register("payment")}
                        defaultChecked
                        className="w-5 h-5 accent-red-500"
                      />
                      <div>
                        <span className="block font-bold text-gray-700 leading-tight">
                          Cash on Delivery
                        </span>
                        <span className="text-xs text-slate-400">
                          Pay when you receive the package
                        </span>
                      </div>
                    </div>
                    <Truck className="text-red-500" size={24} />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl mt-10 transition-all shadow-xl shadow-red-400/30 flex items-center justify-center gap-2 group"
                >
                  Place Order Now
                  <ChevronRight
                    size={18}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>

                <div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-slate-600 uppercase tracking-widest font-bold">
                  <ShieldCheck size={14} className="text-emerald-500" /> Secure
                  Checkout Guaranteed
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// 💎 Modern Product Row Component
function PremiumRow({ product, qty, color, size }) {
  // ✅ Determine which price to show
  const displayPrice =
    product.status === "flashSale" && product.flashSalePrice
      ? product.flashSalePrice
      : product.price;

  const totalPrice = displayPrice * qty;

  return (
    <div className="flex items-center gap-5 group">
      <div className="relative w-17 h-17 rounded-2xl text-gray-900 overflow-hidden border border-white/10 bg-white/5 flex-shrink-0">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {/* Flash Sale Badge */}
        {product.status === "flashSale" && (
          <div className="absolute bottom-1 left-3 bg-red-600 text-white text-[6px] px-1 py-0.5 rounded-lg font-bold">
            FLASH SALE
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold text-gray-900 truncate group-hover:text-primary transition-colors">
          {product.name}
        </h4>
        <p className="text-[10px] text-gray-700 font-bold uppercase tracking-wider mt-1">
          {color || ""} {size || ""}
        </p>
        <div className="flex justify-between items-end mt-2">
          <p className="text-xs text-slate-600 font-medium bg-white/5 px-2 py-0.5 rounded-md">
            Qty: {qty}
          </p>
          <div className="flex flex-col items-end">
            {/* Show price with original price crossed out if flash sale */}
            {product.status === "flashSale" && product.flashSalePrice ? (
              <div className="flex items-center gap-2">
                {/* <span className="text-xs text-slate-500 line-through">
                  {product.price}৳
                </span> */}
                <p className="text-sm font-black text-red-600">{totalPrice}৳</p>
              </div>
            ) : (
              <p className="text-sm font-black text-red-600">{totalPrice}৳</p>
            )}
            {/* Show per unit price */}
            <span className="text-[10px] text-slate-500">
              {displayPrice}৳ each
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
