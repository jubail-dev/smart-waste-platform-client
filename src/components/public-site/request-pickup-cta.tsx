"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RequestPickupCTA() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const handleClick = () => {
    if (isPending) return;

    if (!session?.user) {
      router.push("/login");
      return;
    }

    const role = session.user.role?.toUpperCase();

    if (role === "ADMIN") {
      router.push("/admin/dashboard");
      return;
    }

    if (role === "OPERATOR") {
      router.push("/operator/dashboard");
      return;
    }

    // A valid signed-in customer can proceed even if the optional role
    // field is not present in the client session payload.
    router.push("/dashboard/request-pickup");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-7 py-4 text-sm font-extrabold text-emerald-950 shadow-lg shadow-emerald-950/20 transition hover:-translate-y-1 hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-70"
    >
      {isPending ? "Checking session..." : "Request waste pickup"}
      <span className="ml-3 text-lg">↗</span>
    </button>
  );
}
