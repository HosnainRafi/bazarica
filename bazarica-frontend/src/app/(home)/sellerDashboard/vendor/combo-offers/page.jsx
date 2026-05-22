"use client";

import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import Swal from "sweetalert2";
import { CheckCircle2, Layers3, PackagePlus, PauseCircle, Send, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGetSellerProductsQuery } from "../../../../../../redux/slices/sellerApi/sellerApi";
import {
  useCreateComboMutation,
  useGetVendorCombosQuery,
  useRequestComboEditMutation,
  useRequestComboStatusMutation,
} from "../../../../../../redux/slices/comboApi/comboApi";

const getEffectivePrice = (product) =>
  product?.status === "flashSale" && product?.flashSalePrice
    ? Number(product.flashSalePrice)
    : Number(product?.price || 0);

const getVersionForEditing = (combo) => combo?.latestRequest?.version || combo?.currentVersion;

export default function SellerComboOffersPage() {
  const { data: session } = useSession();
  const vendorId = session?.user?.id;
  const [comboName, setComboName] = useState("");
  const [comboPrice, setComboPrice] = useState("");
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [editingComboId, setEditingComboId] = useState(null);

  const { data: products = [] } = useGetSellerProductsQuery(vendorId, {
    skip: !vendorId,
  });
  const { data: combos = [], refetch } = useGetVendorCombosQuery(vendorId, {
    skip: !vendorId,
  });
  const [createCombo, { isLoading: creating }] = useCreateComboMutation();
  const [requestComboEdit, { isLoading: editing }] = useRequestComboEditMutation();
  const [requestComboStatus, { isLoading: requestingStatus }] = useRequestComboStatusMutation();

  const eligibleProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          ["approved", "flashSale"].includes(product.status) && product.isHidden !== true,
      ),
    [products],
  );

  const selectedProducts = useMemo(
    () => eligibleProducts.filter((product) => selectedProductIds.includes(product._id)),
    [eligibleProducts, selectedProductIds],
  );

  const selectedOriginalTotal = selectedProducts.reduce(
    (sum, product) => sum + getEffectivePrice(product),
    0,
  );

  const resetForm = () => {
    setComboName("");
    setComboPrice("");
    setSelectedProductIds([]);
    setEditingComboId(null);
  };

  const handleToggleProduct = (productId) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleSubmit = async () => {
    if (selectedProductIds.length < 3) {
      Swal.fire("Minimum 3 products", "Select at least three products for a combo.", "warning");
      return;
    }

    const payload = {
      comboName,
      comboPrice: Number(comboPrice),
      productIds: selectedProductIds,
    };

    try {
      if (editingComboId) {
        await requestComboEdit({ id: editingComboId, ...payload }).unwrap();
        Swal.fire("Request sent", "Combo edit request submitted for admin approval.", "success");
      } else {
        await createCombo(payload).unwrap();
        Swal.fire("Request sent", "Combo offer submitted for admin approval.", "success");
      }

      resetForm();
      refetch();
    } catch (error) {
      Swal.fire(
        "Error",
        error?.data?.message || "Failed to submit combo request",
        "error",
      );
    }
  };

  const handleEditCombo = (combo) => {
    const version = getVersionForEditing(combo);

    if (!version) {
      return;
    }

    setEditingComboId(combo._id);
    setComboName(version.comboName || "");
    setComboPrice(String(version.comboPrice || ""));
    setSelectedProductIds(version.productIds || []);
  };

  const handleRequestStatus = async (combo) => {
    const requestedStatus = combo.isActive ? "inactive" : "active";

    try {
      await requestComboStatus({ id: combo._id, requestedStatus }).unwrap();
      Swal.fire(
        "Request sent",
        `Combo ${requestedStatus} request submitted for admin approval.",
        "success",
      );
      refetch();
    } catch (error) {
      Swal.fire(
        "Error",
        error?.data?.message || "Failed to submit combo status request",
        "error",
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Vendor Control
              </p>
              <h1 className="mt-2 text-3xl font-black text-slate-900">
                Combo Offers
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-slate-500">
                Build a bundle from at least three approved products, set a lower total price, and send it to admin for approval.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              <StatCard label="Eligible Products" value={eligibleProducts.length} icon={<PackagePlus className="h-4 w-4" />} />
              <StatCard label="Your Combos" value={combos.length} icon={<Layers3 className="h-4 w-4" />} />
              <StatCard label="Pending" value={combos.filter((combo) => combo.latestRequest?.status === "pending").length} icon={<Send className="h-4 w-4" />} />
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingComboId ? "Edit Combo Request" : "Create New Combo"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Combo price must be lower than the combined product total.
                </p>
              </div>

              {editingComboId ? (
                <Button variant="outline" onClick={resetForm}>
                  Cancel edit
                </Button>
              ) : null}
            </div>

            <div className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label>Combo name</Label>
                <Input
                  value={comboName}
                  onChange={(event) => setComboName(event.target.value)}
                  placeholder="Weekend essentials bundle"
                />
              </div>

              <div className="space-y-2">
                <Label>Combo price</Label>
                <Input
                  type="number"
                  min="1"
                  value={comboPrice}
                  onChange={(event) => setComboPrice(event.target.value)}
                  placeholder="Enter discounted combo price"
                />
                <p className="text-xs text-slate-500">
                  Selected product total: ৳{selectedOriginalTotal.toLocaleString()}.
                </p>
              </div>

              <div className="space-y-3">
                <Label>Select products</Label>
                <div className="grid gap-3 md:grid-cols-2">
                  {eligibleProducts.map((product) => {
                    const checked = selectedProductIds.includes(product._id);
                    const effectivePrice = getEffectivePrice(product);

                    return (
                      <label
                        key={product._id}
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                          checked
                            ? "border-primary bg-primary/5"
                            : "border-slate-200 bg-white hover:border-primary/40"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleProduct(product._id)}
                          className="mt-1 accent-primary"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-800">{product.name}</p>
                          <p className="mt-1 text-xs text-slate-500">{product.category}</p>
                          <div className="mt-2 flex items-center justify-between text-xs font-semibold">
                            <span className="text-primary">৳{effectivePrice.toLocaleString()}</span>
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-500">
                              {product.status === "flashSale" ? "Flash Sale" : "Approved"}
                            </span>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <Button onClick={handleSubmit} disabled={creating || editing} className="w-full md:w-auto">
                <Sparkles className="mr-2 h-4 w-4" />
                {editingComboId ? "Submit edit request" : "Submit combo request"}
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {combos.map((combo) => {
              const currentVersion = combo.currentVersion;
              const pendingVersion = combo.latestRequest?.status === "pending"
                ? combo.latestRequest?.version
                : null;

              return (
                <div key={combo._id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {currentVersion?.comboName || pendingVersion?.comboName || "Pending combo"}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {currentVersion?.items?.length || pendingVersion?.items?.length || 0} products included
                      </p>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                      <StatusChip>
                        {combo.isApproved ? "Approved" : "Awaiting first approval"}
                      </StatusChip>
                      <StatusChip tone={combo.isActive ? "success" : "muted"}>
                        {combo.isActive ? "Active" : "Inactive"}
                      </StatusChip>
                      {combo.latestRequest?.status === "pending" ? (
                        <StatusChip tone="warning">Pending {combo.latestRequest.type}</StatusChip>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
                      <span>Live combo price</span>
                      <span>৳{Number(currentVersion?.comboPrice || pendingVersion?.comboPrice || 0).toLocaleString()}</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Savings: ৳{Number(currentVersion?.savings || pendingVersion?.savings || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button variant="outline" onClick={() => handleEditCombo(combo)} disabled={combo.latestRequest?.status === "pending"}>
                      Edit request
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleRequestStatus(combo)}
                      disabled={
                        !combo.isApproved ||
                        combo.latestRequest?.status === "pending" ||
                        requestingStatus
                      }
                    >
                      {combo.isActive ? <PauseCircle className="mr-2 h-4 w-4" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                      Request {combo.isActive ? "inactive" : "active"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-2xl font-black text-slate-900">{value}</p>
    </div>
  );
}

function StatusChip({ children, tone = "default" }) {
  const toneClassName =
    tone === "success"
      ? "bg-emerald-100 text-emerald-700"
      : tone === "warning"
        ? "bg-amber-100 text-amber-700"
        : tone === "muted"
          ? "bg-slate-100 text-slate-600"
          : "bg-primary/10 text-primary";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${toneClassName}`}>
      {children}
    </span>
  );
}