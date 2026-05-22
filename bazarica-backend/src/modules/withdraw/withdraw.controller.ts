import { Request, Response } from "express";
import * as invoiceService from "../invoice/invoice.service.js";
import { WithdrawRequest } from "./withdraw.interface.js";
import * as withdrawService from "./withdraw.service.js";

export const requestWithdraw = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { amount, chargeAmount, payableAmount } = req.body;

    const vendorPaymentInfo = await withdrawService.getVendorPaymentMethod(id);

    if (!vendorPaymentInfo) {
      res.status(400).json({
        success: false,
        message: "No payment method set up. Please configure one first.",
      });
      return;
    }

    const newRequest: Omit<WithdrawRequest, "_id"> = {
      vendorId: id,
      requestAmount: parseFloat(amount),
      chargeAmount: parseFloat(chargeAmount),
      payableAmount: parseFloat(payableAmount),
      methodType: vendorPaymentInfo.methodType,
      paymentDetails: vendorPaymentInfo.details,
      status: "pending",
      requestDate: new Date(),
    };

    const result = await withdrawService.createWithdrawRequest(newRequest);

    res.status(200).json({
      success: true,
      message: "Withdraw request submitted successfully.",
      requestId: result.insertedId,
    });
  } catch (error: any) {
    console.error("Withdraw request error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateWithdrawStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status, reason } = req.body;

    const existingRequest = await withdrawService.findWithdrawById(id);

    if (!existingRequest) {
      res.status(404).json({ success: false, message: "Request not found." });
      return;
    }

    if (existingRequest.status !== "pending") {
      res.status(400).json({
        success: false,
        message: `This request has already been ${existingRequest.status}.`,
      });
      return;
    }

    const updateData: Record<string, any> = {
      status,
      updatedAt: new Date(),
    };

    if (status === "rejected") {
      updateData.rejectionReason = reason || "No reason provided";
    }

    if (status === "approved") {
      updateData.paidAt = new Date();
    }

    const result = await withdrawService.updateWithdrawStatus(id, updateData);

    if (status === "approved") {
      const vendor = await invoiceService.findUserById(existingRequest.vendorId);
      const approvedRequest = {
        ...existingRequest,
        ...updateData,
      };

      await invoiceService.issueVendorPayoutInvoice(id, approvedRequest, vendor);
      await invoiceService.issueAdminSettlementInvoice(
        id,
        approvedRequest,
        vendor,
      );
    }

    res.status(200).json({
      success: true,
      message: `Withdraw request ${status as string} successfully.`,
      data: result,
    });
  } catch (error: any) {
    console.error("Update withdraw status error:", error.message);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

export const getAllWithdrawRequests = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const requests = await withdrawService.getAllWithdrawRequests();
    res.status(200).json({ success: true, data: requests });
  } catch (error: any) {
    console.error("Get all withdraw requests error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyWithdrawRequest = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!id) {
      res
        .status(400)
        .json({ success: false, message: "Vendor ID is required." });
      return;
    }

    const requests = await withdrawService.getVendorWithdrawRequests(id);

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error: any) {
    console.error("Get my withdraw requests error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch data." });
  }
};
