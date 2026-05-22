// src/redux/baseApi.js (বা যেখানে রাখো)
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getSession } from "next-auth/react";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_BACKEND_URL,
    credentials: "include",
    prepareHeaders: async (headers) => {
      const session = await getSession(); // { accessToken: "..." }
      const token = session?.accessToken;
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: [
    "Favorite",
    "Product",
    "Products",
    "PaymentMethod",
    "SellerRequest",
    "Cart",
    "SellerProduct",
    "Reports",
    "Transactions",
    "Wallet",
    "WithdrawRequests",
    "AdminWallet",
    "Questions",
    "Address",
    "FlashsaleProducts",
    "FlashsaleArchive",
    "Vendors",
    "Notifications",
    "Combos",
    "Invoices",
  ],
  endpoints: () => ({}),
});
