import { Router } from "express";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as comboController from "./combo.controller.js";

const router = Router();

router.get("/", comboController.getPublicCombos);
router.get(
  "/admin/all",
  verifyToken,
  authorizeRole("admin"),
  comboController.getAdminCombos,
);
router.get(
  "/vendor/:vendorId",
  verifyToken,
  authorizeRole("seller", "admin"),
  comboController.getVendorCombos,
);
router.post(
  "/",
  verifyToken,
  authorizeRole("seller"),
  comboController.createCombo,
);
router.patch(
  "/:id/request-edit",
  verifyToken,
  authorizeRole("seller"),
  comboController.requestComboEdit,
);
router.patch(
  "/:id/request-status",
  verifyToken,
  authorizeRole("seller"),
  comboController.requestComboStatus,
);
router.patch(
  "/admin/:id",
  verifyToken,
  authorizeRole("admin"),
  comboController.adminUpdateCombo,
);
router.get("/:id", comboController.getComboById);

export default router;
