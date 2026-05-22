import { baseApi } from "../../api/baseApi";

export const comboApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPublicCombos: builder.query({
      query: (limit = 8) => ({
        url: `/combos?limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["Combos"],
    }),

    getVendorCombos: builder.query({
      query: (vendorId) => ({
        url: `/combos/vendor/${vendorId}`,
        method: "GET",
      }),
      providesTags: ["Combos"],
    }),

    createCombo: builder.mutation({
      query: (data) => ({
        url: "/combos",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Combos", "Cart"],
    }),

    requestComboEdit: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/combos/${id}/request-edit`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Combos"],
    }),

    requestComboStatus: builder.mutation({
      query: ({ id, requestedStatus }) => ({
        url: `/combos/${id}/request-status`,
        method: "PATCH",
        body: { requestedStatus },
      }),
      invalidatesTags: ["Combos"],
    }),

    getAdminCombos: builder.query({
      query: () => ({
        url: "/combos/admin/all",
        method: "GET",
      }),
      providesTags: ["Combos"],
    }),

    adminUpdateCombo: builder.mutation({
      query: ({ id, action, reason }) => ({
        url: `/combos/admin/${id}`,
        method: "PATCH",
        body: { action, reason },
      }),
      invalidatesTags: ["Combos"],
    }),
  }),
});

export const {
  useGetPublicCombosQuery,
  useGetVendorCombosQuery,
  useCreateComboMutation,
  useRequestComboEditMutation,
  useRequestComboStatusMutation,
  useGetAdminCombosQuery,
  useAdminUpdateComboMutation,
} = comboApi;
