import { Request, Response } from "express";
import { ObjectId } from "mongodb";
import * as invoiceService from "../invoice/invoice.service.js";
import { NewUserReport, ReportDecision } from "./user.interface.js";
import * as userService from "./user.service.js";
import {
  addReportSchema,
  updateReportStatusSchema,
} from "./user.validation.js";

const getOrderCustomer = (order: any) => ({
  name: order?.customer?.name || order?.customerName || null,
  email: order?.customer?.email || order?.customerEmail || null,
  phone: order?.customer?.phone || order?.phone || null,
  address: order?.customer?.address || order?.address || null,
});

const getOrderItemProductId = (item: any) => {
  if (!item) return null;
  if (typeof item.productId === "object" && item.productId?._id) {
    return String(item.productId._id);
  }

  return item.productId ? String(item.productId) : null;
};

const getOrderSubtotal = (order: any) =>
  Array.isArray(order?.items)
    ? order.items.reduce(
        (sum: number, item: any) =>
          sum + Number(item?.price || 0) * Number(item?.quantity || 0),
        0,
      )
    : 0;

const buildDecision = (
  actorType: "vendor" | "admin",
  status: "approved" | "rejected" | "resolved",
  actorEmail?: string,
  note?: string,
): ReportDecision => ({
  actorType,
  status,
  actorEmail: actorEmail?.trim() || null,
  note: note?.trim() || null,
  createdAt: new Date(),
});

export const addUserReports = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const parsedBody = addReportSchema.safeParse(req.body);

    if (!parsedBody.success) {
      res.status(400).json({
        success: false,
        message:
          parsedBody.error.issues[0]?.message ?? "Invalid report payload",
      });
      return;
    }

    const { orderId, productId, userEmail, requestType, message } =
      parsedBody.data;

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

    const order = await userService.findOrderById(orderId);

    if (!order) {
      res.status(404).json({ success: false, message: "Order not found" });
      return;
    }

    const orderCustomer = getOrderCustomer(order);
    if (
      orderCustomer.email &&
      orderCustomer.email.toLowerCase() !== userEmail.trim().toLowerCase()
    ) {
      res.status(403).json({
        success: false,
        message: "You can only create requests for your own orders",
      });
      return;
    }

    const matchedItem = productId
      ? (order?.items || []).find(
          (item: any) => getOrderItemProductId(item) === productId,
        )
      : (order?.items || [])[0];

    if (!matchedItem) {
      res.status(400).json({
        success: false,
        message: "Product not found in this order",
      });
      return;
    }

    const resolvedProductId = getOrderItemProductId(matchedItem);
    const product =
      resolvedProductId && ObjectId.isValid(resolvedProductId)
        ? await userService.findProductById(resolvedProductId)
        : null;
    const vendorEmail =
      matchedItem?.vendorEmail || product?.vendorEmail || null;
    const matchingShipment = (order?.shipments || []).find(
      (shipment: any) => shipment?.vendorEmail === vendorEmail,
    );
    const subtotal = getOrderSubtotal(order);
    const deliveryCharge = Number(
      order?.deliveryCharge || order?.delivery?.charge || 0,
    );
    const total = Number(
      order?.totalAmount || order?.total || subtotal + deliveryCharge,
    );

    const doc: NewUserReport = {
      orderId: new ObjectId(orderId),
      productId:
        resolvedProductId && ObjectId.isValid(resolvedProductId)
          ? new ObjectId(resolvedProductId)
          : null,
      userEmail: userEmail.trim(),
      requestType,
      message: message.trim(),
      reportImage:
        (req as any).file?.path || (req as any).file?.secure_url || null,
      status: "pending_vendor_review",
      vendorEmail,
      vendorName: matchedItem?.vendorName || product?.vendorName || null,
      vendorId: matchedItem?.vendorId || product?.vendorId || null,
      productSnapshot: {
        productId: resolvedProductId,
        name: matchedItem?.name || product?.name || "Unknown product",
        imageUrl: matchedItem?.imageUrl || product?.imageUrl || null,
        price: Number(matchedItem?.price || product?.price || 0),
        quantity: Number(matchedItem?.quantity || 1),
        selectedColor: matchedItem?.selectedColor || matchedItem?.color || null,
        selectedSize: matchedItem?.selectedSize || matchedItem?.size || null,
        vendorEmail,
        vendorName: matchedItem?.vendorName || product?.vendorName || null,
        vendorId: matchedItem?.vendorId || product?.vendorId || null,
      },
      orderSnapshot: {
        orderId,
        status: order?.status || null,
        createdAt: order?.createdAt || null,
        subtotal,
        deliveryCharge,
        total,
        trackingId:
          matchingShipment?.pathao?.consignmentId ||
          matchingShipment?.trackingId ||
          null,
      },
      customerSnapshot: {
        name: orderCustomer.name,
        email: userEmail.trim(),
        phone: orderCustomer.phone,
        address: orderCustomer.address,
      },
      vendorDecision: null,
      adminDecision: null,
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
    const { status, requestType, userEmail, vendorEmail } = req.query;
    const filters: Record<string, any> = {};

    if (status) {
      filters.status = status;
    }

    if (requestType) {
      filters.requestType = requestType;
    }

    if (userEmail) {
      filters.userEmail = String(userEmail).trim();
    }

    if (vendorEmail) {
      filters.vendorEmail = String(vendorEmail).trim();
    }

    const reports = await userService.findUserReportsWithDetails(filters);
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

    const report = await userService.findReportById(id);
    if (!report) {
      res.status(404).json({ success: false, message: "Report not found" });
      return;
    }

    if (!["approved", "rejected"].includes(report.status)) {
      res.status(409).json({
        success: false,
        message: "Only approved or rejected requests can be resolved",
      });
      return;
    }

    await userService.updateReportById(id, {
      status: "resolved",
      adminDecision: buildDecision("admin", "resolved"),
      updatedAt: new Date(),
    });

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

export const updateReportStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: "Invalid report id" });
      return;
    }

    const parsedBody = updateReportStatusSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        success: false,
        message:
          parsedBody.error.issues[0]?.message ??
          "Invalid report update payload",
      });
      return;
    }

    const report = await userService.findReportById(id);
    if (!report) {
      res.status(404).json({ success: false, message: "Report not found" });
      return;
    }

    const { actorType, actorEmail, note, status } = parsedBody.data;

    if (actorType === "vendor") {
      if (report.status !== "pending_vendor_review") {
        res.status(409).json({
          success: false,
          message: "This request is no longer waiting for vendor review",
        });
        return;
      }

      if (!["approved", "rejected"].includes(status)) {
        res.status(400).json({
          success: false,
          message: "Vendor can only approve or reject a request",
        });
        return;
      }

      await userService.updateReportById(id, {
        status: "pending_admin_review",
        vendorDecision: buildDecision("vendor", status, actorEmail, note),
        updatedAt: new Date(),
      });

      res.status(200).json({
        success: true,
        message: "Vendor review saved and sent to Bazarica",
      });
      return;
    }

    if (status === "resolved") {
      if (!["approved", "rejected"].includes(report.status)) {
        res.status(409).json({
          success: false,
          message: "Only completed requests can be resolved",
        });
        return;
      }

      await userService.updateReportById(id, {
        status: "resolved",
        adminDecision: buildDecision("admin", "resolved", actorEmail, note),
        updatedAt: new Date(),
      });

      if (report.status === "approved") {
        await invoiceService.issueCreditNote(id, report);
      }

      res.status(200).json({ success: true, message: "Request resolved" });
      return;
    }

    if (report.status !== "pending_admin_review") {
      res.status(409).json({
        success: false,
        message: "This request is not waiting for Bazarica review",
      });
      return;
    }

    await userService.updateReportById(id, {
      status,
      adminDecision: buildDecision("admin", status, actorEmail, note),
      updatedAt: new Date(),
    });

    res.status(200).json({
      success: true,
      message: `Request ${status} by Bazarica`,
    });
  } catch (err) {
    console.error("Error updating report status:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to update report status" });
  }
};
