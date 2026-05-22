import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import * as cartController from "./cart.controller.js";

const router = Router();

router.post("/add", verifyToken, authorizeRole("user"), cartController.addToCart);
router.post("/checkout-summary", verifyToken, authorizeRole("user"), cartController.getCheckoutSummary);
router.get("/my", verifyToken, authorizeRole("user"), cartController.getMyCartData);
router.get("/", verifyToken, authorizeRole("user"), cartController.getCartDetails);
router.delete("/:id", verifyToken, authorizeRole("user"), cartController.deleteCartItem);
router.patch("/:id", verifyToken, authorizeRole("user"), cartController.updateCartQuantity);
router.post("/clear-after-checkout", verifyToken, authorizeRole("user"), cartController.clearCartAfterCheckout);
router.post("/calculate-delivery", cartController.calculateDeliveryCharge);

export default router;
