import nodemailer from "nodemailer";
import { InvoiceDocument } from "./invoice.interface.js";

const hasMailConfig = () =>
  Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.EMAIL_USER &&
      process.env.EMAIL_PASS,
  );

const createTransport = () => {
  if (!hasMailConfig()) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const formatMoney = (value: number) => `BDT ${Number(value || 0).toLocaleString()}`;

const formatTypeLabel = (type: string) =>
  type
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const buildInvoiceHtml = (invoice: InvoiceDocument) => {
  const lineItems = invoice.lineItems
    .map(
      (item) => `
        <tr>
          <td style="padding: 12px 14px; border-bottom: 1px solid #e5e7eb; color: #111827; font-size: 14px;">
            <div style="font-weight: 600;">${item.label}</div>
            ${item.description ? `<div style="font-size: 12px; color: #6b7280; margin-top: 4px;">${item.description}</div>` : ""}
          </td>
          <td style="padding: 12px 14px; border-bottom: 1px solid #e5e7eb; text-align: right; color: #111827; font-size: 14px;">${item.quantity}</td>
          <td style="padding: 12px 14px; border-bottom: 1px solid #e5e7eb; text-align: right; color: #111827; font-size: 14px;">${formatMoney(item.unitAmount)}</td>
          <td style="padding: 12px 14px; border-bottom: 1px solid #e5e7eb; text-align: right; color: #111827; font-size: 14px; font-weight: 600;">${formatMoney(item.totalAmount)}</td>
        </tr>
      `,
    )
    .join("");

  return `
    <div style="font-family: Inter, Arial, sans-serif; background: #f8fafc; padding: 24px; color: #111827;">
      <div style="max-width: 760px; margin: 0 auto; background: #ffffff; border-radius: 24px; overflow: hidden; border: 1px solid #e5e7eb;">
        <div style="background: linear-gradient(90deg, #ef4444, #dc2626); padding: 28px 32px; color: #ffffff;">
          <div style="font-size: 13px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0.92;">Bazarica Invoice</div>
          <h1 style="margin: 12px 0 4px; font-size: 30px; line-height: 1.2;">${invoice.invoiceNumber}</h1>
          <p style="margin: 0; font-size: 14px; opacity: 0.92;">${formatTypeLabel(invoice.type)} issued on ${new Date(invoice.createdAt).toLocaleString()}</p>
        </div>

        <div style="padding: 28px 32px;">
          <div style="display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 24px;">
            <div style="flex: 1 1 240px; border: 1px solid #e5e7eb; border-radius: 18px; padding: 18px;">
              <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #6b7280; font-weight: 700;">Issued To</div>
              <div style="margin-top: 10px; font-size: 18px; font-weight: 700; color: #111827;">${invoice.issuedTo.name}</div>
              <div style="margin-top: 6px; font-size: 14px; color: #4b5563;">${invoice.issuedTo.email || "No email available"}</div>
            </div>
            <div style="flex: 1 1 240px; border: 1px solid #e5e7eb; border-radius: 18px; padding: 18px;">
              <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #6b7280; font-weight: 700;">Reference</div>
              <div style="margin-top: 10px; font-size: 16px; font-weight: 700; color: #111827;">${invoice.referenceId}</div>
              <div style="margin-top: 6px; font-size: 14px; color: #4b5563;">${formatTypeLabel(invoice.referenceType)}</div>
            </div>
          </div>

          <table style="width: 100%; border-collapse: collapse; border: 1px solid #e5e7eb; border-radius: 18px; overflow: hidden;">
            <thead>
              <tr style="background: #f9fafb; text-transform: uppercase; letter-spacing: 0.12em; font-size: 11px; color: #6b7280;">
                <th style="padding: 12px 14px; text-align: left;">Item</th>
                <th style="padding: 12px 14px; text-align: right;">Qty</th>
                <th style="padding: 12px 14px; text-align: right;">Unit</th>
                <th style="padding: 12px 14px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>${lineItems}</tbody>
          </table>

          <div style="display: flex; justify-content: flex-end; margin-top: 24px;">
            <div style="width: 320px; border: 1px solid #e5e7eb; border-radius: 18px; padding: 18px; background: #f9fafb;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; color: #4b5563;"><span>Subtotal</span><strong style="color: #111827;">${formatMoney(invoice.totals.subtotal)}</strong></div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; color: #4b5563;"><span>Delivery</span><strong style="color: #111827;">${formatMoney(invoice.totals.deliveryCharge)}</strong></div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; color: #4b5563;"><span>Charges</span><strong style="color: #111827;">${formatMoney(invoice.totals.chargeAmount)}</strong></div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; color: #4b5563;"><span>Discount</span><strong style="color: #111827;">${formatMoney(invoice.totals.discountAmount)}</strong></div>
              <div style="border-top: 1px solid #d1d5db; margin-top: 14px; padding-top: 14px; display: flex; justify-content: space-between; font-size: 18px; color: #111827;"><span style="font-weight: 700;">Total</span><strong>${formatMoney(invoice.totals.totalAmount)}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
};

export const sendInvoiceEmail = async (invoice: InvoiceDocument) => {
  if (!invoice.issuedTo?.email) {
    return false;
  }

  const transporter = createTransport();

  if (!transporter) {
    return false;
  }

  await transporter.sendMail({
    from: process.env.INVOICE_FROM_EMAIL || process.env.EMAIL_USER,
    to: invoice.issuedTo.email,
    subject: `${formatTypeLabel(invoice.type)} - ${invoice.invoiceNumber}`,
    html: buildInvoiceHtml(invoice),
  });

  return true;
};