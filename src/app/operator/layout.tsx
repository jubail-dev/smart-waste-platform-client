"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import OperatorSidebar from "@/components/dashboard/operator-sidebar";
import { authClient } from "@/lib/auth-client";

export default function OperatorLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const role = session?.user?.role?.toUpperCase();
  const isOperator = role === "OPERATOR";

  useEffect(() => {
    if (isPending || isOperator) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (role === "CUSTOMER") {
      router.replace("/dashboard");
      return;
    }

    if (role === "ADMIN") {
      router.replace("/admin/dashboard");
      return;
    }

    router.replace("/");
  }, [isOperator, isPending, role, router, session?.user]);

  if (isPending || !isOperator) {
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
      <OperatorSidebar />
      <main className="min-h-screen lg:ml-72">
        <div className="px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}
