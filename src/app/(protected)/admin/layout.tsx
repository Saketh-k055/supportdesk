import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/authorization";

async function AdminContent({ children }: { children: ReactNode }) {
  const auth = await requireAdmin();

  if (!auth.authorized) {
    if (auth.status === 401) {
      redirect("/login");
    }

    redirect("/dashboard");
  }

  return children;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center">Checking Admin permissions...</div>
      }
    >
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}
