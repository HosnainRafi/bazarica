"use client";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { Truck, CreditCard, DollarSign, PackageSearch } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useForm } from "react-hook-form";
import {
  usePostMyOrder,
  usePostMyOrderMutation,
} from "../../../../../../redux/slices/orderApi/orderApi";
import RedXLocationSelector from "../../../../../Components/RedXLocation/RedXLocationSelector";
import { useAddCartCheckoutSummaryMutation } from "../../../../../../redux/slices/cartApi/cartApi";

export default function CheckoutPage() {
  const { productId } = useParams();
  const searchParams = useSearchParams();
  const idsParam = searchParams.get("ids");
  const isMultiCheckout = Boolean(idsParam);
  const colorFromUrl = searchParams.get("color");
  const sizeFromUrl = searchParams.get("size");
  const qtyFromUrl = searchParams.get("qty");
  const { data: session, status } = useSession();
  const [product, setProduct] = useState(null);
  const [cartItems, SetCartItems] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [isCalculatingcharge, setIsCalculatingCharge] = useState(false);
  const [chargeError, setChargeError] = useState(null);
  const [checkoutSummary, setCheckoutSummary] = useState(null);
  console.log(qtyFromUrl, colorFromUrl, sizeFromUrl);
  const [
    addCartCheckoutSummary,
    { data: checkoutData, isLoading: isCheckoutLoading },
  ] = useAddCartCheckoutSummaryMutation();

  // const deliveryCharge = 60;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Checking authentication...</p>
      </div>
    );
  }

  useEffect(() => {
    if (isMultiCheckout) return; // skip if multi checkout
    if (productId) {
      (async () => {
        try {
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/products/${productId}`,
          );
          setProduct(res.data);
        } catch (error) {
          console.error("Product fetch failed:", error);
        }
      })();
    }
  }, [productId, isMultiCheckout]);

  useEffect(() => {
    if (!isMultiCheckout) return;
    if (!idsParam) return;

    const ids = idsParam.split(",");

    addCartCheckoutSummary({ cartIds: ids })
      .unwrap()
      .then((res) => {
        SetCartItems(res);
      })
      .catch((err) => {
        console.error("checkout summary error:", err);
      });
  }, [isMultiCheckout, idsParam, addCartCheckoutSummary]);
  console.log("cartItems for checkout:", cartItems);
  // multicart caheckout localstorage data  get
  useEffect(() => {
    if (!isMultiCheckout) return;

    const saved = localStorage.getItem("checkoutData");
    if (saved) {
      setCheckoutSummary(JSON.parse(saved));
    }
  }, [isMultiCheckout]);
  console.log("checkout summery ", checkoutSummary);

  useEffect(() => {
    if (!product) return;

    // quantity → UI state
    setQuantity(qtyFromUrl);

    // color & size → react-hook-form state
    if (colorFromUrl) {
      setValue("color", colorFromUrl);
    }

    if (sizeFromUrl) {
      setValue("size", sizeFromUrl);
    }
  }, [product, colorFromUrl, sizeFromUrl, qtyFromUrl, setValue]);

  console.log("product in checkout page", product);

  const totalCost = isMultiCheckout
    ? cartItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      ) + deliveryCharge
    : (product?.price || 0) * quantity + deliveryCharge;

  // // auto  watch for paperfly
  //const watchAddress = watch("address");
  // const watchThana = watch("thana");
  // const watchDistrict = watch("district");
  const watchDelivery = watch("delivery");

  // Calculate delivery charge based on address fields
  const calculateDeliveryCharge = async () => {
    const areaId = watch("delivery_area_id");
    const weight = product?.weight;
    const cashAmount = totalCost;
    const pickupAreaId = product?.areaId;
    if (watchDelivery === "Store Pickup") {
      setDeliveryCharge(0);
      return;
    }
    if (!product?.areaId || !product) return;
    try {
      setIsCalculatingCharge(true);
      setChargeError(null);

      // currior sending API body
      // const body = {
      //   package_quantity: quantity,
      //   receiver_address: watchAddress,
      //   package_name: "standard",
      //   package_volume_weight: product.weight || 1,
      //   package_has_packaging: false,
      //   receiver_thana_id: "157124",
      //   receiver_district_name: watchDistrict,
      //   receiver_land_mark: watchAddress,
      //   receiver_thana_name: watchThana,
      //   sender_district_name: "dhaka",
      //   sender_thana_name: "mohammadpur",
      //   exchange_weight: 1,
      //   package_value: null,
      //   package_has_insurance: false,
      // };

      // console.log(" Sending body to API:", body); .

      // may be its catching cors error from here
      //const res = await axios.post("/api/paperfly-charge", body);
      const res = await axios.get(`/api/redx-charge`, {
        params: {
          delivery_area_id: areaId,
          pickup_area_id: pickupAreaId,
          cash_collection_amount: cashAmount,
          weight: weight,
        },
      });
      console.log("⬅ Delivery Charge Response:", res.data.deliveryCharge);
      const charge = res.data?.deliveryCharge || 100;
      setDeliveryCharge(Number(charge));
      // const dc =
      //   res?.data?p.bill?.delivery_charge !== undefined
      //     ? Number(res.data.bill.delivery_charge)
      //     : 0;

      // let finalCharge = dc;
      // if (watchDelivery === "Express Delivery") {
      //   finalCharge = dc + 200;
      // }

      // setDeliveryCharge(finalCharge);
    } catch (error) {
      console.error("Delivery charge calculation failed:", error);
      setChargeError(
        "Delivery charge calculate করা যায়নি। পরে আবার চেষ্টা করুন।",
      );

      setDeliveryCharge(100);
    } finally {
      setIsCalculatingCharge(false);
    }
  };

  const [postMyOrder, { isSuccess, isLoading, error }] =
    usePostMyOrderMutation();
  const onSubmit = async (data) => {
    const order = {
      productId: product?._id,
      productName: product?.name,
      unitPrice: product?.price,
      category: product?.category,
      quantity,
      deliveryCharge,
      totalCost,
      size: data.size,
      weight: product.weight,
      color: data.color,
      paymentMethod: data.payment,
      deliveryMethod: data.delivery,
      date: new Date().toISOString(),
      status: "pending",
      customer: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        area_id: data.delivery_area_id,
        area_name: data.delivery_area,
        address: data.address,
        upazila: data.upazila,
        thana: data.thana,
        district: data.district,
        comment: data.comment,
      },
      vendor: {
        vendorId: product.vendorId,
        vendorEmail: product.vendorEmail,
        storeId: product.storeId,
      },
    };

    Swal.fire({
      title: "Confirm Order?",
      text: `Payable: ${totalCost.toLocaleString()}৳ for ${quantity} item(s)`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Confirm",
    }).then(async (result) => {
      if (result.isConfirmed) {
        console.log(order);
        const res = await postMyOrder(order);

        if (res.success) {
          Swal.fire(
            "Order Placed!",
            "Your order has been confirmed.",
            "success",
          );
          reset();
          setQuantity(1);
        } else console.log(res);
      }
    });
  };

  useEffect(() => {
    if (watch("delivery_area_id")) {
      calculateDeliveryCharge();
    }
  }, [watch("delivery_area_id"), quantity, watchDelivery, product]);

  // useEffect(() => {
  //   // address, thana, district, delivery method, product/quantity
  //   calculateDeliveryCharge();
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [
  //   // watchAddress,
  //   // watchThana,
  //   // watchDistrict,
  //  // watchDelivery,

  //   quantity,
  //   product,
  // ]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-t from-[#fff7f0] via-[#fffdf9] to-[#fffefc] px-4 md:px-10 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-orange-600">
          🛍️ Checkout Page
        </h1>
        <p className="text-sm text-gray-500">
          Please fill in your details to complete your order
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto"
      >
        {/* Customer Info */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-orange-600">
            <PackageSearch size={20} /> Customer Information
          </h2>

          <Input
            {...register("name", { required: "Name is required" })}
            placeholder="Name"
            defaultValue={session?.user?.name || ""}
          />
          {errors.name && (
            <p className="text-red-500 text-sm">{errors.name.message}</p>
          )}

          <Input
            {...register("phone", { required: "Phone is required" })}
            placeholder="Phone / Mobile"
          />
          {errors.phone && (
            <p className="text-red-500 text-sm">{errors.phone.message}</p>
          )}

          <Input
            {...register("email", { required: "Email is required" })}
            placeholder="Email"
            defaultValue={session?.user?.email || ""}
            readOnly
          />
          {errors.email && (
            <p className="text-red-500 text-sm">{errors.email.message}</p>
          )}

          <Input
            {...register("address", {
              required: "Address is required",
              minLength: {
                value: 10,
                message: "Address must be at least 10 characters long",
              },
            })}
            placeholder="Address"
          />

          {errors.address && (
            <p className="text-red-500 text-sm">{errors.address.message}</p>
          )}

          <div className="mt-4">
            <label className="text-sm font-medium text-gray-700">
              Select Delivery Area{" "}
            </label>
            <RedXLocationSelector
              onLocationSelect={(location) => {
                // location অবজেক্ট থেকে id এবং name আলাদা করা
                setValue("delivery_area_id", Number(location.id));
                setValue("delivery_area", location.name);
                console.log("Selected Location:", location);
                // ডেলিভারি চার্জ ক্যালকুলেট করার জন্য একটি ট্রিগার (ঐচ্ছিক)
                calculateDeliveryCharge();
              }}
            />
            {/* হিডেন ফিল্ড হিসেবে রাখা হচ্ছে যাতে react-hook-form এ ডাটা পায় */}
            <input
              type="hidden"
              {...register("delivery_area_id", { required: true })}
            />
            <input
              type="hidden"
              {...register("delivery_area", { required: true })}
            />

            {errors.delivery_area_id && (
              <p className="text-red-500 text-sm mt-1">Please select an area</p>
            )}
          </div>

          {/* ********* those code are temporarily hidden and use for paperfly ********* */}

          {/* <Input
            {...register("upazila", { required: "Upazila is required" })}
            placeholder="Upazila / City"
          />
          {errors.upazila && (
            <p className="text-red-500 text-sm">{errors.upazila.message}</p>
          )}

          <Input
            {...register("thana", { required: "Thana is required" })}
            placeholder="Thana"
          />
          {errors.thana && (
            <p className="text-red-500 text-sm">{errors.thana.message}</p>
          )}

          <Input
            {...register("district", { required: "District is required" })}
            placeholder="District"
          />
          {errors.district && (
            <p className="text-red-500 text-sm">{errors.district.message}</p>
          )} */}
          {/* ****************************************************************************** */}
          <Input {...register("comment")} placeholder="Comment (optional)" />

          {!isMultiCheckout && product && (
            <div className="mt-6 border-t pt-4">
              <h3 className="font-semibold">🧾 Product</h3>
              <p>{product.name}</p>
              <p>Color: {colorFromUrl}</p>
              <p>Size: {sizeFromUrl}</p>
              <p>Qty: {quantity}</p>
            </div>
          )}

          {/* MULTI PRODUCT */}
          {isMultiCheckout && cartItems.length > 0 && (
            <div className="mt-6 border-t pt-4 space-y-3">
              <h3 className="font-semibold">🧾 Products</h3>

              {cartItems.map((item) => (
                <div key={item._id} className="border p-3 rounded">
                  <p className="font-medium">{item.product.name}</p>
                  <p>Color: {item.selectedColor}</p>
                  <p>Size: {item.selectedSize}</p>
                  <p>Qty: {item.quantity}</p>
                  <p>Price: {item.product.price}৳</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment & Summary Section */}
        <div className="flex flex-col space-y-4">
          {/* Payment Method */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-orange-600">
              <CreditCard size={20} /> Payment Method
            </h2>
            <div className="space-y-2 mt-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="Cash on Delivery"
                  {...register("payment", {
                    required: "Payment method required",
                  })}
                  defaultChecked
                />
                Cash on Delivery
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="Online Payment"
                  disabled
                  {...register("payment")}
                />
                Online Payment
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="POS on Delivery"
                  disabled
                  {...register("payment")}
                />
                POS on Delivery
              </label>
              {errors.payment && (
                <p className="text-red-500 text-sm">{errors.payment.message}</p>
              )}
            </div>
          </div>

          {/* Delivery Method */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-orange-600">
              <Truck size={20} /> Delivery Method
            </h2>
            <div className="space-y-2 mt-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="Home Delivery"
                  {...register("delivery", {
                    required: "Delivery method required",
                  })}
                  defaultChecked
                />
                Home Delivery - {deliveryCharge}৳
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="Store Pickup"
                  disabled
                  {...register("delivery")}
                />
                Store Pickup - 0৳{" "}
                <p className="text-red-500 font-semibold">
                  {" "}
                  Not available now !
                </p>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="Express Delivery"
                  disabled
                  {...register("delivery")}
                />
                Express Delivery - 200৳{" "}
                <p className="text-red-500 font-semibold">
                  {" "}
                  Not available now !
                </p>
              </label>
              {errors.delivery && (
                <p className="text-red-500 text-sm">
                  {errors.delivery.message}
                </p>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 gap-y-2 text-sm mt-4">
            {/* SINGLE PRODUCT */}
            {!isMultiCheckout && product && (
              <>
                <div>
                  🛍 {product.name} (x{quantity})
                </div>
                <div className="text-right font-medium">
                  {(product.price * quantity).toLocaleString()}৳
                </div>
              </>
            )}

            {/* MULTI PRODUCT */}
            {isMultiCheckout &&
              cartItems.map((item) => (
                <Fragment key={item._id}>
                  <div>
                    🛍 {item.product.name} (x{item.quantity})
                  </div>
                  <div className="text-right font-medium">
                    {(item.product.price * item.quantity).toLocaleString()}৳
                  </div>
                </Fragment>
              ))}

            {/* DELIVERY */}
            <div>🛵 Delivery Charge</div>
            <div className="text-right">
              {isCalculatingcharge
                ? "Calculating..."
                : `${deliveryCharge?.toLocaleString()}৳`}
            </div>

            {/* TOTAL */}
            <div className="font-bold text-black">Total</div>
            <div className="text-right font-bold text-red-500">
              {totalCost.toLocaleString()}৳
            </div>
          </div>

          {/* Submit */}
          <div className="text-center">
            <button
              type="submit"
              className="w-full py-3 rounded-lg text-white font-semibold text-lg bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 transition"
            >
              Confirm Order
            </button>
            <p className="text-xs mt-2 text-gray-400">
              I agree to the{" "}
              <span className="text-orange-600 underline cursor-pointer">
                Terms & Privacy
              </span>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
