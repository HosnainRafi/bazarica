import { Router } from "express";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as productController from "../product/product.controller.js";
import {
  adminUpdateProductStatus,
  getAdminAllProducts,
} from "../product/product.controller.js";
import * as adminController from "./admin.controller.js";

const router = Router();

router.get(
  "/dashboard-matrix",
  verifyToken,
  authorizeRole("admin"),
  adminController.getDashboardData,
);
router.get(
  "/all-products",
  verifyToken,
  authorizeRole("admin"),
  getAdminAllProducts,
);
router.patch(
  "/products/:id/status",
  verifyToken,
  authorizeRole("admin"),
  adminUpdateProductStatus,
);
router.patch(
  "/products/:id/free-delivery",
  verifyToken,
  authorizeRole("admin"),
  productController.adminUpdateFreeDeliveryStatus,
);
router.patch(
  "/products/update/:id",
  verifyToken,
  authorizeRole("admin"),
  adminController.updatedProductByAdmin,
);
router.patch(
  "/products/:id/review-update",
  verifyToken,
  authorizeRole("admin"),
  adminController.reviewPendingProductUpdate,
);

export default router;
