"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RequestPickupCTA() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(false);
  const [sessionError, setSessionError] = useState("");

  const handleClick = async () => {
    if (checkingSession) return;

    setCheckingSession(true);
    setSessionError("");

    try {
      const result = await authClient.getSession();

      if (result.error) {
        setSessionError(
          result.error.message || "Unable to verify your login session."
        );
        return;
      }

      const user = result.data?.user;

      if (!user) {
        setSessionError(
          "Navbar shows you are logged in, but the pickup button received no user session. Please refresh the page and try again."
        );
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
    } catch (error) {
      console.error("Request pickup session check failed:", error);
      setSessionError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while checking your session."
      );
    } finally {
      setCheckingSession(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={checkingSession}
        className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-7 py-4 text-sm font-extrabold text-emerald-950 shadow-lg shadow-emerald-950/20 transition hover:-translate-y-1 hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-70"
      >
        {checkingSession ? "Checking session..." : "Request waste pickup"}
        <span className="ml-3 text-lg">↗</span>
      </button>
      {sessionError && (
        <p
          role="alert"
          className="max-w-md rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {sessionError}
        </p>
      )}
    </div>
  );
}
