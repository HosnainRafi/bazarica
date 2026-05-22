import { Response } from "express";
import { ObjectId } from "mongodb";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as notificationService from "./notification.service.js";

const canAccessVendorNotifications = (
  req: AuthenticatedRequest,
  vendorId: string,
) => req.user?.role === "admin" || req.user?.sub === vendorId;

export const getVendorNotifications = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const vendorId = req.params.vendorId as string;
    const parsedLimit = Number.parseInt(String(req.query.limit || "20"), 10);

    if (!canAccessVendorNotifications(req, vendorId)) {
      res
        .status(403)
        .json({ message: "Not authorised to view these notifications" });
      return;
    }

    const [notifications, unreadCount] = await Promise.all([
      notificationService.findVendorNotificationsByVendorId(
        vendorId,
        parsedLimit,
      ),
      notificationService.countUnreadVendorNotifications(vendorId),
    ]);

    res.status(200).json({ success: true, notifications, unreadCount });
  } catch (error) {
    console.error("Get vendor notifications error:", error);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

export const markVendorNotificationSeen = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const vendorId = req.user?.sub as string;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid notification id" });
      return;
    }

    if (!vendorId) {
      res.status(401).json({ message: "Unauthorised" });
      return;
    }

    const result = await notificationService.markNotificationSeen(id, vendorId);

    if (!result.matchedCount) {
      res.status(404).json({ message: "Notification not found" });
      return;
    }

    res.status(200).json({ message: "Notification marked as seen" });
  } catch (error) {
    console.error("Mark vendor notification seen error:", error);
    res.status(500).json({ message: "Failed to update notification" });
  }
};

export const markAllVendorNotificationsSeen = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const vendorId = req.params.vendorId as string;

    if (!canAccessVendorNotifications(req, vendorId)) {
      res
        .status(403)
        .json({ message: "Not authorised to update these notifications" });
      return;
    }

    const result =
      await notificationService.markAllVendorNotificationsSeen(vendorId);
    res.status(200).json({
      message: "All notifications marked as seen",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Mark all vendor notifications seen error:", error);
    res.status(500).json({ message: "Failed to update notifications" });
  }
};
