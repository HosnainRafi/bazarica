const { baseApi } = require("../../api/baseApi");

const orderApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        postMyOrder: builder.mutation({
            query: (order) => ({
                url: "/orders/checkout",
                method: "POST",
                body: order,
            }),
        }),
        getMyOrder: builder.query({
            query: (email) => ({
                url: `/orders/my-orders?email=${email}`,
                method: "GET",
            }),
        }),
       getAllOrders: builder.query({
    query: (params) => ({
        url: `/orders`,
        method: "GET",
        params: params, // এখানে { status, search } যাবে
         }),
             }),
        updateOrder: builder.mutation({
            query: ({ orderId, data }) => ({
                url: `/orders/${orderId}`,
                method: "PATCH",
                body: data,
            }),
        }),
        getVendorOrders: builder.query({
            query: (vendorId) => ({
                url: `/orders/vendor/${vendorId}`,
                method: "GET",
            }),
        }),
    }),
});

export const {
    usePostMyOrderMutation,
    useGetMyOrderQuery,
    useGetAllOrdersQuery,
    useUpdateOrderMutation,
    useGetVendorOrdersQuery,
} = orderApi;