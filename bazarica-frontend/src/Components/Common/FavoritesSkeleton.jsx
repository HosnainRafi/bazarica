const Skeleton = ({ className }) => (
  <div className={`bg-gray-200 rounded animate-pulse ${className}`} />
);

const FavoritesSkeleton = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
        My Favorites
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="bg-white border rounded-2xl shadow-sm p-2 flex flex-col"
          >
            {/* Image */}
            <Skeleton className="h-42 w-full rounded-t-2xl mb-3" />

            {/* Title */}
            <Skeleton className="h-3 w-full mb-2" />
            <Skeleton className="h-3 w-3/4 mb-3" />

            {/* Price */}
            <Skeleton className="h-5 w-20 mx-auto mb-3" />

            {/* Button */}
            <Skeleton className="h-7 w-full rounded-xl mt-auto" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FavoritesSkeleton;
