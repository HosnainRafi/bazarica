import InvoicesPage from "@/Components/Common/InvoicesPage";

export default function AdminInvoicesPage() {
  return (
    <InvoicesPage
      title="All Invoices"
      description="Monitor customer order invoices, vendor payouts, admin settlement records, and customer credit notes from one place."
      basePath="/adminDashboard/invoices"
      queryParams={{}}
      emptyMessage="Invoices will appear here automatically as orders, settlements, and approved resolutions are processed."
    />
  );
}