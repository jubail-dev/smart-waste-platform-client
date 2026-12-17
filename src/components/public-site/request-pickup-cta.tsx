"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RequestPickupCTA() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(false);

  const handleClick = async () => {
    if (checkingSession) return;

    setCheckingSession(true);

    try {
      // Read the latest authenticated session directly instead of relying
      // on a separate useSession hook instance inside this button.
      const result = await authClient.getSession();
      const user = result.data?.user;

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
    } catch {
      router.push("/login");
    } finally {
      setCheckingSession(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={checkingSession}
      className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-7 py-4 text-sm font-extrabold text-emerald-950 shadow-lg shadow-emerald-950/20 transition hover:-translate-y-1 hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-70"
    >
      {checkingSession ? "Checking session..." : "Request waste pickup"}
      <span className="ml-3 text-lg">↗</span>
    </button>
  );
}
