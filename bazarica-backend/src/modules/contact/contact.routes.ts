import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import * as contactController from "./contact.controller.js";

const router = Router();

router.post("/", contactController.postContactMessage);
router.get("/", verifyToken, authorizeRole("admin"), contactController.getAllContactMessages);

export default router;
