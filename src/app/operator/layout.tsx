import type { ReactNode } from "react";
import OperatorSidebar from "@/components/dashboard/operator-sidebar";

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <OperatorSidebar />
      <main className="min-h-screen lg:ml-72">
        <div className="px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}
