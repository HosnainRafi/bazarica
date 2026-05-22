import InvoiceDetailPage from "@/Components/Common/InvoiceDetailPage";

export default async function VendorInvoiceDetailPage({ params }) {
  const resolvedParams = await params;

  return (
    <InvoiceDetailPage
      invoiceId={resolvedParams.invoiceId}
      backHref="/sellerDashboard/vendor/invoices"
    />
  );
}