import { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { NewUserReport } from "./user.interface.js";
import { addReportSchema } from "./user.validation.js";
import * as userService from "./user.service.js";

export const addUserReports = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const parsedBody = addReportSchema.safeParse(req.body);

    if (!parsedBody.success) {
      res.status(400).json({
        success: false,
        message: parsedBody.error.issues[0]?.message ?? "Invalid report payload",
      });
      return;
    }

    const { orderId, productId, userEmail, message } = parsedBody.data;

    if (!ObjectId.isValid(orderId)) {
      res.status(400).json({
        success: false,
        message: "Invalid orderId",
      });
      return;
    }

    if (productId && !ObjectId.isValid(productId)) {
      res.status(400).json({
        success: false,
        message: "Invalid productId",
      });
      return;
    }

    const doc: NewUserReport = {
      orderId: new ObjectId(orderId),
      productId: productId ? new ObjectId(productId) : null,
      userEmail: userEmail.trim(),
      message: message.trim(),
      reportImage:
        (req as any).file?.path || (req as any).file?.secure_url || null,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await userService.insertReport(doc);
    res
      .status(201)
      .json({ success: true, report: { _id: result.insertedId, ...doc } });
  } catch (err) {
    console.error("Error creating report:", err);
    res
      .status(500)
      .json({ success: false, message: "Server error while creating report" });
  }
};

export const getUserReports = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const reports = await userService.findUserReportsWithDetails();
    res.status(200).json({ success: true, reports });
  } catch (err) {
    console.error("Error fetching reports:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch reports" });
  }
};

export const resolveReport = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: "Invalid report id" });
      return;
    }

    const result = await userService.resolveReportById(id);
    if (result.matchedCount === 0) {
      res.status(404).json({ success: false, message: "Report not found" });
      return;
    }
    res.status(200).json({ success: true, message: "Report resolved" });
  } catch (err) {
    console.error("Error resolving report:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to resolve report" });
  }
};

export const getVendors = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const vendors = await userService.findVendors();
    res.status(200).json({ success: true, vendors });
  } catch (err) {
    console.error("Error fetching vendors:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch vendors" });
  }
};
