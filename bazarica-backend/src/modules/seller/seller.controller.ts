import { Request, Response } from "express";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as sellerService from "./seller.service.js";

export const submitSellerRequest = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const data = { ...req.body, status: "pending", createdAt: new Date() };
    const result = await sellerService.insertSellerRequest(data);
    res.status(201).json({
      message: "Seller request submitted",
      insertedId: result.insertedId,
    });
  } catch (error) {
    console.error("Seller request error:", error);
    res.status(500).json({ error: "Failed to submit seller request" });
  }
};

export const getAllSellerRequests = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const requests = await sellerService.findAllSellerRequests();
    res.status(200).json(requests);
  } catch (error) {
    console.error("Get seller requests error:", error);
    res.status(500).json({ error: "Failed to fetch seller requests" });
  }
};

export const updateSellerRequestStatus = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status, assignedCourier } = req.body;

    const updateData: Record<string, any> = { status };
    if (assignedCourier) updateData.assignedCourier = assignedCourier;

    const result = await sellerService.updateRequestStatus(id, updateData);

    if (result.matchedCount === 0) {
      res.status(404).json({ message: "Request not found" });
      return;
    }

    res.status(200).json({ message: `Request ${status}` });
  } catch (error) {
    console.error("Update seller request error:", error);
    res.status(500).json({ error: "Failed to update request" });
  }
};
