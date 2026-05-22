"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function DesktopCategories({
  categories,
  activeCat,
  setActiveCat,
  setPage,
}) {
  const VISIBLE = 5;
  const containerRef = useRef(null);
  const [start, setStart] = useState(0);
  const [itemWidth, setItemWidth] = useState(0);

  useEffect(() => {
    if (containerRef.current) {
      setItemWidth(containerRef.current.offsetWidth / VISIBLE);
    }
  }, []);

  const canPrev = start > 0;
  const canNext = start + VISIBLE < categories.length;

  return (
    <div className="hidden md:flex relative items-center w-full bg-white rounded-xl shadow-sm px-10 py-3">
      
      {/* LEFT ARROW */}
      <button
        disabled={!canPrev}
        onClick={() => setStart(start - 1)}
        className="absolute left-3 z-20 p-2 rounded-full 
        bg-white border shadow-md disabled:opacity-40"
      >
        <ChevronLeft size={18} />
      </button>

      {/* CATEGORY CONTAINER */}
      <div ref={containerRef} className="overflow-hidden w-full">
        <div
          className="flex gap-3 transition-transform duration-300 ease-out"
          style={{
            transform: `translateX(-${start * (itemWidth + 12)}px)`,
            width: `${categories.length * (itemWidth + 12)}px`,
          }}
        >
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => {
                setActiveCat(cat.value);
                setPage(1);
              }}
              className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-semibold border transition-all
                ${
                  activeCat === cat.value
                    ? "bg-[#FF4647] text-white border-[#FF4647] shadow"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-red-50"
                }
              `}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT ARROW */}
      <button
        disabled={!canNext}
        onClick={() => setStart(start + 1)}
        className="absolute right-3 z-20 p-2 rounded-full 
        bg-white border shadow-md disabled:opacity-40"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
