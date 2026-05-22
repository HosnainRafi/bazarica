const Skeleton = ({ className }) => (
  <div className={`bg-gray-200 rounded animate-pulse ${className}`} />
);

const OrdersSkeleton = () => {
  return (
    <div className="min-h-screen pb-10">
      <h1 className="text-xl md:text-2xl font-bold text-black mb-5 mt-3 text-center">
        My Orders
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl shadow border p-4 flex flex-col justify-between"
          >
            {/* Order ID */}
            <Skeleton className="h-3 w-3/4 mb-2" />

            {/* Image */}
            <Skeleton className=" h-32 md:h-40 w-full mb-3 rounded-lg" />

           

           
            {/* Date */}
            <Skeleton className="h-3 w-32 mb-4" />

            {/* Button */}
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrdersSkeleton;
