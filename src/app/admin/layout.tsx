import type { ReactNode } from "react";
import AdminSidebar from "@/components/dashboard/admin-sidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="min-h-screen lg:ml-72">{children}</main>
    </div>
  );
}
