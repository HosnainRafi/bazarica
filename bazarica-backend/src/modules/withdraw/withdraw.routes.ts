import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as withdrawController from "./withdraw.controller.js";

const router = Router();

router.post(
  "/vendor/payout-request/:id",
  verifyToken,
  withdrawController.requestWithdraw,
);
router.patch(
  "/update-status/:id",
  verifyToken,
  withdrawController.updateWithdrawStatus,
);
router.get("/all-requests", withdrawController.getAllWithdrawRequests);
router.get(
  "/vendor/my-payment-request/:id",
  verifyToken,
  withdrawController.getMyWithdrawRequest,
);

export default router;
