"use client";

import { useState } from "react";

export default function CostCalculatorPage() {
  const [price, setPrice] = useState("");
  const [copied, setCopied] = useState(false);

  const base = parseFloat(price) || 0;
  const commissionRate = 0.12; // 12%
  const serviceRate = 0.02; // 2%

  const commission = base * commissionRate;
  const serviceCharge = base * serviceRate;
  const total = base + commission + serviceCharge;

  const handleCopy = () => {
    if (!total) return;
    navigator.clipboard.writeText(total.toFixed(2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen  flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Decor (Blobs) */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl opacity-30 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96  rounded-full mix-blend-multiply filter blur-3xl opacity-30 translate-x-1/2 translate-y-1/2"></div>

      <div className="w-full max-w-xl relative z-10">
        
        {/* Header Section - Big & Bold */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full  border border-primary/40 text-primary text-xs font-bold uppercase tracking-wide mb-4">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Merchant Tool
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
            Price <span className="text-transparent bg-clip-text bg-primary">Calculator</span>
          </h1>
          <p className="text-lg text-gray-500">Calculate your exact selling price including platform fees.</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-primary/40 overflow-hidden">
          
          {/* Input Section */}
          <div className="p-8 ">
            <label className="block text-sm font-bold text-gray-600 mb-3 ml-1">
              What is your Product Base Price?
            </label>
            <div className="relative flex items-center">
              <span className={`absolute left-5 text-2xl font-bold transition-colors ${price ? 'text-primary' : 'text-gray-300'}`}>
                ৳
              </span>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
                className="w-full pl-12 pr-4 py-4 text-3xl font-bold text-gray-800 bg-white border-2 border-primary/30 rounded-2xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-gray-200 shadow-sm"
              />
            </div>
          </div>

          {/* Results Area */}
          <div className={`transition-all duration-500 ease-in-out ${price ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="p-8 pt-0">
              
              {/* Breakdown List */}
              <div className="bg-gray-50 rounded-2xl p-6 space-y-4 border border-gray-100">
                <div className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm text-gray-400 border border-gray-100">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                    </div>
                    <span className="text-gray-600 font-medium">Base Price</span>
                  </div>
                  <span className="font-bold text-gray-800">৳ {base.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary shadow-sm border border-primary">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    </div>
                    <div>
                      <span className="text-gray-600 font-medium block">Commission</span>
                      <span className="text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full inline-block mt-0.5">12%</span>
                    </div>
                  </div>
                  <span className="font-bold text-gray-800">+ ৳ {commission.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>

                <div className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary shadow-sm border border-primary">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    </div>
                    <div>
                      <span className="text-gray-600 font-medium block">Getway Charge</span>
                      <span className="text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full inline-block mt-0.5">2%</span>
                    </div>
                  </div>
                  <span className="font-bold text-gray-800">+ ৳ {serviceCharge.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
              </div>

              {/* Total Card */}
              <div className="mt-6 bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-center gap-4 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary rounded-full blur-[50px] opacity-20 group-hover:opacity-40 transition-opacity"></div>
                
                <div>
                  <p className="text-white text-sm font-medium mb-1 uppercase tracking-wider">Final Selling Price</p>
                  <h2 className="text-4xl font-bold tracking-tight text-white">
                    ৳ {total.toLocaleString(undefined, {minimumFractionDigits: 2})}
                  </h2>
                </div>

                <button 
                  onClick={handleCopy}
                  className="bg-white/10 hover:bg-white/20 hover:scale-105 active:scale-95 transition-all border border-white/10 backdrop-blur-md px-6 py-3 rounded-xl flex items-center gap-2 font-semibold text-sm text-white shadow-lg"
                >
                  {copied ? (
                    <>
                      <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                      Copy Price
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>

          {/* Prompt State */}
          {!price && (
            <div className="text-center pb-10 px-8">
              <div className="inline-block p-4 rounded-full bg- mb-3">
                <svg className="w-8 h-8 text-primary/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              </div>
              <p className="text-gray-400 text-sm">Enter a price above to generate your fee breakdown.</p>
            </div>
          )}
        </div>
        
        <p className="text-center mt-8 text-gray-400 text-sm font-medium">
          Designed for high-volume sellers to optimize pricing strategies.
        </p>

      </div>
    </div>
  );
}