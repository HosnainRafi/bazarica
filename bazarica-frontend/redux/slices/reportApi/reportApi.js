import { baseApi } from "../../api/baseApi";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

export const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReports: builder.query({
      query: (params = {}) => ({
        url: "/user/reports",
        method: "GET",
        params: cleanParams(params),
      }),
      providesTags: ["Reports"],
    }),
    addReport: builder.mutation({
      query: (formData) => ({
        url: "/user/addreports",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Reports"],
    }),
    updateReportStatus: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/user/reports/${id}/status`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Reports"],
    }),
    resolveReport: builder.mutation({
      query: (id) => ({
        url: `/user/reports/${id}/resolve`,
        method: "PATCH",
      }),
      invalidatesTags: ["Reports"],
    }),
  }),
});

export const {
  useGetReportsQuery,
  useAddReportMutation,
  useUpdateReportStatusMutation,
  useResolveReportMutation,
} = reportApi;
