'use client';

export default function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
      
      {/* Image */}
      <div className="h-[200px] bg-gray-100 m-3 rounded-2xl" />

      {/* Rating */}
      <div className="flex justify-center gap-1 mt-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="w-3 h-3 bg-gray-100 rounded" />
        ))}
      </div>

      {/* Text */}
      <div className="px-4 mt-2 space-y-2">
        <div className="h-3 bg-gray-100 rounded w-full" />
        <div className="h-3 bg-gray-100 rounded w-3/4 mx-auto" />

        
        {/* Button */}
        <div className="h-9 bg-gray-100 rounded-xl mt-3 mb-4" />
      </div>
    </div>
  );
}
