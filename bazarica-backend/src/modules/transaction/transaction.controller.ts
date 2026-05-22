import { Request, Response } from "express";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as transactionService from "./transaction.service.js";

export const addVendorPaymentMethods = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { methodType, details } = req.body;

    await transactionService.upsertPaymentMethod(id, {
      vendorId: id,
      methodType,
      details,
    });
    res.status(200).json({ message: "Payment method saved" });
  } catch (error) {
    console.error("Add payment method error:", error);
    res.status(500).json({ error: "Failed to save payment method" });
  }
};

export const getAllVendorsPaymentMethods = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const methods = await transactionService.findAllPaymentMethods();
    res.status(200).json(methods);
  } catch (error) {
    console.error("Get payment methods error:", error);
    res.status(500).json({ error: "Failed to fetch payment methods" });
  }
};

export const getMyPaymentMethod = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const method = await transactionService.findPaymentMethodByVendorId(id);
    res.status(200).json(method);
  } catch (error) {
    console.error("Get my payment method error:", error);
    res.status(500).json({ error: "Failed to fetch payment method" });
  }
};
