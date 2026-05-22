import { baseApi } from "../../api/baseApi";

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    dashboardMatrix: builder.query({
      query: () => ({
        url: "/admin/dashboard-matrix",
        method: "GET",
      }),
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/delete/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Products"],
    }),
    // getAllProducts: builder.query({
    //   query: () => ({
    //     url: "/products",
    //     method: "GET",
    //   }),
    // }),
    getAdminAllProducts: builder.query({
      query: () => ({
        url: "/admin/all-products",
        method: "GET",
      }),
      providesTags: ["Products"],
    }),
    getAdminFlashsaleProducts: builder.query({
      query: () => ({
        url: "/products/admin/all-products",
        method: "GET",
      }),
      providesTags: ["FlashsaleProducts"],
    }),

    getAllVendorsWalletSummary: builder.query({
      query: () => ({
        url: "/orders/all-vendors-wallet", // আপনার ব্যাকেন্ড রাউটের পাথ অনুযায়ী
        method: "GET",
      }),
      providesTags: ["AdminWallet"], // ক্যাশ ম্যানেজমেন্টের জন্য ট্যাগ
    }),
    // get all vendor walletr summery
    approveFlashsale: builder.mutation({
      query: ({ id, status, startAt, endAt }) => ({
        url: `/admin/products/${id}/status`,
        method: "PATCH",
        body: { status, startAt, endAt },
      }),
      invalidatesTags: ["FlashsaleProducts"],
    }),

    getFlashSaleArchive: builder.query({
      query: () => ({
        url: "/products/admin/flashsale-archive",
        method: "GET",
      }),
      providesTags: ["FlashsaleArchive"],
    }),

    getContactMessage: builder.query({
      query: () => ({
        url: "/contact",
        method: "GET",
      }),
    }),

    updateProductByAdmin: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/products/update/${id}`,
        method: "PATCH",
        body: data,
      }),
    }),
    updateFreeDeliveryStatus: builder.mutation({
      query: ({ id, action }) => ({
        url: `/admin/products/${id}/free-delivery`,
        method: "PATCH",
        body: { action },
      }),
      invalidatesTags: ["Products", "AdminWallet"],
    }),
    reviewPendingProductUpdate: builder.mutation({
      query: ({ id, action, rejectionReason }) => ({
        url: `/admin/products/${id}/review-update`,
        method: "PATCH",
        body: { action, rejectionReason },
      }),
      invalidatesTags: ["Products"],
    }),
    getUserReports: builder.query({
      query: () => "/user/reports",
      providesTags: ["Reports"],
    }),
  }),
});

export const {
  useDashboardMatrixQuery,
  useDeleteProductMutation,
  useGetAllVendorsWalletSummaryQuery,
  useGetContactMessageQuery,
  useApproveFlashsaleMutation,
  useGetAdminFlashsaleProductsQuery,
  // useGetAllProductsQuery,
  useGetAdminAllProductsQuery,
  useUpdateProductByAdminMutation,
  useUpdateFreeDeliveryStatusMutation,
  useReviewPendingProductUpdateMutation,
  useGetUserReportsQuery,
  useGetFlashSaleArchiveQuery,
} = adminApi;
