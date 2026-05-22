import Nav from "@/Components/Common/Nav";
import ProductCompareBar from "@/Components/Common/ProductCompareBar";
import { ProductCompareProvider } from "@/Components/Common/ProductCompareContext";
import SessionWrapper from "@/Components/Common/SessionWrapper";
import { getServerSession } from "next-auth";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { ReduxProvider } from "../../redux/Providers/Provider";
import { authOptions } from "@/lib/auth";
import { Toaster } from "react-hot-toast";
import LayoutClient from "../Components/Common/LayoutClient";
import ScrollToTop from "../Components/Common/ScrollToTop";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Bazarica | Online Shopping Platform in Bangladesh",
  description:
    "Bazarica is a modern eCommerce platform in Bangladesh where you can buy quality products at the best price. Shop electronics, fashion, groceries and more with fast delivery.",
};

export default async function RootLayout({ children }) {
  let session = null;
  try {
    session = await getServerSession(authOptions);
  } catch (err) {
    console.error("getServerSession error:", err);
    session = null;
  }

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-primary/6  min-h-screen`}
        suppressHydrationWarning={true}
      >
        <ReduxProvider>
          <ProductCompareProvider>
            {/*  TOASTER — GLOBAL */}
            <Toaster
              position="top-right"
              theme="light"
              containerStyle={{
                top: 100, //  ekhane value barale aro niche nambe
                right: 10,
              }}
              toastOptions={{
                className: "border border-red-500",
                style: {
                  background: "#ffffff",
                  color: "#EF4444",
                },
              }}
            />

            <Nav session={session} />
            <SessionWrapper session={session}>
              <LayoutClient className="">{children}</LayoutClient>
              <ProductCompareBar />
            </SessionWrapper>
            {/* 🌟 Scroll to Top Button (works on all pages) */}
            <ScrollToTop />
          </ProductCompareProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
