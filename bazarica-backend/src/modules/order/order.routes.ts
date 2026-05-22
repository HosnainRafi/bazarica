import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import * as orderController from "./order.controller.js";

const router = Router();

router.post("/checkout", verifyToken, orderController.checkoutOrder);
router.get("/my-orders", orderController.getMyOrders);
router.patch("/:id", verifyToken, orderController.updateStatus);
router.get("/vendor/:vendorId", verifyToken, authorizeRole("seller"), orderController.getVendorOrders);
router.get("/all-vendors-wallet", orderController.getAllVendorsWalletSummary);
router.get("/", orderController.getAllOrders);
router.get("/vendor-wallet/:vendorId", verifyToken, authorizeRole("seller"), orderController.getVendorWallet);
router.post("/pathao-webhook", orderController.pathaoWebhookController);

export default router;
