import { baseApi } from "../../api/baseApi";

// Weekly stats helper (Mon–Sun chart er jonno normalize kore)
const calcWeeklyStatsFromProducts = (products) => {
  const result = [0, 0, 0, 0, 0, 0, 0]; // Sun..Sat

  products.forEach((p) => {
    if (!p.createdAt) return;
    const d = new Date(p.createdAt);
    const day = d.getDay(); // 0 = Sun ... 6 = Sat
    result[day] = result[day] + 1;
  });

  const max = Math.max(...result, 1);
  return result.map((v) => Math.round((v / max) * 100)); // 0–100%
};

export const sellerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    postMyRequest: builder.mutation({
      query: (data) => ({
        url: "/seller/request",
        method: "POST",
        body: data,
      }),
    }),

    updateSellerRequest: builder.mutation({
      query: ({ id, data }) => ({
        url: `/seller/request/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["SellerRequest"],
    }),

    getSellersRequest: builder.query({
      query: () => ({
        url: `/seller/requests`,
        method: "GET",
      }),
      providesTags: ["SellerRequest"],
    }),

    addProduct: builder.mutation({
      query: (data) => ({
        url: "/products/add",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["SellerProduct"],
    }),

    updateProduct: builder.mutation({
      query: ({ id, data }) => ({
        url: `/products/update/${id}`,
        method: "PATCH",
        body: data,
      }),
    }),

    requestFreeDeliveryStatus: builder.mutation({
      query: ({ id, requestedStatus }) => ({
        url: `/products/${id}/free-delivery/request`,
        method: "PATCH",
        body: { requestedStatus },
      }),
      invalidatesTags: ["SellerProduct", "Wallet"],
    }),

    getSellerProducts: builder.query({
      query: (vendorId) => ({
        url: `/seller/${vendorId}`,
        method: "GET",
      }),
      providesTags: ["SellerProduct"],
    }),
    //for falsh sale request
    addToFalshsale: builder.mutation({
      query: ({ id, flashSalePrice }) => ({
        url: `/products/${id}/flash-sale-request`,
        method: "PATCH",
        body: { flashSalePrice },
      }),
      invalidatesTags: ["SellerProduct"],
    }),
    //  for flash cancel request
    cancelFlashSale: builder.mutation({
      query: (id) => ({
        url: `/products/${id}/cancel-flash-sale`,
        method: "PATCH",
      }),
    }),

    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/delete/${id}`,
        method: "DELETE",
      }),
    }),

    //  SELLER DASHBOARD ENDPOINT
    sellerDashboard: builder.query({
      query: (vendorId) => ({
        url: `/seller/${vendorId}`,
        method: "GET",
      }),

      // dashboarf data calculate
      transformResponse: (sellerProducts) => {
        // (1)  status count
        const approved = sellerProducts.filter((p) => p.status === "approved");
        const pending = sellerProducts.filter((p) => p.status === "pending");
        const rejected = sellerProducts.filter((p) => p.status === "rejected");

        const statusCounts = {
          total: sellerProducts.length,
          approved: approved.length,
          pending: pending.length,
          rejected: rejected.length,
        };

        // 2) top products (soldCount + price dhore)
        const topProducts = [...sellerProducts]
          .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
          .slice(0, 5)
          .map((p) => ({
            id: p._id,
            name: p.title,
            sales: p.soldCount || 0,
            revenue: (p.price || 0) * (p.soldCount || 0),
            icon: "📦",
          }));

        // 3) weekly stats (chart)
        const weeklyStats = calcWeeklyStatsFromProducts(sellerProducts);

        // 4) recent orders (poro jodi order system thake, ekhane map korbo)
        const recentOrders = [];

        return {
          weeklyStats,
          topProducts,
          recentOrders,
          statusCounts,
        };
      },
    }),

    getVendors: builder.query({
      query: () => "/user/vendors",
      providesTags: ["Vendors"],
    }),
  }),
});

// ✔ EXPORT HOOKS
export const {
  usePostMyRequestMutation,
  useUpdateSellerRequestMutation,
  useGetSellersRequestQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useGetSellerProductsQuery,
  useRequestFreeDeliveryStatusMutation,
  useDeleteProductMutation,
  useAddToFalshsaleMutation,
  useCancelFlashSaleMutation,

  //  new hook for dashboard
  useSellerDashboardQuery,
  useGetVendorsQuery,
} = sellerApi;
