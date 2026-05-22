import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import * as sellerController from "./seller.controller.js";
import { getVendorProducts, requestFlashSale } from "../product/product.controller.js";

const router = Router();

router.post("/request", sellerController.submitSellerRequest);
router.get("/requests", verifyToken, authorizeRole("admin"), sellerController.getAllSellerRequests);
router.patch("/request/:id", verifyToken, sellerController.updateSellerRequestStatus);
router.get("/:vendorId", verifyToken, authorizeRole("seller"), getVendorProducts);
router.patch("/products/:id/flash-sale-request", requestFlashSale);

export default router;
