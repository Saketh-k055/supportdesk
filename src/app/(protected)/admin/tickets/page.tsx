import TicketList from "@/components/ticket-list";

export default function AdminTicketsPage() {
  return (
    <TicketList
      title="All Support Tickets"
      description="Manage and assign tickets across all users."
      isAdmin={true}
    />
  );
}
