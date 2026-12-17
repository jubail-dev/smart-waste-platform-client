import type { ReactNode } from "react";
import CustomerSidebar from "@/components/dashboard/customer-sidebar";
import EcoMateFloatingButton from "@/components/dashboard/ecomate-floating-button";

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <CustomerSidebar />

      <main className="min-h-screen lg:ml-72">
        <div className="px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </div>
      </main>

      <EcoMateFloatingButton />
    </div>
  );
}
