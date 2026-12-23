"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import CustomerSidebar from "@/components/dashboard/customer-sidebar";
import EcoMateFloatingButton from "@/components/dashboard/ecomate-floating-button";
import { useVerifiedSession } from "@/lib/use-verified-session";

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const { session, isPending, error } = useVerifiedSession();
  const role = session?.user?.role?.toUpperCase();
  const isCustomer = role === "CUSTOMER";

  useEffect(() => {
    if (isPending || isCustomer) return;

    if (error || !session?.user) {
      router.replace("/login");
      return;
    }

    if (role === "ADMIN") {
      router.replace("/admin/dashboard");
      return;
    }

    if (role === "OPERATOR") {
      router.replace("/operator/dashboard");
      return;
    }

    router.replace("/");
  }, [error, isCustomer, isPending, role, router, session?.user]);

  if (isPending || !isCustomer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            {isPending ? "Verifying your access..." : "Redirecting..."}
          </p>
        </div>
      </div>
    );
  }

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
