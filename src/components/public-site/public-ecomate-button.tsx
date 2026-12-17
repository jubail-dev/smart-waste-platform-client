"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function PublicEcoMateButton() {
  const { data: session, isPending } = authClient.useSession();
  const isCustomer = session?.user?.role?.toUpperCase() === "CUSTOMER";
  const href = isCustomer ? "/dashboard/assistant" : "/login";

  if (isPending) return null;

  return (
    <Link
      href={href}
      aria-label="Open EcoMate AI Waste Assistant"
      title="Chat with EcoMate"
      className="fixed bottom-5 right-5 z-40 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-emerald-600 text-3xl text-white shadow-[0_10px_30px_rgba(5,150,105,0.35)] transition duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 sm:bottom-7 sm:right-7"
    >
      <span aria-hidden="true">♻</span>
      <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white bg-lime-400" />
    </Link>
  );
}
