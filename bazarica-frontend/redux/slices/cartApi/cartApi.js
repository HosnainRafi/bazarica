import { baseApi } from "../../api/baseApi";

export const cartApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getMyCarts: builder.query({
            query: (email) => ({
                url: `/cart?email=${email}`,
               
                method: "GET",
            
            }),
            providesTags: ["Cart"],
        }),
        addMyCarts: builder.mutation({
            query: (data) => ({
                url: `/cart/add`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Cart"], 
        }),
          addCartCheckoutSummary:builder.mutation({
            query: (data) => ({
                url: `/cart/checkout-summary`,
                method:"POST",
                body:data,
            }),
        }),
      

        removeMyCart: builder.mutation({
            query: (id) => ({
                url: `/cart/${id}`,
                method: "DELETE",
            }),
              invalidatesTags: ["Cart"],
        }),
         //  NEW: quantity update
   updateCartQuantity: builder.mutation({
  query: ({ cartId, quantity }) => ({
    url: `/cart/${cartId}`,
    method: "PATCH",
    body: { quantity },
  }),
  invalidatesTags: ["Cart"],
}),
clearCartAfterCheckout: builder.mutation({
  query: (cartIds) => ({
    url: "/cart/clear-after-checkout",
    method: "POST",
    body: { cartIds },
  }),
  invalidatesTags: ["Cart"],
}),


    }),
});

export const {
    useGetMyCartsQuery,
    useAddMyCartsMutation,
    useRemoveMyCartMutation,
    useUpdateCartQuantityMutation,
    useAddCartCheckoutSummaryMutation,  
    useClearCartAfterCheckoutMutation
} = cartApi;