"use client";

import React from "react";
import {
  X,
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  FileCheck,
  ShieldCheck,
  Truck,
  Calendar,
  Globe,
  BadgeInfo,
} from "lucide-react";

export default function RequestModal({ open, onClose, request }) {
  if (!open) return null;

  const courier = request?.courier;

  // Helper component for info rows
  const InfoRow = ({ icon: Icon, label, value, color = "text-gray-500" }) => (
    <div className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
      <div className={`mt-0.5 p-1.5 rounded-md bg-gray-50 ${color}`}>
        <Icon size={14} />
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400">
          {label}
        </p>
        <p className="text-sm font-semibold text-gray-800">{value || "N/A"}</p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop with Blur */}
      <div
        className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden z-10 flex flex-col animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="relative px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500 rounded-xl shadow-lg shadow-red-200">
              <BadgeInfo className="text-white w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Request Details
              </h3>
              <p className="text-xs text-gray-500 leading-none mt-1">
                Reviewing merchant submission
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {!request ? (
            <div className="py-10 text-center text-gray-400">
              No data available.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column: Personal & Business Info */}
              <div className="space-y-6">
                <section>
                  <h4 className="text-xs font-black text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <User size={14} /> Profile Information
                  </h4>
                  <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
                    <InfoRow
                      icon={User}
                      label="Applicant Name"
                      value={request.fullName}
                      color="text-blue-500"
                    />
                    <InfoRow
                      icon={Building2}
                      label="Company"
                      value={request.companyName}
                      color="text-indigo-500"
                    />
                    <InfoRow
                      icon={Mail}
                      label="Email Address"
                      value={request.email}
                      color="text-rose-500"
                    />
                    <InfoRow
                      icon={Phone}
                      label="Phone"
                      value={request.phone}
                      color="text-emerald-500"
                    />
                  </div>
                </section>

                <section>
                  <h4 className="text-xs font-black text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <ShieldCheck size={14} /> Verification & Type
                  </h4>
                  <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
                    <InfoRow
                      icon={FileCheck}
                      label="NID / Trade License"
                      value={request.nidOrTradeLicense}
                      color="text-amber-500"
                    />
                    <InfoRow
                      icon={Globe}
                      label="Business Type"
                      value={
                        <div className="flex flex-wrap gap-1">
                          {request.businessCategory?.map((cat, index) => (
                            <span
                              key={index}
                              className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-xs border border-purple-100"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      }
                      color="text-purple-500"
                    />
                  </div>
                </section>
              </div>

              {/* Right Column: Address & Courier Info */}
              <div className="space-y-6">
                <section>
                  <h4 className="text-xs font-black text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <MapPin size={14} /> Business Address
                  </h4>
                  <div className="bg-gray-50/50 rounded-2xl border border-gray-100 p-4">
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div className="text-[11px] text-gray-500">
                        <strong>city:</strong> {request.city_name}
                      </div>
                      <div className="text-[11px] text-gray-500">
                        <strong>zone:</strong> {request.zone_name}
                      </div>
                      <div className="text-[11px] text-gray-500">
                        <strong>zone Id:</strong> {request.zone_id}
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">
                      <span className="text-gray-400 font-normal">Area:</span>{" "}
                      {request.area_name}
                    </p>
                    <p className="text-sm text-gray-700 font-medium mt-1">
                      <span className="text-gray-400 font-normal">
                        Area ID:
                      </span>{" "}
                      {request.area_id}
                    </p>
                    <div className="mt-3 pt-3 border-t border-gray-200/50">
                      <p className="text-xs text-gray-500 italic">
                        {request.address}
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h4 className="text-xs font-black text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Truck size={14} /> Courier Integration
                  </h4>
                  {courier ? (
                    <div className="bg-emerald-50/50 rounded-2xl border border-emerald-100 p-4">
                      <div className="flex justify-between mb-3">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded uppercase">
                          {courier.provider} Active
                        </span>
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs text-gray-600 flex justify-between">
                          <span>Store ID:</span>{" "}
                          <span className="font-bold text-gray-800">
                            {courier.storeId}
                          </span>
                        </p>
                        <p className="text-xs text-gray-600 flex justify-between">
                          <span>Area:</span>{" "}
                          <span className="font-bold text-gray-800">
                            {courier.areaName} ({courier.areaId})
                          </span>
                        </p>
                        <p className="text-xs text-gray-400 flex items-center gap-1 mt-2">
                          <Calendar size={10} />{" "}
                          {courier.createdAt
                            ? new Date(courier.createdAt).toLocaleString()
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-2xl border border-dashed border-gray-200 p-6 text-center">
                      <Truck className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                      <p className="text-xs text-gray-400 font-medium">
                        No courier data linked
                      </p>
                      {request.status !== "approved" && (
                        <p className="text-[10px] text-rose-400 font-bold mt-1 uppercase tracking-tight">
                          Pending Approval
                        </p>
                      )}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-white border border-gray-200 text-gray-600 text-sm font-bold rounded-xl hover:bg-gray-100 transition-all shadow-sm"
          >
            Close
          </button>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
      `}</style>
    </div>
  );
}
