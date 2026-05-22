import { baseApi } from "../../api/baseApi";

const walletApi = baseApi.injectEndpoints({
    overrideExisting: true, // এররটি বন্ধ করার জন্য এটি যোগ করুন
    endpoints: (builder) => ({
        // ১. wallet vendor see all data
        getVendorWallet: builder.query({
            query: (vendorId) => ({
                url: `/orders/vendor-wallet/${vendorId}`,
                method: "GET"
            }),
            providesTags: (result, error, vendorId) => [{ type: 'Wallet', id: vendorId }],
        }),

        // ২. payment method add (POST)
        addVendorPaymentMethod: builder.mutation({
            query: ({ id, paymentData }) => ({
                url: `/transactions/vendor-payment-methods/${id}`,
                method: "POST",
                body: paymentData,
            }),
            invalidatesTags: ['PaymentMethod'],
        }),

        // ৩. vendor payment method (GET)
        getVendorPaymentMethod: builder.query({
            query: () => ({
                url: `/transactions/vendor/my-payment-method`,
                method: "GET"
            }),
            providesTags: ['PaymentMethod'],
        }),

        // ৪. Admin see all requests
        getVendorAllPaymentRequest: builder.query({
            query: () => ({
                url: `/withdraw/all-requests`,
                method: "GET"
            }),
            providesTags: ['PaymentMethod'],
        }),

        // ৫. Vendor send payout request
        sendWithdrawRequest: builder.mutation({
            query: ({ id, withdrawData }) => ({
                url: `/withdraw/vendor/payout-request/${id}`,
                method: "POST",
                body: withdrawData,
            }),
            invalidatesTags: (result, error, { id }) => [{ type: 'Wallet', id }, 'Transactions'],
        }),


        // ৬. Admin Approve/Reject 
        updateWithdrawStatus: builder.mutation({
            query: ({ id, status, reason }) => ({
                url: `/withdraw/update-status/${id}`,
                method: "PATCH",
                body: { status, reason },
            }),
            invalidatesTags: ['PaymentMethod', 'Wallet'],
        }),
      // vendor withdraw rerquest
        getMyWithdrawRequests: builder.query({
            query: (vendorId) => ({
                url: `/withdraw/vendor/my-payment-request/${vendorId}`,
                method: "GET"
            }),
            providesTags: ['WithdrawRequests'],
        }),
        //  vendor payment method
        getVendorMyPaymentMethod: builder.query({
            query: (id) => `/transactions/vendor/vendor-payment-method/${id}`,
            providesTags: ['PaymentMethod'], // এই ট্যাগটি থাকলে পরে ইনভ্যালিডেট করা যাবে
        }),
        
    })  
})

export const {
    useGetVendorWalletQuery,
    useAddVendorPaymentMethodMutation,
    useGetVendorPaymentMethodQuery,
    useSendWithdrawRequestMutation,
    useGetVendorAllPaymentRequestQuery,
    useUpdateWithdrawStatusMutation,
    useGetMyWithdrawRequestsQuery,
    useGetVendorMyPaymentMethodQuery,
} = walletApi;