const SkeletonBox = ({ className }) => (
  <div className={`bg-gray-200 rounded ${className} animate-pulse`} />
);

const UserProfileSkeleton = () => {
  return (
    <div className="min-h-screen pb-10">
      {/* Header Skeleton */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-3">
        {/* Banner */}
        <SkeletonBox className="h-36 w-full rounded-none" />

        {/* Avatar */}
        <div className="relative px-8">
          <div className="-mt-16 mb-4">
            <SkeletonBox className="w-32 h-32 rounded-full border-4 border-white" />
          </div>

          {/* Name + badges */}
          <SkeletonBox className="h-7 w-48 mb-3" />
          <div className="flex gap-3 mb-6">
            <SkeletonBox className="h-6 w-24 rounded-full" />
            <SkeletonBox className="h-6 w-32 rounded-full" />
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border p-6 space-y-4"
          >
            <SkeletonBox className="h-6 w-44" />
            {[1, 2, 3, 4].map((j) => (
              <div key={j} className="flex gap-3">
                <SkeletonBox className="h-5 w-5 rounded-full" />
                <SkeletonBox className="h-4 w-full" />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Activity Skeleton */}
      <div className="bg-white rounded-2xl border p-6 mt-3">
        <SkeletonBox className="h-6 w-40 mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonBox key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserProfileSkeleton;
