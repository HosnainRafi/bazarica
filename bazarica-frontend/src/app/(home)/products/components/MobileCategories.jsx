"use client";

export default function MobileCategories({
  categories,
  activeCat,
  setActiveCat,
  setPage,
}) {
  return (
    <div className="md:hidden px-2 overflow-x-auto scrollbar-hide">
      <div className="flex gap-2">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => {
              setActiveCat(cat.value);
              setPage(1);
            }}
            className={`px-4 py-2 whitespace-nowrap rounded-md font-semibold border shrink-0 transition-all
              ${
                activeCat === cat.value
                  ? "bg-[#FF4647] text-white border-[#FF4647]"
                  : "border-[#FF4647] text-[#FF4647] bg-white"
              }
            `}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
