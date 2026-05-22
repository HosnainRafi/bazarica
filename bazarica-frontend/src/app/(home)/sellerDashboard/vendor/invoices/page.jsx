import InvoicesPage from "@/Components/Common/InvoicesPage";

export default function VendorInvoicesPage() {
  return (
    <InvoicesPage
      title="Vendor Invoices"
      description="Payout invoices are created automatically whenever Bazarica approves vendor withdrawals and settlements."
      basePath="/sellerDashboard/vendor/invoices"
      queryParams={{}}
      emptyMessage="Approved vendor payouts will appear here automatically."
    />
  );
}