"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { motion } from "framer-motion";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const height =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

      const percent = Math.min((scrollTop / height) * 100, 100);

      setProgress(percent);
      setVisible(scrollTop > 250);
    };

    window.addEventListener("scroll", onScroll);
    // run once to set initial state
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const circumference = 2 * Math.PI * 18;
  const strokeDashoffset =
    circumference - (progress / 100) * circumference;

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8, y: 40 }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: visible ? 1 : 0.8,
        y: visible ? 0 : 40,
      }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => typeof window !== "undefined" && window.scrollTo({ top: 0, behavior: "smooth" })}
      className="
        fixed bottom-20 md:bottom-6 right-4 md:right-6
        z-50 w-8 h-8 md:w-11 md:h-11 rounded-full
        bg-primary text-white
         
        flex items-center justify-center
        backdrop-blur-md
      "
      aria-label="Scroll to top"
    >
      {/* Progress Ring */}
      <svg
        className="absolute inset-0 w-full h-full rotate-[-90deg]"
        viewBox="0 0 40 40"
      >
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="transparent"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="2"
        />
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="transparent"
          stroke="white"
          strokeWidth="2"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>

      {/* Arrow */}
      <ArrowUp className="w-5 h-5 relative z-10" />
    </motion.button>
  );
}
