"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RequestPickupLink({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const handleClick = () => {
    if (isPending) return;

    const user = session?.user;

    if (!user) {
      router.push("/login");
      return;
    }

    const role = user.role?.toUpperCase();

    if (role === "ADMIN") {
      router.push("/admin/dashboard");
      return;
    }

    if (role === "OPERATOR") {
      router.push("/operator/dashboard");
      return;
    }

    router.push("/dashboard/request-pickup");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={className}
    >
      {children}
    </button>
  );
}
