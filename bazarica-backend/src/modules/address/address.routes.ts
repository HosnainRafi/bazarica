import { Router } from "express";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as addressController from "./address.controller.js";

const router = Router();

router.get(
  "/user",
  verifyToken,
  authorizeRole("user"),
  addressController.getUserAddresses,
);
router.get("/all", addressController.getAllAddresses);
router.post(
  "/create",
  verifyToken,
  authorizeRole("user"),
  addressController.createAddress,
);
router.patch(
  "/:id",
  verifyToken,
  authorizeRole("user"),
  addressController.updateAddress,
);
router.delete(
  "/:id",
  verifyToken,
  authorizeRole("user"),
  addressController.deleteAddress,
);

export default router;
