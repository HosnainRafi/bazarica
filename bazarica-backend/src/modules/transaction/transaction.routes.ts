import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as transactionController from "./transaction.controller.js";

const router = Router();

router.post("/vendor-payment-methods/:id", verifyToken, transactionController.addVendorPaymentMethods);
router.get("/vendor/all-payment-methods", verifyToken, transactionController.getAllVendorsPaymentMethods);
router.get("/vendor/vendor-payment-method/:id", verifyToken, transactionController.getMyPaymentMethod);

export default router;
