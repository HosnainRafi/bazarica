import { baseApi } from "../../api/baseApi";

export const addressApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUserAddresses: builder.query({
      query: () => ({
        url: "/address/user",
        method: "GET",
      }),
      providesTags: (result = [], error, arg) =>
        result
          ? ["Address", ...result.map((addr) => ({ type: "Address", id: addr._id }))]
          : ["Address"],
    }),
    createAddress: builder.mutation({
      query: (address) => ({
        url: "/address/create",
        method: "POST",
        body: address,
      }),
      invalidatesTags: ["Address"],
    }),
    updateAddress: builder.mutation({
      query: ({ addressId, data }) => ({
        url: `/address/${addressId}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (result, error, arg) => [{ type: "Address", id: arg.addressId }, "Address"],
    }),
    deleteAddress: builder.mutation({
      query: (addressId) => ({
        url: `/address/${addressId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, addressId) => [{ type: "Address", id: addressId }, "Address"],
    }),
  }),
});

export const {
  useGetUserAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
} = addressApi;
