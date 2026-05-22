import InvoiceDetailPage from "@/Components/Common/InvoiceDetailPage";

export default async function AdminInvoiceDetailPage({ params }) {
  const resolvedParams = await params;

  return (
    <InvoiceDetailPage
      invoiceId={resolvedParams.invoiceId}
      backHref="/adminDashboard/invoices"
    />
  );
}