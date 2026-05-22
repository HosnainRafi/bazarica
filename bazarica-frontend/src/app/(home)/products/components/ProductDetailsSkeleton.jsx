'use client';

const shimmer =
  "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent";

const ProductDetailsSkeleton = () => {
  return (
    <section className="pt-6 animate-pulse">
      {/* Title */}
      <div className="h-6 w-44 bg-gray-200 rounded mb-4" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-white rounded-md p-4 md:p-6">

        {/* LEFT: Image Skeleton */}
        <div className="relative w-full h-[260px] sm:h-[320px] md:h-[400px] rounded-xl bg-gray-200 overflow-hidden">
          <div className={`absolute inset-0 ${shimmer}`} />
        </div>

        {/* RIGHT: Text Skeleton */}
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className={`relative h-4 bg-gray-200 rounded ${shimmer}`}
              style={{ width: `${90 - i * 6}%` }}
            />
          ))}

          {/* Button Skeleton */}
          <div className="h-7 w-28 bg-gray-200 rounded-md mt-4" />
        </div>

      </div>

      {/* shimmer animation */}
      <style jsx>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </section>
  );
};

export default ProductDetailsSkeleton;
