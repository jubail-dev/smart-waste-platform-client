
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useVerifiedSession } from "@/lib/use-verified-session";

function getDashboardPath(role?: string | null) {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/admin/dashboard";
    case "OPERATOR":
      return "/operator/dashboard";
    case "CUSTOMER":
      return "/dashboard";
    default:
      return "";
  }
}

export default function AuthCallbackPage() {
  const router = useRouter();
  const { session, isPending, error } = useVerifiedSession();

  useEffect(() => {
    if (isPending) return;

    if (error || !session?.user) {
      router.replace("/login");
      return;
    }

    const dashboardPath = getDashboardPath(session.user.role);
    router.replace(dashboardPath || "/login");
  }, [session, isPending, error, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-green-700" />
        <p className="mt-4 text-sm font-medium text-gray-700">
          Verifying your account...
        </p>
      </div>
    </main>
  );
}
