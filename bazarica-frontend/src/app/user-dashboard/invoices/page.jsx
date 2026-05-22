import InvoicesPage from "@/Components/Common/InvoicesPage";

export default function UserInvoicesPage() {
  return (
    <InvoicesPage
      title="My Invoices"
      description="Order invoices and credit notes are created automatically for your customer account."
      basePath="/user-dashboard/invoices"
      queryParams={{}}
      emptyMessage="Your completed orders and approved return cases will appear here automatically."
    />
  );
}