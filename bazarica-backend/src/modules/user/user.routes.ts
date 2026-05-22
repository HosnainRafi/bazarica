import { Router } from "express";
import { uploadReportImage } from "../../shared/middlewares/uploadReportImage.js";
import * as userController from "./user.controller.js";

const router = Router();

router.get("/ping", (req, res) => {
  res.send("pong");
});
router.get("/reports", userController.getUserReports);
router.patch("/reports/:id/status", userController.updateReportStatus);
router.patch("/reports/:id/resolve", userController.resolveReport);
router.post(
  "/addreports",
  uploadReportImage.single("image"),
  userController.addUserReports,
);
router.get("/vendors", userController.getVendors);

export default router;
