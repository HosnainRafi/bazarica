// redux/slices/questionApi/questionApi.js
import { baseApi } from "../../api/baseApi";

export const questionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProductQuestions: builder.query({
      query: (productId) => `/questions/${productId}`,
      providesTags: ["Product"],
    }),
    postMyQuestion: builder.mutation({
      query: (data) => ({
        url: "/questions",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Product"],
    }),
    replyQuestion: builder.mutation({
      query: ({ id, answer }) => ({
        url: `/questions/${id}/reply`,
        method: "PUT",
        body: { answer },
      }),
      invalidatesTags: ["Product"],
    }),



    getMyQuestions: builder.query({
  query: () => "/questions/my",
  providesTags: ["Questions"],
}),

markSeen: builder.mutation({
  query: (id) => ({
    url: `/questions/${id}/seen`,
    method: "PATCH"
  }),
  invalidatesTags: ["Questions"]
}),
  }),
});



export const {
  useGetProductQuestionsQuery,
  usePostMyQuestionMutation,
  useReplyQuestionMutation,
  useGetMyQuestionsQuery,
  useMarkSeenMutation
} = questionApi;