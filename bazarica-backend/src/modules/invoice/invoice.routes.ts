import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as invoiceController from "./invoice.controller.js";

const router = Router();

router.get("/", verifyToken, invoiceController.getInvoices);
router.get("/:id", verifyToken, invoiceController.getInvoiceById);

export default router;