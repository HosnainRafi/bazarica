import { Response } from "express";
import { ObjectId } from "mongodb";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as invoiceService from "./invoice.service.js";

const buildScopedInvoiceQuery = (req: AuthenticatedRequest) => {
  const { type, referenceId } = req.query;
  const query: Record<string, any> = {};

  if (type) {
    query.type = String(type);
  }

  if (referenceId) {
    query.referenceId = String(referenceId);
  }

  const userRole = req.user?.role;
  const userEmail = req.user?.email;
  const userId = req.user?.sub;

  if (userRole === "admin") {
    if (req.query.customerEmail) {
      query["issuedTo.email"] = String(req.query.customerEmail);
    }

    if (req.query.vendorId) {
      query["issuedTo.vendorId"] = String(req.query.vendorId);
    }

    return query;
  }

  if (userRole === "seller") {
    query["issuedTo.role"] = "seller";
    query.$or = [
      { "issuedTo.vendorId": userId || null },
      { "issuedTo.email": userEmail || null },
    ];
    return query;
  }

  query.$or = [
    { "issuedTo.email": userEmail || null },
    { "metadata.customerEmail": userEmail || null },
  ];
  return query;
};

const canAccessInvoice = (req: AuthenticatedRequest, invoice: any) => {
  const userRole = req.user?.role;
  const userEmail = req.user?.email;
  const userId = req.user?.sub;

  if (userRole === "admin") {
    return true;
  }

  if (userRole === "seller") {
    return (
      invoice?.issuedTo?.role === "seller" &&
      (invoice?.issuedTo?.vendorId === userId ||
        invoice?.issuedTo?.email === userEmail)
    );
  }

  return (
    invoice?.issuedTo?.email === userEmail ||
    invoice?.metadata?.customerEmail === userEmail
  );
};

export const getInvoices = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const invoices = await invoiceService.findInvoices(buildScopedInvoiceQuery(req));
    res.status(200).json({ success: true, invoices });
  } catch (error: any) {
    console.error("getInvoices error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch invoices" });
  }
};

export const getInvoiceById = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ success: false, message: "Invalid invoice id" });
      return;
    }

    const invoice = await invoiceService.findInvoiceById(id);

    if (!invoice) {
      res.status(404).json({ success: false, message: "Invoice not found" });
      return;
    }

    if (!canAccessInvoice(req, invoice)) {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }

    res.status(200).json({ success: true, invoice });
  } catch (error: any) {
    console.error("getInvoiceById error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch invoice" });
  }
};