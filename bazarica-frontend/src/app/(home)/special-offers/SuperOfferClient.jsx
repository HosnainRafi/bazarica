"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AiFillThunderbolt } from "react-icons/ai";
import { FaBangladeshiTakaSign } from "react-icons/fa6";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";

/* =========================
   Countdown Timer
========================= */
function CountdownTimer({ endAt }) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  });

  useEffect(() => {
    if (!endAt) return;

    const timer = setInterval(() => {
      const difference = new Date(endAt) - new Date();

      if (difference <= 0) {
        setTimeLeft((prev) => ({ ...prev, expired: true }));
        clearInterval(timer);
      } else {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
          expired: false,
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endAt]);

  if (timeLeft.expired) {
    return <span className="text-gray-300">Offer Ended</span>;
  }

  return (
    <span className="flex gap-1 items-center justify-center font-mono text-white">
      {timeLeft.days > 0 && (
        <>
          <span>{timeLeft.days}d</span> :
        </>
      )}
      <span>{String(timeLeft.hours).padStart(2, "0")}h</span> :
      <span>{String(timeLeft.minutes).padStart(2, "0")}m</span> :
      <span>{String(timeLeft.seconds).padStart(2, "0")}s</span>
    </span>
  );
}

/* =========================
   Helper
========================= */
function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/* =========================
   Main Component
========================= */
export default function SuperOfferClient({ initialProducts }) {
  const [products, setProducts] = useState(initialProducts || []);
  const [loading] = useState(false);

  // 🔥 Important: Sync ISR updated props
  useEffect(() => {
    setProducts(initialProducts || []);
  }, [initialProducts]);

  // Pagination
  const [page, setPage] = useState(1);
  const PER_PAGE = 18;

  const totalPages = Math.max(1, Math.ceil(products.length / PER_PAGE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const pagedProducts = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return products.slice(start, start + PER_PAGE);
  }, [products, page]);

  return (
    <section className="w-full px-2 md:px-4 py-4 md:py-7 max-w-[1370px] mx-auto">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3 md:mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-xl md:text-2xl font-bold flex items-center text-primary">
            SUPER
            <AiFillThunderbolt className="text-primary size-6 -mx-1" />
            OFFER
          </h1>
          <span className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-gray-700">
            <span className="bg-black text-white px-2 py-1 rounded text-xs">
              HOT
            </span>
            Deals that won’t last
          </span>
        </div>
      </div>

      {/* Empty State */}
      {loading ? (
        <div className="text-center py-10">Loading...</div>
      ) : products.length === 0 ? (
        <div className="border rounded-xl p-8 text-center text-gray-600">
          No super offer products found.
        </div>
      ) : (
        <>
          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-x-2 gap-y-2 md:gap-x-3 md:gap-y-4">
            {pagedProducts.map((product) => {
              const displayPrice =
                product.status === "flashSale" && product.flashSalePrice
                  ? product.flashSalePrice
                  : product.price;

              const discount =
                product?.originalPrice && product?.flashSalePrice
                  ? Math.round(
                      ((product.originalPrice - product.flashSalePrice) /
                        product.originalPrice) *
                        100
                    )
                  : 0;

              return (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="group"
                >
                  <div className="relative h-full rounded-2xl border border-primary/20 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:shadow-md hover:border-primary/40">
                    
                    {discount > 0 && (
                      <div className="absolute top-3 right-3 z-10">
                        <span className="inline-flex items-center rounded-full bg-red-600 text-white px-2 py-0.5 text-[10px] md:text-[11px] font-bold shadow-sm animate-bounce">
                          -{discount}% OFF
                        </span>
                      </div>
                    )}

                    {/* Image + Timer */}
                    <div className="bg-white relative overflow-hidden">
                      <img
                        src={product?.imageUrl}
                        alt={product?.name || "Product"}
                        loading="lazy"
                        className="w-full h-44 md:h-[185px]  object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />

                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 backdrop-blur-[1px] py-1 px-2 flex items-center justify-center gap-1">
                        <AiFillThunderbolt className="text-orange-400 size-3 animate-pulse" />
                        <div className="text-[10px] md:text-[11px] font-bold text-white">
                          <CountdownTimer endAt={product?.flashSale?.endAt} />
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="px-2 pt-1 pb-2 text-center">
                      <p className="text-[12px] font-semibold text-gray-800 md:line-clamp-2 line-clamp-1 md:min-h-[40px] hover:text-primary">
                        {product?.name}
                      </p>

                      <div className="flex items-center justify-between px-2 gap-1">
                        <div className="flex items-end gap-1">
                          <span className="text-primary font-bold text-[17px] md:text-[20px] flex items-center">
                            {displayPrice}
                            <FaBangladeshiTakaSign className="text-primary w-4 h-4" />
                          </span>

                          {product?.originalPrice && (
                            <span className="text-[10px] md:text-[12px] text-gray-400 line-through flex items-center">
                              {product.originalPrice}
                              <FaBangladeshiTakaSign className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>

                        <span className="text-[9px] md:text-[11px] text-gray-500">
                          Limited
                        </span>
                      </div>

                      <div className="mt-2">
                        <button className="w-full bg-primary py-1 hover:bg-red-500 text-white font-semibold text-[14px] rounded-xl transition-colors">
                          View Deal
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Pagination - No Changes */}
          <div className="flex items-center justify-between gap-3 mt-8">
             {/* ... pagination code same as before ... */}
             <p className="text-sm text-gray-600">
              Page <span className="font-semibold">{page}</span> of{" "}
              <span className="font-semibold">{totalPages}</span>
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <IoChevronBack className="mr-1" />
                Prev
              </Button>

              {/* page numbers (compact) */}
              <div className="hidden md:flex items-center gap-1">
                {getPageNumbers(page, totalPages).map((n) =>
                  n === "..." ? (
                    <span key={crypto.randomUUID()} className="px-2 text-gray-500">
                      ...
                    </span>
                  ) : (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      className={cn(
                        "min-w-9 h-9 px-3 rounded-xl border text-sm font-semibold transition",
                        n === page
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-gray-700 hover:border-orange-200 hover:bg-orange-50"
                      )}
                    >
                      {n}
                    </button>
                  )
                )}
              </div>

              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
                <IoChevronForward className="ml-1" />
              </Button>
            </div>
          </div>

        </>
      )}
    </section>

    
  );
}

function getPageNumbers(current, total) {
  // Nice pagination: 1 ... (current-1) current (current+1) ... total
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = [];
  const showLeft = Math.max(2, current - 1);
  const showRight = Math.min(total - 1, current + 1);

  pages.push(1);

  if (showLeft > 2) pages.push("...");

  for (let i = showLeft; i <= showRight; i++) pages.push(i);

  if (showRight < total - 1) pages.push("...");

  pages.push(total);

  return pages;
}
