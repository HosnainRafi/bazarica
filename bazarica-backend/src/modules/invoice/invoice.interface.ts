import { ObjectId } from "mongodb";

export type InvoiceType =
  | "customer_order"
  | "vendor_payout"
  | "admin_settlement"
  | "credit_note";

export type InvoiceStatus = "issued" | "emailed" | "cancelled";

export type InvoiceReferenceType = "order" | "withdraw" | "report";

export interface InvoiceParty {
  role: "customer" | "seller" | "admin";
  name: string;
  email?: string | null;
  vendorId?: string | null;
}

export interface InvoiceLineItem {
  label: string;
  description?: string | null;
  quantity: number;
  unitAmount: number;
  totalAmount: number;
}

export interface InvoiceTotals {
  subtotal: number;
  deliveryCharge: number;
  chargeAmount: number;
  discountAmount: number;
  totalAmount: number;
  currency: "BDT";
}

export interface InvoiceDocument {
  _id?: ObjectId;
  invoiceNumber: string;
  type: InvoiceType;
  status: InvoiceStatus;
  referenceType: InvoiceReferenceType;
  referenceId: string;
  issuedTo: InvoiceParty;
  issuedBy: InvoiceParty;
  lineItems: InvoiceLineItem[];
  totals: InvoiceTotals;
  note?: string | null;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  emailedAt?: Date | null;
}

export type NewInvoiceDocument = Omit<InvoiceDocument, "_id">;