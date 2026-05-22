import { Collection, ObjectId } from "mongodb";
import client from "../../config/db.js";
import {
  InvoiceDocument,
  InvoiceLineItem,
  InvoiceReferenceType,
  InvoiceType,
  NewInvoiceDocument,
} from "./invoice.interface.js";
import { sendInvoiceEmail } from "./invoice.mailer.js";

const db = client.db("Bazarica");

export const invoiceCollection: Collection<InvoiceDocument> =
  db.collection("invoices");
export const usersCollection: Collection = db.collection("users");

const INVOICE_PREFIX: Record<InvoiceType, string> = {
  customer_order: "INV",
  vendor_payout: "PAY",
  admin_settlement: "SET",
  credit_note: "CRN",
};

export const buildInvoiceNumber = (type: InvoiceType) => {
  const prefix = INVOICE_PREFIX[type];
  const timestamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${suffix}`;
};

export const createInvoice = async (doc: NewInvoiceDocument) => {
  return invoiceCollection.insertOne(doc);
};

export const findInvoiceById = async (id: string) => {
  return invoiceCollection.findOne({ _id: new ObjectId(id) });
};

export const findInvoices = async (query: Record<string, any>) => {
  return invoiceCollection.find(query).sort({ createdAt: -1 }).toArray();
};

export const findInvoiceByReference = async (
  type: InvoiceType,
  referenceType: InvoiceReferenceType,
  referenceId: string,
) => {
  return invoiceCollection.findOne({
    type,
    referenceType,
    referenceId,
  });
};

export const issueInvoice = async (doc: Omit<NewInvoiceDocument, "invoiceNumber">) => {
  const existingInvoice = await findInvoiceByReference(
    doc.type,
    doc.referenceType,
    doc.referenceId,
  );

  if (existingInvoice) {
    return existingInvoice;
  }

  const invoice: NewInvoiceDocument = {
    ...doc,
    invoiceNumber: buildInvoiceNumber(doc.type),
  };

  const result = await createInvoice(invoice);
  const createdInvoice = {
    _id: result.insertedId,
    ...invoice,
  } as InvoiceDocument;

  try {
    const wasSent = await sendInvoiceEmail(createdInvoice);

    if (wasSent) {
      const emailedAt = new Date();
      await invoiceCollection.updateOne(
        { _id: result.insertedId },
        {
          $set: {
            status: "emailed",
            emailedAt,
            updatedAt: emailedAt,
          },
        },
      );

      createdInvoice.status = "emailed";
      createdInvoice.emailedAt = emailedAt;
      createdInvoice.updatedAt = emailedAt;
    }
  } catch (error: any) {
    console.error("Invoice email send failed:", error.message);
  }

  return createdInvoice;
};

export const findUserById = async (id: string) => {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return usersCollection.findOne({ _id: new ObjectId(id) });
};

export const findUserByEmail = async (email: string) => {
  return usersCollection.findOne({ email });
};

const DEFAULT_ISSUER = {
  role: "admin" as const,
  name: "Bazarica",
  email: process.env.INVOICE_FROM_EMAIL || null,
};

const toNumber = (value: unknown) => Number(value || 0);

const sumLineItems = (lineItems: InvoiceLineItem[]) =>
  lineItems.reduce((sum, item) => sum + item.totalAmount, 0);

export const issueCustomerOrderInvoice = async (orderId: string, order: any) => {
  const lineItems: InvoiceLineItem[] = Array.isArray(order?.items)
    ? order.items.map((item: any) => ({
        label: item?.name || "Product",
        description: [item?.selectedColor, item?.selectedSize]
          .filter(Boolean)
          .join(" / ") || null,
        quantity: toNumber(item?.quantity || 1),
        unitAmount: toNumber(item?.price),
        totalAmount: toNumber(item?.price) * toNumber(item?.quantity || 1),
      }))
    : [];

  const subtotal = sumLineItems(lineItems);
  const deliveryCharge = toNumber(
    order?.deliveryCharge || order?.delivery?.charge || 0,
  );
  const computedTotal = subtotal + deliveryCharge;
  const totalAmount = toNumber(
    order?.totalAmount || order?.total || computedTotal,
  );
  const discountAmount = Math.max(0, computedTotal - totalAmount);

  return issueInvoice({
    type: "customer_order",
    status: "issued",
    referenceType: "order",
    referenceId: orderId,
    issuedTo: {
      role: "customer",
      name: order?.customer?.name || order?.customerName || "Customer",
      email:
        order?.customer?.email || order?.customerEmail || order?.email || null,
    },
    issuedBy: DEFAULT_ISSUER,
    lineItems,
    totals: {
      subtotal,
      deliveryCharge,
      chargeAmount: 0,
      discountAmount,
      totalAmount,
      currency: "BDT",
    },
    note: "Customer order invoice",
    metadata: {
      orderId,
      customerEmail:
        order?.customer?.email || order?.customerEmail || order?.email || null,
      orderStatus: order?.status || null,
      paymentMethod: order?.paymentMethod || null,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    emailedAt: null,
  });
};

export const issueVendorPayoutInvoice = async (
  withdrawId: string,
  request: any,
  vendor: any,
) => {
  const requestAmount = toNumber(request?.requestAmount);
  const chargeAmount = toNumber(request?.chargeAmount);
  const payableAmount = toNumber(request?.payableAmount || requestAmount - chargeAmount);

  return issueInvoice({
    type: "vendor_payout",
    status: "issued",
    referenceType: "withdraw",
    referenceId: withdrawId,
    issuedTo: {
      role: "seller",
      name: vendor?.name || vendor?.storeName || "Vendor",
      email: vendor?.email || null,
      vendorId: request?.vendorId || null,
    },
    issuedBy: DEFAULT_ISSUER,
    lineItems: [
      {
        label: "Withdrawal request",
        description: request?.methodType || null,
        quantity: 1,
        unitAmount: requestAmount,
        totalAmount: requestAmount,
      },
      {
        label: "Platform payout charge",
        description: "Deducted before payout",
        quantity: 1,
        unitAmount: -chargeAmount,
        totalAmount: -chargeAmount,
      },
    ],
    totals: {
      subtotal: requestAmount,
      deliveryCharge: 0,
      chargeAmount,
      discountAmount: 0,
      totalAmount: payableAmount,
      currency: "BDT",
    },
    note: "Vendor payout invoice",
    metadata: {
      vendorId: request?.vendorId || null,
      vendorEmail: vendor?.email || null,
      methodType: request?.methodType || null,
      paidAt: request?.paidAt || null,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    emailedAt: null,
  });
};

export const issueAdminSettlementInvoice = async (
  withdrawId: string,
  request: any,
  vendor: any,
) => {
  const requestAmount = toNumber(request?.requestAmount);
  const chargeAmount = toNumber(request?.chargeAmount);
  const payableAmount = toNumber(request?.payableAmount || requestAmount - chargeAmount);

  return issueInvoice({
    type: "admin_settlement",
    status: "issued",
    referenceType: "withdraw",
    referenceId: `${withdrawId}:settlement`,
    issuedTo: {
      role: "admin",
      name: "Bazarica Admin",
      email: process.env.INVOICE_FROM_EMAIL || null,
    },
    issuedBy: DEFAULT_ISSUER,
    lineItems: [
      {
        label: "Vendor settlement",
        description: vendor?.email || request?.vendorId || null,
        quantity: 1,
        unitAmount: payableAmount,
        totalAmount: payableAmount,
      },
      {
        label: "Settlement charge retained",
        description: "Platform retained amount",
        quantity: 1,
        unitAmount: chargeAmount,
        totalAmount: chargeAmount,
      },
    ],
    totals: {
      subtotal: requestAmount,
      deliveryCharge: 0,
      chargeAmount,
      discountAmount: 0,
      totalAmount: payableAmount,
      currency: "BDT",
    },
    note: "Admin settlement record",
    metadata: {
      withdrawId,
      vendorId: request?.vendorId || null,
      vendorEmail: vendor?.email || null,
      methodType: request?.methodType || null,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    emailedAt: null,
  });
};

export const issueCreditNote = async (reportId: string, report: any) => {
  const quantity = toNumber(report?.productSnapshot?.quantity || 1);
  const unitAmount = toNumber(report?.productSnapshot?.price || 0);
  const totalAmount = unitAmount * quantity;

  return issueInvoice({
    type: "credit_note",
    status: "issued",
    referenceType: "report",
    referenceId: reportId,
    issuedTo: {
      role: "customer",
      name:
        report?.customerSnapshot?.name ||
        report?.userEmail ||
        "Customer",
      email: report?.customerSnapshot?.email || report?.userEmail || null,
    },
    issuedBy: DEFAULT_ISSUER,
    lineItems: [
      {
        label:
          report?.requestType === "exchange"
            ? "Exchange credit note"
            : "Return credit note",
        description: report?.productSnapshot?.name || null,
        quantity,
        unitAmount,
        totalAmount,
      },
    ],
    totals: {
      subtotal: totalAmount,
      deliveryCharge: 0,
      chargeAmount: 0,
      discountAmount: 0,
      totalAmount,
      currency: "BDT",
    },
    note: "Customer credit note",
    metadata: {
      reportId,
      requestType: report?.requestType || null,
      orderId: report?.orderSnapshot?.orderId || null,
      customerEmail: report?.customerSnapshot?.email || report?.userEmail || null,
      vendorEmail: report?.vendorEmail || null,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    emailedAt: null,
  });
};