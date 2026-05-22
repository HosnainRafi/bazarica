import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import cron from "node-cron";

dotenv.config();

// Module routes
import addressRoutes from "./modules/address/address.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import cartRoutes from "./modules/cart/cart.routes.js";
import comboRoutes from "./modules/combo/combo.routes.js";
import contactRoutes from "./modules/contact/contact.routes.js";
import favoriteRoutes from "./modules/favorite/favorite.routes.js";
import invoiceRoutes from "./modules/invoice/invoice.routes.js";
import notificationRoutes from "./modules/notification/notification.routes.js";
import orderRoutes from "./modules/order/order.routes.js";
import productRoutes from "./modules/product/product.routes.js";
import questionRoutes from "./modules/question/question.routes.js";
import reviewRoutes from "./modules/review/review.routes.js";
import sellerRoutes from "./modules/seller/seller.routes.js";
import transactionRoutes from "./modules/transaction/transaction.routes.js";
import userRoutes from "./modules/user/user.routes.js";
import withdrawRoutes from "./modules/withdraw/withdraw.routes.js";

import { clearExpiredFlashSales } from "./modules/product/product.controller.js";

const app = express();

// Global Middlewares
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://bazarica.com.bd",
      "https://www.bazarica.com.bd",
      "https://bazarica-9au3tyzq0-whitey1234s-projects.vercel.app",
      "https://bazarica-git-najmul-hassan-whitey1234s-projects.vercel.app",
      "https://bazarica.vercel.app",
    ],
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// Cron job: clear expired flash sales every minute
cron.schedule("* * * * *", async () => {
  try {
    await clearExpiredFlashSales();
  } catch (error) {
    console.error("Error in cron job:", error);
  }
});

// Health check
app.get("/", (req, res) => {
  res.send("Bazarica Backend API is running!");
});

// Mount routes
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/combos", comboRoutes);
app.use("/orders", orderRoutes);
app.use("/review", reviewRoutes);
app.use("/questions", questionRoutes);
app.use("/admin", adminRoutes);
app.use("/seller", sellerRoutes);
app.use("/contact", contactRoutes);
app.use("/user", userRoutes);
app.use("/favorites", favoriteRoutes);
app.use("/invoices", invoiceRoutes);
app.use("/notifications", notificationRoutes);
app.use("/transactions", transactionRoutes);
app.use("/withdraw", withdrawRoutes);
app.use("/address", addressRoutes);

export default app;
