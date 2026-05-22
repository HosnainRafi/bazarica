"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Box,
  CheckCircle2,
  Clock,
  Edit2,
  Eye,
  EyeOff,
  ImagePlus,
  LayoutGrid,
  Palette,
  Ruler,
  Search,
  X,
  Zap,
  ZapIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { FaBangladeshiTakaSign } from "react-icons/fa6";
import Swal from "sweetalert2";
import { useToggleVisibilityMutation } from "../../../../../redux/api/productApi";
import {
  useAddToFalshsaleMutation,
  useCancelFlashSaleMutation,
  useGetSellerProductsQuery,
  useRequestFreeDeliveryStatusMutation,
  useUpdateProductMutation,
} from "../../../../../redux/slices/sellerApi/sellerApi";
import { useGetVendorWalletQuery } from "../../../../../redux/slices/vendor-wallet/wallet";

const MyProducts = ({ vendorId }) => {
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const {
    data: products = [],
    isLoading,
    refetch,
  } = useGetSellerProductsQuery(vendorId, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const [toggleVisibility, { isLoading: toggling }] =
    useToggleVisibilityMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const [requestFreeDeliveryStatus, { isLoading: requestingFreeDelivery }] =
    useRequestFreeDeliveryStatusMutation();
  const [addtoFlashsale] = useAddToFalshsaleMutation();
  const [cancelFlashSale] = useCancelFlashSaleMutation();
  const { data: walletData } = useGetVendorWalletQuery(vendorId, {
    skip: !vendorId,
  });

  const filterTabs = [
    { name: "All", icon: <LayoutGrid className="w-4 h-4" /> },
    { name: "Pending", icon: <Clock className="w-4 h-4" />, status: "pending" },
    {
      name: "Approved",
      icon: <CheckCircle2 className="w-4 h-4" />,
      status: "approved",
    },
    {
      name: "FlashSaleRequest",
      icon: <ZapIcon className="w-4 h-4" />,
      status: "flashSaleRequest",
    },
    {
      name: "FlashSale",
      icon: <Zap className="w-4 h-4" />,
      status: "flashSale",
    },
    { name: "Hidden", icon: <EyeOff className="w-4 h-4" />, isHidden: true },
  ];

  // status different color

  const statusConfig = {
    approved: {
      color: "bg-green-500",
      icon: <CheckCircle2 className="w-3 h-3" />,
      label: "Approved",
    },
    pending: {
      color: "bg-amber-500",
      icon: <Clock className="w-3 h-3" />,
      label: "Pending",
    },
    flashSaleRequest: {
      color: "bg-blue-500",
      icon: <ZapIcon className="w-3 h-3" />,
      label: "Flash Req",
    },
    flashSale: {
      color: "bg-rose-600 animate-pulse",
      icon: <Zap className="w-3 h-3" />,
      label: "On Flash",
    },
    hide: {
      color: "bg-slate-600",
      icon: <EyeOff className="w-3 h-3" />,
      label: "Hidden",
    },
  };
  // --- Filtering & Sorting (Newest First) ---
  const filteredProducts = useMemo(() => {
    const sorted = [...products].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
    return sorted.filter((p) => {
      const matchesSearch = p.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const tabConfig = filterTabs.find((t) => t.name === activeFilter);
      const matchesTab =
        activeFilter === "All" ||
        (tabConfig?.status && p.status === tabConfig.status) ||
        (tabConfig?.isHidden !== undefined &&
          p.isHidden === tabConfig.isHidden);
      return matchesSearch && matchesTab;
    });
  }, [products, searchQuery, activeFilter]);
  //  Categories count
  const counts = useMemo(() => {
    return {
      All: products.length,
      Pending: products.filter((p) => p.status === "pending").length,
      Approved: products.filter((p) => p.status === "approved").length,
      FlashSaleRequest: products.filter((p) => p.status === "flashSaleRequest")
        .length,
      FlashSale: products.filter((p) => p.status === "flashSale").length,
      Hidden: products.filter((p) => p.isHidden === true).length,
    };
  }, [products]);

  // --- Image Change Handler (Backend expects URL in imageUrl) ---
  const handleImageChange = async () => {
    const { value: url } = await Swal.fire({
      title: "Update Image URL",
      input: "url",
      inputLabel: "Paste new product image URL",
      inputValue: editingProduct.imageUrl,
      showCancelButton: true,
      confirmButtonColor: "#f97316",
    });

    if (url) {
      setEditingProduct({ ...editingProduct, imageUrl: url });
      Swal.fire("Preview Set", "Don't forget to Save Changes", "info");
    }
  };

  // --- Hide Alert Handler ---
  const handleToggleHide = async () => {
    const isCurrentlyHidden = editingProduct.isHidden === true;
    const actionText = isCurrentlyHidden ? "Unhide" : "Hide";

    const result = await Swal.fire({
      title: `Are you sure?`,
      text: `Do you want to ${actionText.toLowerCase()} this product from customers?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#f97316",
      cancelButtonColor: "#d33",
      confirmButtonText: `Yes, ${actionText} it!`,
    });

    if (result.isConfirmed) {
      try {
        const newHidden = !isCurrentlyHidden;

        await toggleVisibility({
          id: editingProduct._id,
          isHidden: newHidden,
        });

        setEditingProduct((prev) => ({
          ...prev,
          isHidden: newHidden,
        }));
        Swal.fire(
          "Success",
          `Product is now ${newHidden ? "Hidden" : "visible"}!`,
          "success",
        );
        refetch();
      } catch (err) {
        Swal.fire("Error", "Failed to update status", "error");
      }
    }
  };

  const handleUpdate = async () => {
    try {
      const payload = {
        name: editingProduct.name,
        description: editingProduct.description,
        price: parseFloat(editingProduct.price),
        originalPrice: parseFloat(editingProduct.originalPrice),
        stock: parseInt(editingProduct.stock),
        color: editingProduct.color,
        size: editingProduct.size,
        imageUrl: editingProduct.imageUrl,
        brand: editingProduct.brand,
        weight: parseFloat(editingProduct.weight),
        returnPolicy: editingProduct.returnPolicy,
        warntyPolicy: editingProduct.warntyPolicy,
      };
      await updateProduct({ id: editingProduct._id, data: payload }).unwrap();
      Swal.fire(
        "Submitted",
        "Your product update has been submitted for admin review.",
        "success",
      );
      setEditingProduct(null);
      refetch();
    } catch (error) {
      Swal.fire("Error", "Update failed", "error");
    }
  };

  const handleFreeDeliveryRequest = async (product) => {
    const requestedStatus = product?.freeDelivery?.isActive
      ? "inactive"
      : "active";

    try {
      await requestFreeDeliveryStatus({
        id: product._id,
        requestedStatus,
      }).unwrap();
      Swal.fire(
        "Request submitted",
        requestedStatus === "active"
          ? "Free delivery activation request sent to admin."
          : "Free delivery deactivation request sent to admin.",
        "success",
      );
      refetch();
    } catch (error) {
      Swal.fire(
        "Error",
        error?.data?.message || "Free delivery request failed",
        "error",
      );
    }
  };

  // --- Flash Sale Request Handler ---
  const handleFlashSaleRequest = async (product) => {
    const { value: flashPrice } = await Swal.fire({
      title: "Flash Sale Price",
      input: "number",
      inputLabel: "Enter flash sale price",
      inputPlaceholder: "Example: 999",
      inputAttributes: { min: 1 },
      showCancelButton: true,
      confirmButtonColor: "#0BDA51",
    });

    if (!flashPrice) return;

    try {
      await addtoFlashsale({
        id: product._id,
        flashSalePrice: Number(flashPrice),
      }).unwrap();

      Swal.fire("Success", "Flash sale request sent!", "success");
      refetch();
    } catch (err) {
      Swal.fire("Error", err?.data?.message || "Failed", "error");
    }
  };

  // ______cancel Flashsale Request_______
  const handleCancelFlashSale = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to cancel this flash sale request?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33", // Red for cancel
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Cancel It",
    });

    if (result.isConfirmed) {
      try {
        await cancelFlashSale(id).unwrap();
        Swal.fire("Cancelled", "Request removed successfully", "success");
        refetch();
      } catch (err) {
        Swal.fire("Error", err?.data?.message || "Failed to cancel", "error");
      }
    }
  };
  console.log("Products:", products);
  // _________________________________

  if (isLoading)
    return (
      <div className="text-center py-20 text-primary font-bold animate-pulse">
        Fetching Products...
      </div>
    );

  return (
    <div className="  md:px-0 pt-2 pb-4 md:pt-0 md:pb-0 space-y-3 md:space-y-4  min-h-screen">
      {!walletData?.wallet?.canUseFreeDelivery && (
        <div className="mx-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800 md:mx-0">
          <p className="font-bold">Free delivery is currently auto-disabled.</p>
          <p className="mt-1">
            Your withdrawable balance is below ৳1000. Current balance: ৳
            {walletData?.wallet?.withdrawableBalance || 0}. Top up your balance
            before requesting activation again.
          </p>
        </div>
      )}

      {/* Search Header */}
      <div className="flex flex-col  lg:flex-row items-center justify-between md:gap-6 gap-3 bg-white px-4 md:px-6 md:py-4 py-2  md:rounded-2xl border border-slate-200">
        <div>
          <h2 className=" text-xl md:text-2xl font-black text-slate-800 flex items-center gap-3">
            <Box className="  w-5 h-5 md:w-7 md:h-7 text-primary" />
            My Products
          </h2>
        </div>

        {/* Search */}
        <div className="relative w-full border border-primary/50 rounded-2xl lg:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
          <input
            type="text"
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 md:py-2 py-1 bg-slate-100 border-none rounded-2xl outline-none transition-all font-normal text-sm"
          />
        </div>
      </div>

      {/* Filter Tabs */}

      {/* --- MODERN & PROFESSIONAL FILTER --- */}
      <div className="relative ">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar   px-2 md:mx-0 md:px-0 flex-nowrap">
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.name;
            const itemCount = counts[tab.name] || 0;

            return (
              <button
                key={tab.name}
                onClick={() => setActiveFilter(tab.name)}
                className={`
            relative flex items-center gap-1 md:gap-2 px-2 md:px-4 py-1.5 md:py-2.5 rounded-2xl text-[11px] md:text-[13px] font-semibold 
            transition-all duration-300 shrink-0 border
            ${
              isActive
                ? "bg-primary text-white border-primary shadow-sm shadow-primary/20 scale-[0.98]"
                : "bg-white text-slate-500 border-slate-100 hover:border-primary/30 "
            }
          `}
              >
                {/* Icon with subtle background when not active */}
                <span
                  className={`p-1 rounded-lg ${isActive ? "text-white" : "text-primary bg-primary/5"}`}
                >
                  {tab.icon}
                </span>

                {/* Tab Name - Shortened for Mobile Request */}
                <span className="whitespace-nowrap">
                  {tab.name === "FlashSaleRequest"
                    ? "FlashSaleRequest"
                    : tab.name}
                </span>

                {/* Premium Count Badge */}
                <span
                  className={`
            flex items-center justify-center min-w-[17px]  md:min-w-[20px] h-4 md:h-5 px-1  md:px-1.5 rounded-full text-[9px] md:text-[10px] font-black
            ${isActive ? "bg-white text-primary" : "bg-slate-100 text-slate-600"}
          `}
                >
                  {itemCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-2 md:gap-3 px-2 md:px-0">
        {filteredProducts.map((product) => (
          <div
            key={product._id}
            className="bg-white rounded-2xl border border-slate-100 hover:border-primary/30 shadow-sm hover:shadow-lg transition-all flex flex-col overflow-hidden"
          >
            <div className="relative  h-36 md:h-44 lg:h-48 w-full p-1 md:p-2">
              <img
                src={product.imageUrl}
                className="w-full h-full object-cover rounded-2xl"
                alt=""
              />
              <div className="absolute  top-3 md:top-4 left-2 md:left-4">
                {product.isHidden ? (
                  <span className="px-2 md:px-3 py-1 rounded-full text-[9px] md:text-[10px] font-bold uppercase text-white bg-slate-600 flex items-center gap-1.5 shadow-md">
                    <EyeOff className="w-3 h-3" />
                    Hidden
                  </span>
                ) : (
                  <span
                    className={`px-2 md:px-3 py-1 rounded-full text-[9px] md:text-[10px] font-bold uppercase text-white flex items-center gap-1.5 shadow-md ${statusConfig[product.status]?.color || "bg-primary"}`}
                  >
                    {statusConfig[product.status]?.icon}
                    {statusConfig[product.status]?.label || product.status}
                  </span>
                )}
              </div>
            </div>
            <div className="px-5 pb-3 flex-grow">
              {/* Product Name */}
              <h3 className="md:font-bold font-semibold text-slate-800 text-xs md:text-sm line-clamp-1 mb-0.5">
                {product.name}
              </h3>

              {/* Description - limited to 2 lines */}
              <p className="text-[9px] text-slate-500 line-clamp-2 mb-1 md:mb-2 md:h-7 h-6">
                {product.description}
              </p>

              {/* Price & Stock info */}
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-black text-lg text-primary items-center gap-0.5 flex">
                  <FaBangladeshiTakaSign className="h-4 w-4 font-bold" />
                  {product.price}
                </span>
                <span
                  className={` text-[9px] md:text-[10px] px-2 py-1 rounded-2xl font-bold ${product.stock < 5 ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-600"}`}
                >
                  Stock: {product.stock}
                </span>
              </div>

              <div className="mb-2 flex flex-wrap gap-1.5">
                {product?.freeDelivery?.isActive && (
                  <span className="rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-bold uppercase text-emerald-700 md:text-[10px]">
                    Free Delivery Live
                  </span>
                )}
                {product?.freeDelivery?.requestStatus === "pending" && (
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-[9px] font-bold uppercase text-amber-700 md:text-[10px]">
                    Request Pending:{" "}
                    {product?.freeDelivery?.requestedStatus || "active"}
                  </span>
                )}
                {!!product?.freeDelivery?.lastAutoDisabledReason &&
                  !product?.freeDelivery?.isActive && (
                    <span className="rounded-full bg-rose-100 px-2 py-1 text-[9px] font-bold uppercase text-rose-700 md:text-[10px]">
                      Auto Disabled
                    </span>
                  )}
                {product?.pendingUpdate?.status === "pending" && (
                  <span className="rounded-full bg-blue-100 px-2 py-1 text-[9px] font-bold uppercase text-blue-700 md:text-[10px]">
                    Update Pending Review
                  </span>
                )}
                {product?.pendingUpdate?.status === "rejected" && (
                  <span
                    className="rounded-full bg-red-100 px-2 py-1 text-[9px] font-bold uppercase text-red-700 md:text-[10px]"
                    title={product?.pendingUpdate?.rejectionReason || ""}
                  >
                    Update Rejected
                  </span>
                )}
              </div>

              {/* Color Info */}
              {/* <div className="flex items-center gap-2 mb-4">
    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-lg">
      <Palette className="w-3 h-3 text-orange-500" /> 
      {product.color || "No Color"}
    </div>
  </div> */}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 md:gap-2 gap-3">
                <button
                  onClick={() => setEditingProduct(product)}
                  className="bg-primary hover:bg-red-500  rounded-lg font-semibold md:text-xs text-[11px] text-white flex items-center justify-center gap-1 transition-all"
                >
                  <Edit2 className="w-2.5 h-2.5 md:w-3 md:h-3" /> Edit
                </button>

                {product.status === "flashSaleRequest" ? (
                  <button
                    onClick={() => handleCancelFlashSale(product._id)}
                    className="py-2 rounded-lg font-semibold text-[9px] md:text-xs flex items-center justify-center gap-1 transition-all bg-amber-100 text-amber-700 hover:bg-amber-200 shadow-sm border border-amber-200"
                  >
                    <X className="w-3 h-3" /> Cancel Req.
                  </button>
                ) : (
                  <button
                    onClick={() => handleFlashSaleRequest(product)}
                    disabled={product.status !== "approved"}
                    className={`py-2 rounded-lg font-semibold text-[9px] md:text-xs flex items-center justify-center gap-1 transition-all ${
                      product.status === "approved"
                        ? "bg-red-50 text-primary hover:bg-red-100 shadow-sm"
                        : "bg-slate-50 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    <ZapIcon className="w-3 h-3" />
                    {product.status === "flashSale" ? "On Flash" : "Flash"}
                  </button>
                )}
              </div>

              <button
                onClick={() => handleFreeDeliveryRequest(product)}
                disabled={
                  product.status !== "approved" ||
                  product?.freeDelivery?.requestStatus === "pending" ||
                  requestingFreeDelivery
                }
                className={`mt-3 w-full rounded-lg py-2 text-[10px] font-bold uppercase tracking-wide md:text-xs ${
                  product.status !== "approved"
                    ? "cursor-not-allowed bg-slate-50 text-slate-400"
                    : product?.freeDelivery?.requestStatus === "pending"
                      ? "cursor-not-allowed bg-amber-50 text-amber-700"
                      : product?.freeDelivery?.isActive
                        ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                {product?.freeDelivery?.requestStatus === "pending"
                  ? `Free Delivery ${product?.freeDelivery?.requestedStatus || "active"} Request Pending`
                  : product?.freeDelivery?.isActive
                    ? "Request Free Delivery Turn Off"
                    : "Request Free Delivery Turn On"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* --- EDIT MODAL --- */}
      {editingProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center md:z-[100] z-[80] px-2 md:px-4  md:pt-0 pt-2 md:pb-0 pb-9 md:py-4 ">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl shadow-2xl overflow-hidden">
            <div className="md:p-6 p-3 bg-red-50/50 flex justify-between items-center border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">Edit Product</h2>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-2 hover:bg-white rounded-full transition-all"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
              {/* IMAGE CHANGE PREVIEW */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative group w-25 h-25 md:w-32 md:h-32">
                  <img
                    src={editingProduct.imageUrl}
                    className="w-full h-full object-cover rounded-3xl border-4 border-white shadow-xl"
                    alt=""
                  />
                  <button
                    onClick={handleImageChange}
                    className="absolute inset-0 bg-black/40 rounded-3xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all text-white font-bold text-[10px]"
                  >
                    <ImagePlus className="w-6 h-6 mb-1" /> CHANGE IMAGE
                  </button>
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  Click image to change URL
                </p>
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Product Name</Label>
                <Input
                  className=" h-10 md:h-12 rounded-xl"
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Sale Price</Label>
                  <Input
                    type="number"
                    className="h-10 md:h-12 rounded-xl"
                    value={editingProduct.price}
                    disabled
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">
                    Original Price
                  </Label>
                  <Input
                    type="number"
                    className="h-10 md:h-12 rounded-xl"
                    value={editingProduct.originalPrice || ""}
                    disabled
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600 flex items-center gap-2">
                    <Palette className="w-4 h-4 text-primary" /> Color
                  </Label>
                  <Input
                    className="h-10 md:h-12 rounded-xl"
                    value={editingProduct.color || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        color: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600 flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-primary" /> Size
                  </Label>
                  <Input
                    className="h-10 md:h-12 rounded-xl"
                    value={editingProduct.size || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        size: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* brand weight */}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">Brand</Label>
                  <Input
                    className="h-10 md:h-12 rounded-xl"
                    value={editingProduct.brand || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        brand: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-bold text-slate-600">
                    Weight (kg)
                  </Label>
                  <Input
                    type="number"
                    className="h-10 md:h-12 rounded-xl"
                    value={editingProduct.weight || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        weight: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-600">Stock Count</Label>
                <Input
                  type="number"
                  className="h-10 md:h-12 rounded-xl"
                  value={editingProduct.stock}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      stock: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-600">
                  Return Policy
                </Label>
                <Textarea
                  className="rounded-xl min-h-[70px] text-sm"
                  value={editingProduct.returnPolicy || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      returnPolicy: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-600">
                  Warranty Policy
                </Label>
                <Textarea
                  className="rounded-xl min-h-[70px] text-sm"
                  value={editingProduct.warntyPolicy || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      warntyPolicy: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-600 ">Description</Label>
                <Textarea
                  className="rounded-xl min-h-[70px] md:min-h-[100px] text-sm "
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="p-8 bg-slate-50 flex flex-col sm:flex-row gap-4 justify-between border-t">
              <button
                onClick={handleToggleHide}
                className={`flex items-center justify-center gap-2 px-6 py-2 md:py-0 rounded-2xl font-bold transition-all ${
                  editingProduct.isHidden === true
                    ? "bg-green-500 text-white shadow-lg shadow-green-200"
                    : "bg-white text-slate-600 border"
                }`}
              >
                {editingProduct.isHidden === true ? (
                  <>
                    <Eye className="w-5 h-5" /> Unhide Item
                  </>
                ) : (
                  <>
                    <EyeOff className="w-5 h-5" /> Hide Item
                  </>
                )}
              </button>
              <Button
                onClick={handleUpdate}
                disabled={updating}
                className="bg-primary hover:bg-red-500 text-white h-10 px-10 rounded-2xl font-bold shadow-lg shadow-red-100"
              >
                {updating ? "Processing..." : "Save Product Changes"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProducts;
