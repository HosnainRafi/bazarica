"use client";

import axios from "axios";
import { Star } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Fade } from "react-awesome-reveal";
import ReviewDialog from "./ReviewDialog";

const ReviewAndRatingSection = ({
  entityId,
  entityType = "product",
  title = "Customer Reviews",
  shareTitle = "Share your experience",
  shareDescription = "Your feedback helps other shoppers make better decisions.",
  emptyMessage = "No reviews yet. Be the first to review.",
  verifiedLabel = "verified reviews",
  buttonLabel = "Write Review",
}) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refetch, setRefetch] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const { data: session } = useSession();

  const data = {
    entityType,
    entityId,
    ...(entityType === "store"
      ? { storeId: entityId }
      : { productId: entityId }),
  };

  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 2);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/review/${entityId}`,
          {
            params: { type: entityType },
          },
        );
        setReviews(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to load reviews:", err);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [entityId, entityType, refetch]);

  // rating calculation
  const ratingsData = useMemo(() => {
    const breakdown = [0, 0, 0, 0, 0];
    let sum = 0;

    reviews.forEach((r) => {
      const rating = Number(r.rating);

      if (rating >= 1 && rating <= 5) {
        breakdown[5 - rating] += 1;
        sum += rating;
      }
    });

    const totalRatings = reviews.length;
    const average = totalRatings > 0 ? sum / totalRatings : 0;

    return {
      average,
      totalRatings,
      totalReviews: reviews.length,
      breakdown,
    };
  }, [reviews]);

  return (
    <Fade cascade damping={0.15} triggerOnce>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT SIDE */}
        <div className="lg:col-span-8 space-y-5">
          {/* Write Review Section */}
          <div className="bg-white border rounded-xl p-5 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 ">
            <div>
              <h3 className="text-base md:text-lg font-semibold text-gray-900">
                {shareTitle}
              </h3>
              <p className="text-sm text-gray-500">{shareDescription}</p>
            </div>

            {session?.user ? (
              <ReviewDialog
                data={data}
                buttonLabel={buttonLabel}
                onSuccess={() => setRefetch((prev) => !prev)}
              />
            ) : (
              <Link href="/login">
                <button className="bg-primary  transition text-white px-5 py-1.5 md:py-2 rounded-full text-sm font-semibold">
                  Login to write a review
                </button>
              </Link>
            )}
          </div>

          {/* Review List */}
          <div className="space-y-2 md:space-y-5">
            {/* Title */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
                {title}
                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">
                  {ratingsData.totalReviews}
                </span>
              </h3>
            </div>

            {loading ? (
              <p className="text-gray-500 text-sm">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-gray-500 text-sm">{emptyMessage}</p>
            ) : (
              displayedReviews.map((item, index) => (
                <div
                  key={index}
                  className="group flex gap-4 p-5 bg-white border border-gray-200 rounded-xl  hover:shadow-lg transition-all duration-300"
                >
                  {/* Avatar */}
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center shrink-0 ring-2 ring-primary/30">
                    {item?.userImage ? (
                      <img
                        src={item.userImage}
                        alt={item.userName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-semibold text-gray-600 text-sm">
                        {item?.userName?.charAt(0)?.toUpperCase() || "U"}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-2">
                    {/* Name + Date */}
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h4 className="font-semibold text-gray-900 text-sm md:text-base">
                          {item?.userName || "Anonymous"}
                        </h4>

                        {/* Stars */}
                        <div className="flex items-center gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < item.rating
                                  ? "text-[#f59b0b]"
                                  : "text-gray-300"
                              }`}
                              fill={i < item.rating ? "#f59b0b" : "none"}
                            />
                          ))}

                          <span className="text-xs text-gray-500 ml-1">
                            {item.rating}.0
                          </span>
                        </div>
                      </div>

                      {/* Date + Time */}
                      <div className="text-xs text-gray-400 flex flex-col items-end leading-tight">
                        <span>
                          {new Date(
                            item?.createdAt || Date.now(),
                          ).toLocaleDateString()}
                        </span>

                        <span className="text-gray-500">
                          {new Date(
                            item?.createdAt || Date.now(),
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Comment */}
                    <p className="text-sm md:text-[15px] text-gray-700 leading-relaxed">
                      {item.review}
                    </p>
                  </div>
                </div>
              ))
            )}

            {reviews.length > 2 && (
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => setShowAllReviews(!showAllReviews)}
                  className="px-4 py-2 text-sm font-semibold border border-primary text-primary rounded-full hover:bg-primary hover:text-white transition"
                >
                  {showAllReviews ? "Show Less" : "View All Reviews"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="lg:col-span-4">
          <div className="bg-white border rounded-xl px-6 md:py-10 py-4  sticky top-40 space-y-6">
            {/* Average Rating */}
            <div className="text-center space-y-2">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Average Rating
              </p>

              <h2 className=" text-3xl md:text-5xl font-bold text-gray-900">
                {ratingsData.average.toFixed(1)}
              </h2>

              <div className="flex justify-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={` w-3.5 h-3.5 md:w-5 md:h-5 ${
                      i < Math.round(ratingsData.average)
                        ? "text-[#f59b0b]"
                        : "text-gray-300"
                    }`}
                    fill={i < ratingsData.average ? "#f59b0b" : "none"}
                  />
                ))}
              </div>

              <p className="text-xs text-gray-500">
                {ratingsData.totalRatings} {verifiedLabel}
              </p>
            </div>

            {/* Rating Breakdown */}
            <div className="space-y-2 md:space-y-3">
              {[...Array(5)].map((_, idx) => {
                const star = 5 - idx;
                const count = ratingsData.breakdown[idx];
                const total = ratingsData.totalRatings || 1;
                const percent = (count / total) * 100;

                return (
                  <div key={star} className="flex items-center gap-3">
                    <span className="text-sm w-12 text-gray-600">
                      {star} star
                    </span>

                    <div className="flex-1 bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-primary rounded-full transition-all duration-700"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <span className="text-xs text-gray-500 w-8 text-right">
                      {percent.toFixed(0)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Fade>
  );
};

export default ReviewAndRatingSection;
