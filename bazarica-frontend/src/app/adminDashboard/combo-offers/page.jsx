"use client";

import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Layers3,
  PauseCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  useAdminUpdateComboMutation,
  useGetAdminCombosQuery,
} from "../../../../redux/slices/comboApi/comboApi";

export default function AdminComboOffersPage() {
  const { data: combos = [], isLoading, refetch } = useGetAdminCombosQuery();
  const [adminUpdateCombo, { isLoading: updating }] =
    useAdminUpdateComboMutation();

  const pendingCombos = combos.filter(
    (combo) => combo.latestRequest?.status === "pending",
  );
  const liveCombos = combos.filter((combo) => combo.isApproved);

  const handleAction = async (combo, action) => {
    try {
      await adminUpdateCombo({ id: combo._id, action }).unwrap();
      Swal.fire("Updated", `Combo ${action} request completed.`, "success");
      refetch();
    } catch (error) {
      Swal.fire(
        "Error",
        error?.data?.message || "Failed to update combo",
        "error",
      );
    }
  };

  if (isLoading) {
    return (
      <div className="p-10 text-center text-slate-500">
        Loading combo offers...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Admin Review
              </p>
              <h1 className="mt-2 text-3xl font-black text-slate-900">
                Combo Offer Centre
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Review vendor combo requests and control which bundles stay live
                on the storefront.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 px-4 py-3 text-sm font-bold text-primary">
                {pendingCombos.length} pending
              </div>
              <div className="rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-700">
                {liveCombos.filter((combo) => combo.isActive).length} live
              </div>
              <Button variant="outline" onClick={refetch}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>
        </div>

        <section className="space-y-4">
          <SectionTitle
            title="Pending Requests"
            subtitle="Approve or reject new, edited, or status-change combo requests."
          />
          {pendingCombos.length === 0 ? (
            <EmptyState message="No pending combo requests." />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {pendingCombos.map((combo) => {
                const version =
                  combo.latestRequest?.version || combo.currentVersion;

                return (
                  <ComboCard
                    key={combo._id}
                    combo={combo}
                    version={version}
                    actions={
                      <div className="flex flex-wrap gap-3">
                        <Button
                          onClick={() => handleAction(combo, "approve")}
                          disabled={updating}
                        >
                          <ShieldCheck className="mr-2 h-4 w-4" />
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleAction(combo, "reject")}
                          disabled={updating}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    }
                  />
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <SectionTitle
            title="Approved Combos"
            subtitle="Toggle live status for approved combo offers."
          />
          {liveCombos.length === 0 ? (
            <EmptyState message="No approved combos yet." />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {liveCombos.map((combo) => (
                <ComboCard
                  key={combo._id}
                  combo={combo}
                  version={combo.currentVersion}
                  actions={
                    <div className="flex flex-wrap gap-3">
                      <Button
                        onClick={() =>
                          handleAction(
                            combo,
                            combo.isActive ? "deactivate" : "activate",
                          )
                        }
                        disabled={updating}
                        variant={combo.isActive ? "outline" : "default"}
                      >
                        {combo.isActive ? (
                          <PauseCircle className="mr-2 h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                        )}
                        {combo.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ComboCard({ combo, version, actions }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {version?.comboName || "Combo offer"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Vendor: {combo.vendorName}
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Badge>
            {combo.latestRequest?.status === "pending"
              ? `Pending ${combo.latestRequest?.type}`
              : combo.isActive
                ? "Active"
                : "Inactive"}
          </Badge>
          {combo.isApproved ? (
            <Badge tone="success">Approved</Badge>
          ) : (
            <Badge tone="warning">Awaiting approval</Badge>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
        <div className="flex items-center justify-between">
          <span>Combo price</span>
          <span className="font-bold text-slate-900">
            ৳{Number(version?.comboPrice || 0).toLocaleString()}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span>Combined product total</span>
          <span className="font-semibold">
            ৳{Number(version?.totalOriginalPrice || 0).toLocaleString()}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span>Products included</span>
          <span className="font-semibold">{version?.items?.length || 0}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {version?.items?.map((item) => (
          <span
            key={item.productId}
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
          >
            {item.name}
          </span>
        ))}
      </div>

      <div className="mt-5">{actions}</div>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
      <Layers3 className="mx-auto h-8 w-8 text-slate-400" />
      <p className="mt-3 text-sm font-medium">{message}</p>
    </div>
  );
}

function Badge({ children, tone = "default" }) {
  const className =
    tone === "success"
      ? "bg-emerald-100 text-emerald-700"
      : tone === "warning"
        ? "bg-amber-100 text-amber-700"
        : "bg-primary/10 text-primary";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${className}`}>
      {children}
    </span>
  );
}
