import { Router } from "express";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as productController from "./product.controller.js";

const router = Router();

router.get("/just-for-you", productController.getJustForYouProduct);
router.post(
  "/add",
  verifyToken,
  authorizeRole("seller"),
  productController.addProduct,
);
router.get("/suggest", productController.getSuggestProduct);
router.get("/on-sale", productController.getOfferedProduct);
router.delete("/delete/:id", verifyToken, productController.deleteProduct);
router.patch("/update/:id", verifyToken, productController.updatedProduct);
router.patch(
  "/toggle-visibility/:id",
  verifyToken,
  productController.toggleProductVisibility,
);
router.patch(
  "/:id/free-delivery/request",
  verifyToken,
  authorizeRole("seller"),
  productController.requestFreeDeliveryStatus,
);
router.patch("/:id/flash-sale-request", productController.requestFlashSale);
router.patch(
  "/:id/cancel-flash-sale",
  productController.cancelFlashSaleRequest,
);
router.get("/", productController.getAllProducts);
router.get(
  "/admin/all-products",
  verifyToken,
  authorizeRole("admin"),
  productController.getAdminAllProducts,
);
router.get("/admin/flashsale-archive", productController.getFlashSaleArchive);
router.get("/:id", productController.getProductById);

export default router;
