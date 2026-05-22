import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import * as adminController from "./admin.controller.js";
import { getAdminAllProducts, adminUpdateProductStatus } from "../product/product.controller.js";

const router = Router();

router.get("/dashboard-matrix", verifyToken, authorizeRole("admin"), adminController.getDashboardData);
router.get("/all-products", verifyToken, authorizeRole("admin"), getAdminAllProducts);
router.patch("/products/:id/status", verifyToken, authorizeRole("admin"), adminUpdateProductStatus);
router.patch("/products/update/:id", verifyToken, authorizeRole("admin"), adminController.updatedProductByAdmin);

export default router;
