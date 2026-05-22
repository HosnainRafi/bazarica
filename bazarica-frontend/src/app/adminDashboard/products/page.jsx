"use client";

import {
  Box,
  CheckCircle,
  ChevronDown,
  Edit,
  Eye,
  EyeOff,
  Filter,
  Info,
  MoreVertical,
  Package,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Truck,
  User,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import {
  useDeleteProductMutation,
  useGetAdminAllProductsQuery,
  useReviewPendingProductUpdateMutation,
  useUpdateFreeDeliveryStatusMutation,
  useUpdateProductByAdminMutation,
} from "../../../../redux/slices/adminApi/adminApi";

// Taka format helper function
const formatCurrency = (value) =>
  `৳${Number(value).toLocaleString("en-BD", { minimumFractionDigits: 2 })}`;

export default function AdminProductsPage() {
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);
  const {
    data: products = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetAdminAllProductsQuery();
  const [deleteProduct] = useDeleteProductMutation();
  const [updateProduct] = useUpdateProductByAdminMutation();
  const [updateFreeDeliveryStatus] = useUpdateFreeDeliveryStatusMutation();
  const [reviewPendingUpdate] = useReviewPendingProductUpdateMutation();
  // const [approveFlashsale] = useApproveFlashsaleMutation();

  const dropdownRef = useRef(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [vendorFilter, setVendorFilter] = useState("all");
  const [flashSaleProduct, setFlashSaleProduct] = useState(null);
  const [flashSalePrice, setFlashSalePrice] = useState("");
  const [showFlashSaleModal, setShowFlashSaleModal] = useState(false);

  const openFlashSaleModal = (product) => {
    setFlashSaleProduct(product);
    setShowFlashSaleModal(true);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // const fetchProducts = async () => {
  //   setLoading(true);
  //   try {
  //     const res = await axios.get(
  //       `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin`,
  //     );
  //     setProducts(res.data || []);
  //     setError(null);
  //   } catch (err) {
  //     setError("Failed to load products");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   fetchProducts();
  // }, []);

  const handleToggleVisibility = async (product) => {
    try {
      await updateProduct({
        id: product._id,
        data: { isHidden: !product.isHidden },
      }).unwrap();
      refetch();

      setOpenDropdown(null);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Visibility Updated",
        timer: 1500,
      });
    } catch (err) {
      Swal.fire("Error", "Update failed", "error");
    }
  };

  // ২. ডিলিট হ্যান্ডলার
  const handleDelete = async (id) => {
    setOpenDropdown(null);
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        await deleteProduct(id).unwrap();
        Swal.fire("Deleted!", "Product removed.", "success");
      } catch (err) {
        Swal.fire("Error", "Delete failed", "error");
      }
    }
  };

  // ৩. অ্যাপ্রুভ হ্যান্ডলার
  const handleApprove = async (id) => {
    try {
      await updateProduct({
        id,
        data: { approved: true, status: "approved" },
      }).unwrap();

      setOpenDropdown(null);
      Swal.fire("Success", "Product Accepted", "success");
    } catch (err) {
      Swal.fire("Error", "Approval failed", "error");
    }
  };

  const handleFreeDeliveryAction = async (product, action) => {
    try {
      await updateFreeDeliveryStatus({ id: product._id, action }).unwrap();
      setOpenDropdown(null);
      Swal.fire(
        "Updated",
        `Free delivery ${action} action completed successfully.`,
        "success",
      );
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err?.data?.message || "Free delivery update failed",
        "error",
      );
    }
  };

  // Pending Product Update Handlers
  const handleApprovePendingUpdate = async (id) => {
    setOpenDropdown(null);
    const result = await Swal.fire({
      title: "Approve Product Update?",
      text: "The vendor's changes will go live immediately.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      confirmButtonText: "Approve",
    });

    if (!result.isConfirmed) return;

    try {
      await reviewPendingUpdate({ id, action: "approve" }).unwrap();
      Swal.fire("Approved", "Product update applied successfully.", "success");
      refetch();
    } catch (err) {
      Swal.fire("Error", err?.data?.message || "Approval failed", "error");
    }
  };

  const handleRejectPendingUpdate = async (id) => {
    setOpenDropdown(null);
    const { value: reason } = await Swal.fire({
      title: "Reject Product Update",
      input: "textarea",
      inputLabel: "Reason for rejection (optional)",
      inputPlaceholder: "Tell the vendor why...",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Reject",
    });

    if (reason === undefined) return; // user cancelled

    try {
      await reviewPendingUpdate({
        id,
        action: "reject",
        rejectionReason: reason || "",
      }).unwrap();
      Swal.fire("Rejected", "Vendor has been notified.", "success");
      refetch();
    } catch (err) {
      Swal.fire("Error", err?.data?.message || "Rejection failed", "error");
    }
  };

  //  Flash Sale Handler

  const submitFlashSaleRequest = async () => {
    if (!flashSalePrice) {
      return Swal.fire("Error", "Enter flash sale price", "error");
    }

    try {
      await updateProduct({
        id: flashSaleProduct._id,
        data: {
          status: "flashSaleRequest",
          flashSalePrice: Number(flashSalePrice),
        },
      }).unwrap();

      Swal.fire("Success", "Flash sale request sent!", "success");

      setShowFlashSaleModal(false);
      setFlashSalePrice("");
      refetch();
    } catch (err) {
      Swal.fire("Error", "Failed to send request", "error");
    }
  };

  const removeFlashSale = async (product) => {
    try {
      await updateProduct({
        id: product._id,
        data: {
          status: "approved",
          flashSalePrice: null,
          startAt: null,
          endAt: null,
        },
      }).unwrap();

      Swal.fire("Removed", "Flash sale removed", "success");

      refetch();
    } catch (err) {
      Swal.fire("Error", "Failed to remove flash sale", "error");
    }
  };

  // Unique vendor list (for filter dropdown)
  const vendorList = [
    ...new Map(
      products
        .filter((p) => p.vendorId)
        .map((p) => [
          p.vendorId,
          {
            id: p.vendorId,
            name: p.vendorName || p.vendorEmail || "Unknown Vendor",
          },
        ]),
    ).values(),
  ];

  const filteredProducts = [...products]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter((p) => {
      const matchesSearch =
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.vendorEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.vendorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.vendorId?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "accepted" && p.approved) ||
        (statusFilter === "pending" && !p.approved);

      const matchesVisibility =
        visibilityFilter === "all" ||
        (visibilityFilter === "visible" && !p.isHidden) ||
        (visibilityFilter === "hidden" && p.isHidden);

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in" && p.stock > 10) ||
        (stockFilter === "low" && p.stock > 0 && p.stock < 10) ||
        (stockFilter === "out" && p.stock === 0);
      const matchesVendor =
        vendorFilter === "all" || p.vendorId === vendorFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesVisibility &&
        matchesStock &&
        matchesVendor
      );
    });

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const { _id, ...rest } = editingProduct;

      const payload = {
        ...rest,
        storeId: editingProduct.storeId,
        cityId: editingProduct.cityId,
        price: parseFloat(editingProduct.price),
        stock: parseInt(editingProduct.stock),
        originalPrice: parseFloat(editingProduct.originalPrice || 0),
        weight: parseFloat(editingProduct.weight || 0),
        dimensions: {
          width: parseFloat(editingProduct.dimensions?.width || 0),
          height: parseFloat(editingProduct.dimensions?.height || 0),
          depth: parseFloat(editingProduct.dimensions?.depth || 0),
        },
      };

      await updateProduct({ id: _id, data: payload }).unwrap();

      // ২. স্টেট আপডেট (এতে পজিশন ঠিক থাকবে)

      setEditingProduct(null);
      Swal.fire("Success", "Product updated!", "success");
    } catch (err) {
      console.error("Update Error:", err);
      Swal.fire("Error", "Update failed!", "error");
    }
  };

  return (
    <div className="py-8 px-2 md:px-4  min-h-screen">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-5 flex flex-col md:flex-row md:items-center justify-between  gap-3 md:gap-6">
        <div>
          <h1 className=" text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
            <div className=" p-1 md:p-2 bg-[#FD5B1D]/10 rounded-lg">
              <Package className="text-primary " size={28} />
            </div>
            Inventory Management
          </h1>
          <p className="text-gray-500 mt-1  text-xs md:text-sm md:ml-10 italic">
            Control your marketplace products and visibility.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-[#FD5B1D] transition-colors" />
            <input
              type="text"
              placeholder="Search products..."
              className="pl-12 pr-6 py-1.5  md:py-2 bg-white border-0 ring-1 ring-gray-200 rounded-2xl focus:ring-2 focus:ring-[#FD5B1D] outline-none transition-all w-full md:w-80 shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => refetch()} className="...">
            <RefreshCw
              className={`w-5 h-5 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:gap-4 mb-5">
        {/* Header with Icon */}
        <div className="flex items-center gap-2 pr-2 border-r border-gray-200 hidden md:flex">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-semibold text-gray-600">Filters:</span>
        </div>

        {/* Status Filter */}
        <div className="group relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-500 transition-colors">
            <CheckCircle className="w-4 h-4" />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none pl-10 pr-10 py-1.5 md:py-2.5 bg-white hover:bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-300 cursor-pointer outline-none"
          >
            <option value="all">All Status</option>
            <option value="accepted">Accepted</option>
            <option value="pending">Pending</option>
            <option value="flashsale">FlashSale</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none group-hover:translate-y-[-40%] transition-transform" />
        </div>

        {/* Visibility Filter */}
        <div className="group relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-indigo-500 transition-colors">
            <Eye className="w-4 h-4" />
          </div>
          <select
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value)}
            className="appearance-none pl-10 pr-10  py-1.5 md:py-2.5 bg-white hover:bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all duration-300 cursor-pointer outline-none"
          >
            <option value="all">All Visibility</option>
            <option value="visible">Visible</option>
            <option value="hidden">Hidden</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none transition-transform" />
        </div>

        {/* Stock Filter */}
        <div className="group relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-emerald-500 transition-colors">
            <Box className="w-4 h-4" />
          </div>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="appearance-none pl-10 pr-10  py-1.5 md:py-2.5 bg-white hover:bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all duration-300 cursor-pointer outline-none"
          >
            <option value="all">All Stock</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock (&lt; 10)</option>
            <option value="out">Out of Stock</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none transition-transform" />
        </div>

        {/* Vendor Filter */}
        <div className="group relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-purple-500 transition-colors">
            <User className="w-4 h-4" />
          </div>
          <select
            value={vendorFilter}
            onChange={(e) => setVendorFilter(e.target.value)}
            className="appearance-none pl-10 pr-10  py-1.5 md:py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all duration-300 cursor-pointer outline-none"
          >
            <option value="all">All Vendors</option>

            {vendorList.map((vendor) => (
              <option key={vendor.id} value={vendor.id}>
                {vendor.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none transition-transform" />
        </div>
      </div>

      {/* Table Section */}
      <div className="max-w-7xl mx-auto bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-visible">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-24 text-gray-400">
            <RefreshCw className="animate-spin mb-4" size={40} /> Loading
            Catalog...
          </div>
        ) : (
          <div className="overflow-x-auto overflow-visible">
            <table className="w-full text-left border-separate border-spacing-0">
              <thead>
                <tr className="text-gray-400 text-[11px] font-bold uppercase tracking-[0.1em] bg-gray-50/50">
                  <th className="px-8 py-5 border-b border-gray-100">
                    Product Detail
                  </th>
                  <th className="px-6 py-5 border-b border-gray-100 hidden md:table-cell">
                    Vendor
                  </th>
                  <th className="px-6 py-5 border-b border-gray-100">Price</th>
                  <th className="px-6 py-5 border-b border-gray-100">Stock</th>
                  <th className="px-6 py-5 border-b border-gray-100">Status</th>
                  <th className="px-8 py-5 border-b border-gray-100 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredProducts.map((product) => (
                  <tr
                    key={product._id}
                    className="group hover:bg-gray-50/50 transition-all"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0 shadow-sm transition-transform group-hover:scale-105">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package className="w-full h-full p-3 text-gray-300" />
                          )}
                        </div>
                        <div className="max-w-[180px]">
                          <p className="font-bold text-gray-900 leading-tight truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 truncate">
                            {product.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 hidden md:table-cell">
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                        <User size={14} className="text-gray-300" />
                        <span className="truncate max-w-[120px]">
                          {product.vendorEmail || "Admin"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 font-bold text-gray-800">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold ${product.stock < 10 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}
                      >
                        {product.stock} in Stock
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`w-fit px-2.5 py-1 rounded-md text-[10px] font-bold  uppercase tracking-tighter ${product.approved ? "bg-green-50 text-green-600" : "bg-amber-100 text-amber-700"}`}
                        >
                          {product.approved ? "Accepted" : "Pending"}
                        </span>
                        {product?.freeDelivery?.isActive && (
                          <span className="w-fit bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-2.5 py-1 rounded-md uppercase flex items-center gap-1">
                            <Truck size={12} /> Free Delivery Active
                          </span>
                        )}
                        {product?.freeDelivery?.requestStatus === "pending" && (
                          <span className="w-fit bg-blue-50 text-blue-700 text-[10px] font-semibold px-2.5 py-1 rounded-md uppercase">
                            Request Pending:{" "}
                            {product?.freeDelivery?.requestedStatus || "active"}
                          </span>
                        )}
                        {product.isHidden && (
                          <span className="w-fit bg-gray-100 text-gray-500 text-[10px] font-semibold px-2.5 py-1 rounded-md uppercase">
                            Hidden
                          </span>
                        )}
                        {product?.pendingUpdate?.status === "pending" && (
                          <span className="w-fit bg-indigo-50 text-indigo-700 text-[10px] font-semibold px-2.5 py-1 rounded-md uppercase animate-pulse">
                            ✏️ Update Pending Review
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right relative overflow-visible">
                      <button
                        onClick={() =>
                          setOpenDropdown(
                            openDropdown === product._id ? null : product._id,
                          )
                        }
                        className="p-2 hover:bg-gray-200 rounded-xl transition-colors text-gray-400 hover:text-gray-600"
                      >
                        <MoreVertical size={20} />
                      </button>

                      {openDropdown === product._id && (
                        <div
                          ref={dropdownRef}
                          className="absolute right-8 top-14 w-48 bg-white rounded-2xl shadow-2xl border border-gray-100 z-[90] overflow-hidden animate-in fade-in zoom-in duration-150 py-2"
                        >
                          {!product.approved && (
                            <button
                              onClick={() => handleApprove(product._id)}
                              className="w-full px-4 py-2.5 text-left text-sm font-medium text-emerald-600 hover:bg-emerald-50 flex items-center gap-3"
                            >
                              <CheckCircle size={16} /> Accept Product
                            </button>
                          )}
                          {product?.freeDelivery?.requestStatus ===
                            "pending" && (
                            <>
                              <button
                                onClick={() =>
                                  handleFreeDeliveryAction(product, "approve")
                                }
                                className="w-full px-4 py-2.5 text-left text-sm font-medium text-emerald-600 hover:bg-emerald-50 flex items-center gap-3"
                              >
                                <Truck size={16} /> Approve Free Delivery
                                Request
                              </button>
                              <button
                                onClick={() =>
                                  handleFreeDeliveryAction(product, "reject")
                                }
                                className="w-full px-4 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-3"
                              >
                                <X size={16} /> Reject Free Delivery Request
                              </button>
                            </>
                          )}
                          {product?.pendingUpdate?.status === "pending" && (
                            <>
                              <button
                                onClick={() =>
                                  handleApprovePendingUpdate(product._id)
                                }
                                className="w-full px-4 py-2.5 text-left text-sm font-medium text-emerald-600 hover:bg-emerald-50 flex items-center gap-3"
                              >
                                <CheckCircle size={16} /> Approve Product Update
                              </button>
                              <button
                                onClick={() =>
                                  handleRejectPendingUpdate(product._id)
                                }
                                className="w-full px-4 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-3"
                              >
                                <X size={16} /> Reject Product Update
                              </button>
                            </>
                          )}
                          <button
                            onClick={() =>
                              handleFreeDeliveryAction(
                                product,
                                product?.freeDelivery?.isActive
                                  ? "deactivate"
                                  : "activate",
                              )
                            }
                            className="w-full px-4 py-2.5 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50 flex items-center gap-3"
                          >
                            <Truck size={16} />
                            {product?.freeDelivery?.isActive
                              ? "Deactivate Free Delivery"
                              : "Activate Free Delivery"}
                          </button>
                          <button
                            onClick={() => handleToggleVisibility(product)}
                            className="w-full px-4 py-2.5 text-left text-sm font-medium text-blue-600 hover:bg-blue-50 flex items-center gap-3"
                          >
                            {product.isHidden ? (
                              <>
                                <Eye size={16} /> Make Visible
                              </>
                            ) : (
                              <>
                                <EyeOff size={16} /> Hide Product
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setSelected(product);
                              setOpenDropdown(null);
                            }}
                            className="w-full px-4 py-2.5 text-left text-sm font-medium text-gray-600 hover:bg-gray-50 flex items-center gap-3"
                          >
                            <Info size={16} /> View Details
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              console.log("Edit button clicked:", product);
                              setEditingProduct(product);
                              setOpenDropdown(null);
                            }}
                            className="w-full px-4 py-2.5 text-left text-sm font-medium text-amber-600 hover:bg-amber-50 flex items-center gap-3"
                          >
                            <Edit size={16} /> Edit Product
                          </button>

                          {/* flashsale button */}
                          {product.status === "approved" && (
                            <button
                              onClick={() => openFlashSaleModal(product)}
                              className="w-full px-4 py-2.5 text-left text-sm font-medium text-purple-600 hover:bg-purple-50 flex items-center gap-3"
                            >
                              <Zap size={16} /> Move To Flash Sale
                            </button>
                          )}

                          {product.status === "flashSaleRequest" && (
                            <button
                              onClick={() => removeFlashSale(product)}
                              className="w-full px-4 py-2.5 text-left text-sm font-medium text-purple-600 hover:bg-purple-50 flex items-center gap-3"
                            >
                              <X size={17} /> Remove FlashSale Request
                            </button>
                          )}

                          <hr className="my-1 border-gray-50" />
                          <button
                            onClick={() => handleDelete(product._id)}
                            className="w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-3"
                          >
                            <Trash2 size={16} /> Delete Product
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <>
          {/* Desktop Modal */}
          <div className="hidden md:flex fixed inset-0 z-[100] items-center justify-center p-4 bg-gray-900/40 backdrop-blur-md transition-all">
            <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row relative animate-in fade-in zoom-in duration-300">
              {/* Close Button */}
              <button
                onClick={() => setSelected(null)}
                className="absolute top-6 right-6 z-20 p-2 bg-white/80 backdrop-blur rounded-full shadow-lg hover:bg-red-50 hover:text-red-500 transition-all"
              >
                <X size={20} />
              </button>

              {/* Left Side: Product Image & Quick Badges */}
              <div className="w-full md:w-5/12 h-80 md:h-[600px] bg-gray-50 relative">
                {selected.imageUrl ? (
                  <img
                    src={selected.imageUrl}
                    className="w-full h-full object-cover"
                    alt={selected.name}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-300">
                    <Package size={80} />
                  </div>
                )}
                <div className="absolute bottom-6 left-6 flex flex-wrap gap-2">
                  <span className="bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-[11px] font-bold shadow-sm">
                    SKU: {selected.sku || "N/A"}
                  </span>
                  <span className="bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-[11px] font-bold shadow-sm text-blue-600">
                    Weight: {selected.weight}kg
                  </span>
                </div>
              </div>

              {/* Right Side: Details */}
              <div className="w-full md:w-7/12 p-8 md:p-12 overflow-y-auto max-h-[90vh]">
                {/* Category & Brand */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {selected.category}
                  </span>
                  {selected.brand && (
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                      {selected.brand}
                    </span>
                  )}
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
                  {selected.name}
                </h2>
                <div className="flex items-center gap-4 mb-6">
                  <p className="text-3xl font-bold text-primary">
                    {formatCurrency(selected.price)}
                  </p>
                  {selected.originalPrice > selected.price && (
                    <p className="text-lg text-gray-400 line-through">
                      {formatCurrency(selected.originalPrice)}
                    </p>
                  )}
                </div>

                <div className="space-y-8">
                  {/* Main Description */}
                  <section>
                    <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Info size={14} /> Description
                    </h4>
                    <p className="text-gray-600 text-sm leading-relaxed border-l-2 border-gray-100 pl-4">
                      {selected.description}
                    </p>
                  </section>

                  {/* Product Specifications Grid */}
                  <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: "Model", val: selected.model },
                      {
                        label: "Stock",
                        val: selected.stock,
                        color:
                          selected.stock < 10
                            ? "text-red-600"
                            : "text-green-600",
                      },
                      { label: "Size", val: selected.size },
                      { label: "Color", val: selected.color },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-50/80 p-3 rounded-2xl border border-gray-100"
                      >
                        <p className="text-[9px] font-bold text-gray-400 uppercase mb-1">
                          {item.label}
                        </p>
                        <p
                          className={`text-xs font-bold ${item.color || "text-gray-800"}`}
                        >
                          {item.val || "—"}
                        </p>
                      </div>
                    ))}
                  </section>

                  {/* Dimensions Section */}
                  {selected.dimensions && (
                    <section className="bg-orange-50/30 p-5 rounded-[1.5rem] border border-orange-100">
                      <h4 className="text-[11px] font-bold text-orange-800 uppercase tracking-widest mb-3">
                        Dimensions (W x H x D)
                      </h4>
                      <div className="flex gap-6 text-sm font-medium text-orange-900">
                        <div className="flex flex-col">
                          {" "}
                          <span className="text-[10px] text-orange-400 font-bold uppercase">
                            Width
                          </span>{" "}
                          {selected.dimensions.width} cm{" "}
                        </div>
                        <div className="flex flex-col">
                          {" "}
                          <span className="text-[10px] text-orange-400 font-bold uppercase">
                            Height
                          </span>{" "}
                          {selected.dimensions.height} cm{" "}
                        </div>
                        <div className="flex flex-col">
                          {" "}
                          <span className="text-[10px] text-orange-400 font-bold uppercase">
                            Depth
                          </span>{" "}
                          {selected.dimensions.depth} cm{" "}
                        </div>
                      </div>
                    </section>
                  )}

                  {/* Policies Section */}
                  <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                        Return Policy
                      </h4>
                      <p className="text-[13px] text-gray-600 italic">
                        "
                        {selected.returnPolicy ||
                          "No specific policy provided."}
                        "
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                        Warranty Policy
                      </h4>
                      <p className="text-[13px] text-gray-600 italic">
                        "
                        {selected.warntyPolicy ||
                          "No warranty details available."}
                        "
                      </p>
                    </div>
                  </section>

                  {/* Vendor Info Section */}
                  <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden ring-2 ring-gray-50">
                        {selected.vendorImage ? (
                          <img
                            src={selected.vendorImage}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-full h-full p-2 text-gray-300" />
                        )}
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">
                          Vendor
                        </p>
                        <p className="text-sm font-bold text-gray-900">
                          {selected.vendorName || "Bazarica Admin"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelected(null)}
                      className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all active:scale-95 text-sm"
                    >
                      Close Preview
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Modal */}
          <div className="md:hidden fixed inset-0 z-[100] bg-white overflow-y-auto">
            {/* Mobile Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 flex items-center justify-between p-4 z-10">
              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <X size={20} />
              </button>
              <span className="text-sm font-medium text-gray-700">
                Product Details
              </span>
              <div className="w-10"></div> {/* Spacer for alignment */}
            </div>

            {/* Mobile Content */}
            <div className="pb-20">
              {/* Product Image */}
              <div className="relative bg-gray-50 h-64">
                {selected.imageUrl ? (
                  <img
                    src={selected.imageUrl}
                    className="w-full h-full object-contain"
                    alt={selected.name}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-300">
                    <Package size={60} />
                  </div>
                )}
                {/* Badges */}
                <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                  <span className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-[10px] font-bold shadow-sm flex-1 text-center">
                    SKU: {selected.sku || "N/A"}
                  </span>
                  <span className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-[10px] font-bold shadow-sm flex-1 text-center text-blue-600">
                    Weight: {selected.weight}kg
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-6">
                {/* Category & Brand */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {selected.category}
                  </span>
                  {selected.brand && (
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                      {selected.brand}
                    </span>
                  )}
                </div>

                {/* Product Name */}
                <h2 className="text-xl font-bold text-gray-900">
                  {selected.name}
                </h2>

                {/* Price */}
                <div className="flex items-center gap-3">
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(selected.price)}
                  </p>
                  {selected.originalPrice > selected.price && (
                    <p className="text-base text-gray-400 line-through">
                      {formatCurrency(selected.originalPrice)}
                    </p>
                  )}
                </div>

                {/* Description */}
                <section>
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <Info size={12} /> Description
                  </h4>
                  <p className="text-gray-600 text-sm leading-relaxed border-l-2 border-gray-100 pl-3">
                    {selected.description}
                  </p>
                </section>

                {/* Specifications */}
                <section>
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                    Specifications
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: "Model", val: selected.model },
                      {
                        label: "Stock",
                        val: selected.stock,
                        color:
                          selected.stock < 10
                            ? "text-red-600"
                            : "text-green-600",
                      },
                      { label: "Size", val: selected.size },
                      { label: "Color", val: selected.color },
                    ].map((item, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-xl">
                        <p className="text-[9px] font-bold text-gray-400 uppercase">
                          {item.label}
                        </p>
                        <p
                          className={`text-sm font-bold mt-1 ${item.color || "text-gray-800"}`}
                        >
                          {item.val || "—"}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Dimensions */}
                {selected.dimensions && (
                  <section className="bg-orange-50/50 p-4 rounded-xl border border-orange-100">
                    <h4 className="text-[11px] font-bold text-orange-800 uppercase tracking-widest mb-2">
                      Dimensions
                    </h4>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center">
                        <span className="text-[10px] text-orange-500 font-bold uppercase block">
                          Width
                        </span>
                        <span className="text-sm font-bold text-orange-900">
                          {selected.dimensions.width}cm
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] text-orange-500 font-bold uppercase block">
                          Height
                        </span>
                        <span className="text-sm font-bold text-orange-900">
                          {selected.dimensions.height}cm
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] text-orange-500 font-bold uppercase block">
                          Depth
                        </span>
                        <span className="text-sm font-bold text-orange-900">
                          {selected.dimensions.depth}cm
                        </span>
                      </div>
                    </div>
                  </section>
                )}

                {/* Policies */}
                <section className="space-y-4">
                  <div>
                    <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                      Return Policy
                    </h4>
                    <p className="text-[13px] text-gray-600 bg-gray-50 p-3 rounded-lg">
                      "{selected.returnPolicy || "No specific policy provided."}
                      "
                    </p>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                      Warranty Policy
                    </h4>
                    <p className="text-[13px] text-gray-600 bg-gray-50 p-3 rounded-lg">
                      "
                      {selected.warntyPolicy ||
                        "No warranty details available."}
                      "
                    </p>
                  </div>
                </section>

                {/* Vendor Info */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                    Vendor Information
                  </h4>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-12 h-12 rounded-full bg-gray-100 overflow-hidden ring-2 ring-white">
                      {selected.vendorImage ? (
                        <img
                          src={selected.vendorImage}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-full h-full p-2 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {selected.vendorName || "Bazarica Admin"}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        Verified Vendor
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Fixed Bottom Button */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
              <button
                onClick={() => setSelected(null)}
                className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors text-sm"
              >
                Close Preview
              </button>
            </div>
          </div>
        </>
      )}

      {/* Edit Modal */}

      {editingProduct && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-3xl my-8 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  Edit Product
                </h3>
                <p className="text-xs text-gray-500">
                  Update product details and specifications
                </p>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-2 hover:bg-white hover:shadow-md rounded-full transition-all text-gray-400 hover:text-red-500"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleEditSubmit}
              className="p-6 space-y-6 max-h-[70vh] overflow-y-auto"
            >
              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-primary border-l-4 border-primary pl-2 uppercase tracking-wider">
                  Basic Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Product Name
                    </label>
                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
                      value={editingProduct.name || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Category
                    </label>
                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.category || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          category: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Brand
                    </label>
                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.brand || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          brand: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      SKU
                    </label>
                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.sku || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          sku: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Pricing & Stock */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-primary border-l-4 border-primary pl-2 uppercase tracking-wider">
                  Pricing & Inventory
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Price (৳)
                    </label>
                    <input
                      type="number"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none font-semibold text-primary"
                      value={editingProduct.price || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Original Price (৳)
                    </label>
                    <input
                      type="number"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.originalPrice || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          originalPrice: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Stock Amount
                    </label>
                    <input
                      type="number"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.stock || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stock: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-primary border-l-4 border-primary pl-2 uppercase tracking-wider">
                  Specifications & Dimensions
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Color
                    </label>
                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.color || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          color: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Size
                    </label>
                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.size || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          size: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.weight || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          weight: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Model
                    </label>
                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.model || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          model: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                {/* Nested Dimensions */}
                <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">
                      Width
                    </label>
                    <input
                      type="number"
                      placeholder="W"
                      className="w-full mt-1 p-2 bg-white border border-gray-200 rounded-lg outline-none"
                      value={editingProduct.dimensions?.width || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          dimensions: {
                            ...editingProduct.dimensions,
                            width: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">
                      Height
                    </label>
                    <input
                      type="number"
                      placeholder="H"
                      className="w-full mt-1 p-2 bg-white border border-gray-200 rounded-lg outline-none"
                      value={editingProduct.dimensions?.height || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          dimensions: {
                            ...editingProduct.dimensions,
                            height: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">
                      Depth
                    </label>
                    <input
                      type="number"
                      placeholder="D"
                      className="w-full mt-1 p-2 bg-white border border-gray-200 rounded-lg outline-none"
                      value={editingProduct.dimensions?.depth || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          dimensions: {
                            ...editingProduct.dimensions,
                            depth: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Seller Data */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-primary border-l-4 border-primary pl-2 uppercase tracking-wider">
                  Seller Data
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Store ID */}
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Store ID
                    </label>

                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.storeId || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          storeId: e.target.value,
                        })
                      }
                    />
                  </div>
                  {/* City Id */}

                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      City Id
                    </label>

                    <input
                      type="text"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.cityId || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          cityId: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Policies & Descriptions */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-primary border-l-4 border-primary pl-2 uppercase tracking-wider">
                  Policies & Descriptions
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Return Policy
                    </label>
                    <textarea
                      rows="2"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.returnPolicy || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          returnPolicy: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                      Warranty Policy
                    </label>
                    <textarea
                      rows="2"
                      className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      value={editingProduct.warntyPolicy || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          warntyPolicy: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase ml-1">
                    Product Description
                  </label>
                  <textarea
                    rows="4"
                    className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    value={editingProduct.description || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-6 sticky bottom-0 bg-white pb-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 py-3.5 border border-gray-200 text-gray-600 rounded-2xl font-bold hover:bg-gray-50 transition-all active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black shadow-xl shadow-gray-200 transition-all active:scale-95"
                >
                  Save Product Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Show flashale */}

      {showFlashSaleModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-2xl w-[400px]">
            <h3 className="text-lg font-bold flex items-center-safe gap-1 mb-4">
              {" "}
              <Star size={17} className="text-primary font-bold" /> Set Flash
              Sale Price
            </h3>

            <input
              type="number"
              placeholder="Enter flash sale price"
              className="w-full border px-4 py-2  rounded-full mb-4"
              value={flashSalePrice}
              onChange={(e) => setFlashSalePrice(e.target.value)}
            />

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowFlashSaleModal(false)}
                className="px-4 py-2 bg-gray-200 rounded-full"
              >
                Cancel
              </button>

              <button
                onClick={submitFlashSaleRequest}
                className="px-4 py-2 bg-primary text-white rounded-full"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
