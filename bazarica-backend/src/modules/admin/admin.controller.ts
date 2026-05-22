import { Request, Response } from "express";
import * as adminService from "./admin.service.js";

export const getDashboardData = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const data = await adminService.getDashboardMetrics();
    res.status(200).json({ success: true, ...data });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
};

export const updatedProductByAdmin = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const updateData = req.body;

    const result = await adminService.updateProductById(id, updateData);

    if (result.matchedCount === 0) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    res.status(200).json({ message: "Product updated by admin" });
  } catch (error) {
    console.error("Admin update error:", error);
    res.status(500).json({ error: "Failed to update product" });
  }
};
