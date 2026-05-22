import React from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Truck, 
  CreditCard, 
  AlertCircle, 
  CheckCircle2, 
  Scale,
  UserCheck,
  PackageCheck,
  DollarSign,
  UserX,
  RefreshCcw,
  Handshake
} from "lucide-react";

import PrintButton from "../seller-policy/components/PrintButton.jsx";

export const dynamic = "force-static";

const SellerPolicy = () => {
  const policies = [
    {
      id: 1,
      icon: <UserCheck className="w-6 h-6 text-orange-600" />,
      title: "1. Seller Registration",
      content: "All sellers must provide accurate and complete information during registration, including business details, contact information, and identification if required. Bazarica reserves the right to review, approve, or reject any seller application without prior notice."
    },
    {
      id: 2,
      icon: <FileText className="w-6 h-6 text-orange-600" />,
      title: "2. Product Listing",
      content: "Sellers are responsible for ensuring accurate descriptions, images, pricing, and stock. Strictly prohibited: Illegal items, counterfeit products, and items violating local laws. Bazarica may remove any violating products."
    },
    {
      id: 3,
      icon: <PackageCheck className="w-6 h-6 text-orange-600" />,
      title: "3. Pricing & Inventory",
      content: "Sellers must maintain correct prices and stock levels. Any pricing errors or misleading information may result in order cancellation or listing removal."
    },
    {
      id: 4,
      icon: <RefreshCcw className="w-6 h-6 text-orange-600" />,
      title: "4. Order Processing",
      content: "Once received, the seller must prepare the product within the required timeframe. Failure to process orders on time may result in penalties, temporary suspension, or cancellation of privileges."
    },
    {
      id: 5,
      icon: <Truck className="w-6 h-6 text-orange-600" />,
      title: "5. Delivery & Logistics",
      content: "Delivery may be managed by Bazarica or partners. Sellers must pack products properly to ensure safe delivery to customers."
    },
    {
      id: 6,
      icon: <DollarSign className="w-6 h-6 text-orange-600" />,
      title: "6. Commission & Service Fees",
      content: "Bazarica may charge a commission or service fee for each completed order. The structure may change depending on the marketplace policy."
    },
    {
      id: 7,
      icon: <CreditCard className="w-6 h-6 text-orange-600" />,
      title: "7. Payments & Settlement",
      content: "Seller payments will be processed according to Bazarica’s settlement schedule. Delays may occur due to disputes, returns, or policy violations."
    },
    {
      id: 8,
      icon: <RefreshCcw className="w-6 h-6 text-orange-600" />,
      title: "8. Returns & Refunds",
      content: "Sellers must cooperate in resolving customer complaints, returns, or refund requests in accordance with customer protection policies."
    },
    {
      id: 9,
      icon: <Handshake className="w-6 h-6 text-orange-600" />,
      title: "9. Seller Conduct",
      content: "Professional behavior is mandatory. Fraudulent activities, misleading listings, or abusive behavior lead to account suspension."
    },
    {
      id: 10,
      icon: <ShieldCheck className="w-6 h-6 text-orange-600" />,
      title: "10. Policy Updates",
      content: "Bazarica reserves the right to update these policies at any time. Sellers will be notified of major changes."
    },
    {
      id: 11,
      icon: <UserX className="w-6 h-6 text-red-600" />,
      title: "11. Account Suspension or Termination",
      content: "If a seller violates any policies, the account may be suspended or permanently terminated without prior notice."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-orange-100 rounded-2xl mb-4">
            <ShieldCheck className="w-10 h-10 text-orange-600" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl mb-4">
            Bazarica Seller Policy
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Our marketplace standards ensure a safe and professional environment for both sellers and customers.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-12">
          <div className="p-8 md:p-12">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
              <Scale className="w-6 h-6 text-slate-400" />
              <h2 className="text-2xl font-bold text-slate-800">Bazarica Seller Agreement</h2>
            </div>
            
            <p className="text-slate-600 leading-relaxed mb-10 italic bg-slate-50 p-6 rounded-2xl border-l-4 border-orange-400">
              Welcome to Bazarica. This Seller Agreement outlines the terms and conditions for individuals or businesses 
              who wish to sell products through the Bazarica marketplace. By registering as a seller and listing products, 
              you agree to comply with all the terms mentioned below.
            </p>

            {/* Policy Grid */}
            <div className="grid gap-6">
              {policies.map((policy) => (
                <div key={policy.id} className="group flex gap-5 p-5 rounded-2xl hover:bg-slate-50 transition-all duration-300 border border-transparent hover:border-slate-100">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:border-orange-200 transition-all">
                      {policy.icon}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{policy.title}</h3>
                    <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                      {policy.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Agreement Footer */}
          <div className="bg-slate-900 p-8 md:p-12 text-white">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                   <CheckCircle2 className="text-orange-500" /> 12. Agreement Confirmation
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  By registering as a seller and submitting your application, you confirm that you have read, 
                  understood, and agreed to the Bazarica Seller Policy and Terms & Conditions.
                </p>
              </div>
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10 text-center md:text-left">
                <p className="text-xs text-orange-400 mb-2 uppercase tracking-widest font-semibold">Policy Management</p>
                <p className="text-white font-medium">Last Updated: March 2026</p>
                <p className="text-slate-500 text-xs mt-4">
                  Bazarica Marketplace Systems
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="text-center pb-10">
          <PrintButton />
        </div>
      </div>
    </div>
  );
};

export default SellerPolicy;