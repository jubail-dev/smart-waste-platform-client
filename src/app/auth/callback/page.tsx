
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const getDashboardPath = (role: string) => {
  switch (role.toUpperCase()) {
    case "ADMIN":
      return "/admin/dashboard";
    case "OPERATOR":
      return "/operator/dashboard";
    case "CUSTOMER":
      return "/dashboard";
    default:
      return null;
  }
};

export default function AuthCallbackPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const role = session.user.role;

    if (!role) {
      router.replace("/login");
      return;
    }

    const dashboardPath = getDashboardPath(role);

    if (!dashboardPath) {
      router.replace("/login");
      return;
    }

    router.replace(dashboardPath);
  }, [session, isPending, router]);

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
