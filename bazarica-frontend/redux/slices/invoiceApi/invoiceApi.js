import { baseApi } from "../../api/baseApi";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

export const invoiceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInvoices: builder.query({
      query: (params = {}) => ({
        url: "/invoices",
        method: "GET",
        params: cleanParams(params),
      }),
      providesTags: ["Invoices"],
    }),
    getInvoiceById: builder.query({
      query: (id) => ({
        url: `/invoices/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Invoices", id }],
    }),
  }),
});

export const { useGetInvoicesQuery, useGetInvoiceByIdQuery } = invoiceApi;