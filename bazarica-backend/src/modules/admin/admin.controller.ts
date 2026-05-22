import { Request, Response } from "express";
import { insertVendorNotification } from "../notification/notification.service.js";
import * as productService from "../product/product.service.js";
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

export const reviewPendingProductUpdate = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { action, rejectionReason } = req.body;

    if (!action || !["approve", "reject"].includes(action)) {
      res
        .status(400)
        .json({ message: "Invalid action. Use 'approve' or 'reject'" });
      return;
    }

    // Fetch product to get vendor info for notification
    const product = await adminService.productCollection.findOne({
      _id: new (await import("mongodb")).ObjectId(id),
    });

    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    if (!product.pendingUpdate || product.pendingUpdate.status !== "pending") {
      res.status(400).json({ message: "No pending update to review" });
      return;
    }

    if (action === "approve") {
      const result = await productService.approvePendingUpdate(id);

      if (result.modifiedCount === 0) {
        res.status(400).json({ message: "Failed to approve update" });
        return;
      }

      // Notify vendor
      await insertVendorNotification({
        vendorId: product.vendorId,
        vendorEmail: product.vendorEmail,
        type: "product_update_approved",
        title: "Product update approved",
        message: `Your update for "${product.name}" has been approved and is now live.`,
        seen: false,
        createdAt: new Date(),
        metadata: {
          productId: id,
          productName: product.name,
        },
      });

      res.status(200).json({ message: "Product update approved and applied" });
    } else {
      const result = await productService.rejectPendingUpdate(
        id,
        rejectionReason,
      );

      if (result.matchedCount === 0) {
        res.status(400).json({ message: "Failed to reject update" });
        return;
      }

      // Notify vendor
      await insertVendorNotification({
        vendorId: product.vendorId,
        vendorEmail: product.vendorEmail,
        type: "product_update_rejected",
        title: "Product update rejected",
        message: `Your update for "${product.name}" was rejected.${rejectionReason ? ` Reason: ${rejectionReason}` : ""}`,
        seen: false,
        createdAt: new Date(),
        metadata: {
          productId: id,
          productName: product.name,
          rejectionReason: rejectionReason || undefined,
        },
      });

      res.status(200).json({ message: "Product update rejected" });
    }
  } catch (error) {
    console.error("Review pending update error:", error);
    res.status(500).json({ error: "Failed to review product update" });
  }
};
