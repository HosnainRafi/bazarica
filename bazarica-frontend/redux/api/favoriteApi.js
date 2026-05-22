import { baseApi } from "./baseApi";

export const favoriteApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFavorites: builder.query({
      query: ({ userEmail }) => `/favorites?userEmail=${userEmail}`,
      providesTags: ["Favorite"],
    }),

    toggleFavorite: builder.mutation({
      query: ({ userEmail, productId }) => ({
        url: "/favorites/toggle",
        method: "POST",
        body: { userEmail, productId },
      }),
      invalidatesTags: ["Favorite"],
    }),
  }),
});

export const {
  useGetFavoritesQuery,
  useToggleFavoriteMutation,
} = favoriteApi;




