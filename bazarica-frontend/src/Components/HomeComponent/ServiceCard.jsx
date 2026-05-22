"use client";
import React, { useEffect, useState } from "react";
import { Truck, BadgeDollarSign, ShieldCheck, WalletCards, PhoneCall, TruckElectric } from "lucide-react";

export default function ServiceCards() {
  const features = [
    { icon: Truck, title: "Free Delivery" },
    { icon: BadgeDollarSign, title: "Best Price" },
    { icon: ShieldCheck, title: "Verified Products" },
    { icon: WalletCards, title: "Secure Payments" },
    { icon: TruckElectric, title: "Fast Delivery" },
    { icon: PhoneCall, title: "24/7 Support" },
  ];

  const [animationDuration, setAnimationDuration] = useState("30s");

  useEffect(() => {
    if (typeof window === "undefined") return;
    // মোবাইলে অ্যানিমেশন একটু স্পিডি হলে ভালো লাগে, তাই 20s দেওয়া হলো
    const updateSpeed = () => setAnimationDuration(window.innerWidth < 768 ? "25s" : "30s");
    updateSpeed();
    window.addEventListener("resize", updateSpeed);
    return () => window.removeEventListener("resize", updateSpeed);
  }, []);

  return (
    <div className="relative overflow-hidden py-2 md:py-4 w-full flex items-center mt-3 bg-white">
      {/* Premium Edge Fade Effect (Fixed Left Fade) */}
      <div className="absolute top-0 left-0 w-6 md:w-15 h-full bg-gradient-to-r from-white via-white/50 to-transparent z-5 pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-6 md:w-15 h-full bg-gradient-to-l from-white via-white/50 to-transparent z-5 pointer-events-none"></div>

      {/* Marquee Container */}
      <div 
        className="flex w-max animate-marquee hover:[animation-play-state:paused]"
        style={{ animationDuration }}
      >
        {/* Array ২ বার রেন্ডার করা হলো নিখুঁত লুপের জন্য */}
        {[1, 2].map((setIndex) => (
          <div key={setIndex} className="flex gap-1 md:gap-6 px-1 md:px-3">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="flex items-center gap-2 md:gap-4 px-2 md:px-6 py-1.5 md:py-3 bg-white border border-gray-100/80 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(255,70,71,0.08)] hover:border-red-100 rounded-md md:rounded-2xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group"
                >
                  {/* Refined Icon Style - Mobile e onek coto & clean */}
                  <div className="w-6 h-6 md:w-11 md:h-11 flex items-center justify-center rounded-full bg-gray-50 md:bg-red-50 text-gray-500 md:text-[#FF4647]  transition-colors duration-300">
                    <Icon className="w-3.5 h-3.5 md:w-5 md:h-5 text-primary " />
                  </div>
                  
                  {/* Typography - Mobile e choto font */}
                  <h4 className="text-[11px] md:text-[15px] font-semibold md:font-medium text-gray-700 whitespace-nowrap tracking-tight group-hover:text-gray-900 transition-colors">
                    {f.title}
                  </h4>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); } /* Perfect infinite loop */
        }
        .animate-marquee {
          animation: marquee linear infinite;
        }
      `}</style>
    </div>
  );
}