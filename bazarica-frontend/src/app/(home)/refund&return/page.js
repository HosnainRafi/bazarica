import React from "react";
import {
  LucideRotateCcw,
  LucidePackageOpen,
  LucideCreditCard,
  LucideXCircle,
  LucideInfo,
  LucideArrowRight,
  LucideShieldCheck,
  LucideClock,
  LucideTruck
} from "lucide-react";
import { FaQuoteLeft, FaQuoteRight } from "react-icons/fa6";

const RefundPolicy = () => {
  return (
    <div className="bg-slate-50 min-h-screen pb-20 font-sans selection:bg-red-100 selection:text-red-600">
      {/* Header Section */}
      <header className="bg-white border-b border-gray-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-red-50 rounded-full blur-3xl opacity-50"></div>
        <div className="max-w-7xl mx-auto px-6 py-20 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 text-red-600 text-sm font-semibold mb-6">
            <LucideRotateCcw className="w-4 h-4 animate-spin-slow" />
            <span>Hassle-Free Returns</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
            Refund & <span className="text-red-500">Return</span> Policy
          </h1>
          <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
            At Bazarica, we value your satisfaction above all. Our return policy is designed to be transparent, fair, and exceptionally fast.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm font-medium text-gray-400">
            <span className="flex items-center gap-1"><LucideClock className="w-4 h-4" /> 3-Day Easy Return</span>
            <span className="flex items-center gap-1"><LucideShieldCheck className="w-4 h-4" /> 100% Secure Refund</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 -mt-10 relative z-20">
        
        {/* Eligibility Grid */}
        <section className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-red-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-red-200">
              <LucideXCircle className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Damaged Items</h3>
            <p className="text-gray-500 text-sm leading-relaxed">Received a broken or defective product? We will replace it or refund you immediately.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-200">
              <LucidePackageOpen className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Wrong Product</h3>
            <p className="text-gray-500 text-sm leading-relaxed">If the item delivered does not match your order, we  will pick it up for free.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-orange-200">
              <LucideRotateCcw className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Easy Exchange</h3>
            <p className="text-gray-500 text-sm leading-relaxed">Not the right size or color? Exchange within 3 days with minimal effort.</p>
          </div>
        </section>

        {/* Return Process - Stepper UI */}
        <section className="bg-white rounded-[2.5rem] p-8 md:p-16 border border-gray-100 shadow-sm mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How to Return?</h2>
            <p className="text-gray-500">Follow these 3 simple steps to initiate your return</p>
          </div>
          
          <div className="relative grid md:grid-cols-3 gap-12">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-10 left-0 w-full h-0.5 bg-gray-100 -z-0"></div>
            
            <Step 
              number="01" 
              title="Request Return" 
              desc="Log in to your account, go to 'My Orders' and click 'Return Item'."
            />
            <Step 
              number="02" 
              title="Secure Packing" 
              desc="Pack the item in its original condition with all tags and accessories."
            />
            <Step 
              number="03" 
              title="Handover" 
              desc="Our delivery hero will collect the package from your doorstep."
            />
          </div>
        </section>

        {/* Refund & Policy Details */}
        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Refund Timeline */}
          <section className="bg-gray-900 rounded-[2.5rem] p-10 text-white">
            <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
              <LucideCreditCard className="text-red-500" /> Refund Process
            </h3>
            <div className="space-y-8">
              <TimelineItem 
                title="Validation" 
                time="1-2 Days" 
                desc="We inspect the returned product to ensure it meets our policy."
              />
              <TimelineItem 
                title="Processing" 
                time="3-5 Days" 
                desc="Payment is initiated via your original payment method (Bkash/Nagad/Bank)."
              />
              <TimelineItem 
                title="Final Settlement" 
                time="7-10 Days" 
                desc="Funds reflect in your account based on your bank's policy."
              />
            </div>
          </section>

          {/* Important Notices */}
          <section className="space-y-6">
            <div className="bg-red-50 p-8 rounded-[2rem] border border-red-100">
              <h3 className="text-red-900 font-bold text-xl mb-4 flex items-center gap-2">
                <LucideInfo className="w-5 h-5" /> Non-Returnable Items
              </h3>
              <ul className="grid grid-cols-1 gap-3 text-red-700/80 text-sm">
                <li className="flex items-center gap-2"><LucideArrowRight className="w-4 h-4" /> Personal care & Beauty products</li>
                <li className="flex items-center gap-2"><LucideArrowRight className="w-4 h-4" /> Consumables, Food & Beverages</li>
                <li className="flex items-center gap-2"><LucideArrowRight className="w-4 h-4" /> Digital products & Software</li>
                <li className="flex items-center gap-2"><LucideArrowRight className="w-4 h-4" /> Items without original tags/packaging</li>
              </ul>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                <h3 className="text-gray-900 font-bold text-xl mb-4 flex items-center gap-2 text-indigo-600">
                    <LucideTruck className="w-5 h-5" /> Cancellation Policy
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                    You can cancel your order anytime <strong>before it is shipped</strong>. 
                    For prepaid orders, the full amount will be automatically refunded to your original payment source.
                </p>
            </div>
          </section>
        </div>

        {/* Footer Note */}
        <footer className="mt-20 text-center border-t border-gray-200 pt-10">
          <p className="text-gray-400 italic text-sm mb-4">
            <FaQuoteLeft className="inline-block h-3 w-3 mb-2 mr-2 opacity-70" />Bazarica — Ensuring trust in every transaction.<FaQuoteRight className="inline-block h-3 w-3 mb-2 ml-2 opacity-70" />
          </p>
          <div className="flex justify-center gap-6 opacity-30 grayscale">
              <div className="h-8 w-20 bg-gray-400 rounded"></div>
              <div className="h-8 w-20 bg-gray-400 rounded"></div>
              <div className="h-8 w-20 bg-gray-400 rounded"></div>
          </div>
        </footer>
      </main>
    </div>
  );
};

/* Reusable Components */
const Step = ({ number, title, desc }) => (
  <div className="relative z-10 text-center group">
    <div className="w-16 h-16 bg-white border-4 border-red-500 text-red-500 font-black text-xl flex items-center justify-center rounded-2xl mx-auto mb-6 group-hover:bg-red-500 group-hover:text-white transition-all duration-300">
      {number}
    </div>
    <h4 className="text-lg font-bold text-gray-900 mb-2">{title}</h4>
    <p className="text-gray-500 text-sm leading-relaxed px-4">{desc}</p>
  </div>
);

const TimelineItem = ({ title, time, desc }) => (
  <div className="relative pl-8 border-l-2 border-red-500/30 pb-2">
    <div className="absolute top-0 -left-[9px] w-4 h-4 bg-red-500 rounded-full border-4 border-gray-900"></div>
    <div className="flex justify-between items-center mb-1">
      <h4 className="font-bold text-lg">{title}</h4>
      <span className="text-xs font-bold bg-white/10 px-2 py-1 rounded text-red-400">{time}</span>
    </div>
    <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
  </div>
);

export default RefundPolicy;