import { Suspense } from "react";

import TicketDetails from "@/components/ticket-details";

async function TicketDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <TicketDetails ticketId={id} />;
}

export default function TicketDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-slate-500">
          Loading ticket page...
        </div>
      }
    >
      <TicketDetailsLoader params={params} />
    </Suspense>
  );
}
