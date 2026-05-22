import { baseApi } from "../../api/baseApi";

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVendorNotifications: builder.query({
      query: ({ vendorId, limit = 20 }) => ({
        url: `/notifications/vendor/${vendorId}?limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["Notifications"],
    }),

    markVendorNotificationSeen: builder.mutation({
      query: (notificationId) => ({
        url: `/notifications/${notificationId}/seen`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),

    markAllVendorNotificationsSeen: builder.mutation({
      query: (vendorId) => ({
        url: `/notifications/vendor/${vendorId}/seen-all`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),
  }),
});

export const {
  useGetVendorNotificationsQuery,
  useMarkVendorNotificationSeenMutation,
  useMarkAllVendorNotificationsSeenMutation,
} = notificationApi;
