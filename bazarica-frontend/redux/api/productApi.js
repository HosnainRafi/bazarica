import { baseApi } from "./baseApi";

export const productApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getOnSaleProducts: builder.query({
            query: (limit = 10) => ({
                url: `/products/on-sale?limit=${limit}`,
                method: 'GET'
            }),
        }),
        getJustForYouProducts: builder.query({
            query: (skip = 0) => ({
                url: `/products/just-for-you?skip=${skip}`,
                method: 'GET'
            }),
        }),
        //hide unhide product status 
        toggleVisibility: builder.mutation({
            query: ({ id, isHidden }) => ({
                url: `/products/toggle-visibility/${id}`,
                method: "PATCH",
                body: { isHidden }
            }),
        }),
        //  Add this endpoint for all products
        getAllProducts: builder.query({
            query: () => ({
                url: "/products",
                method: "GET"
            }),
        }),
    }),
});

// Export the hook
export const {
    useGetOnSaleProductsQuery,
    useGetJustForYouProductsQuery,
    useGetAllProductsQuery, 
    useToggleVisibilityMutation
} = productApi;
