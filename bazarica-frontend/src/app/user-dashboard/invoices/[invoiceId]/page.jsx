import InvoiceDetailPage from "@/Components/Common/InvoiceDetailPage";

export default async function UserInvoiceDetailPage({ params }) {
  const resolvedParams = await params;

  return (
    <InvoiceDetailPage
      invoiceId={resolvedParams.invoiceId}
      backHref="/user-dashboard/invoices"
    />
  );
}