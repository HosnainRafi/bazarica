import { baseApi } from "../../api/baseApi";

export const reviewApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        postMyReview: builder.mutation({
            query: (data) => ({
                url: "/review",
                method: "POST",
                body: data,
            }),
        }),
    }),
});

export const {
    usePostMyReviewMutation,
} = reviewApi;