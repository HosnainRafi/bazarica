import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as notificationController from "./notification.controller.js";

const router = Router();

router.get(
  "/vendor/:vendorId",
  verifyToken,
  notificationController.getVendorNotifications,
);
router.patch(
  "/vendor/:vendorId/seen-all",
  verifyToken,
  notificationController.markAllVendorNotificationsSeen,
);
router.patch(
  "/:id/seen",
  verifyToken,
  notificationController.markVendorNotificationSeen,
);

export default router;
