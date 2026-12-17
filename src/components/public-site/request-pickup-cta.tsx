"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function RequestPickupCTA() {
  const { data: session, isPending } = authClient.useSession();
  const isCustomer = session?.user?.role?.toUpperCase() === "CUSTOMER";
  const href = isCustomer ? "/dashboard/request-pickup" : "/login";

  return (
    <Link
      href={href}
      aria-disabled={isPending}
      className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-7 py-4 text-sm font-extrabold text-emerald-950 shadow-lg shadow-emerald-950/20 transition hover:-translate-y-1 hover:bg-emerald-300"
    >
      Request waste pickup <span className="ml-3 text-lg">↗</span>
    </Link>
  );
}
