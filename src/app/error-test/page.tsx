"use client";

import { useEffect, useState } from "react";

export default function ErrorBoundaryTestPage() {
  const [shouldCrash, setShouldCrash] = useState(false);

  useEffect(() => {
    setShouldCrash(true);
  }, []);

  if (shouldCrash) {
    throw new Error("EcoCycle Error Boundary test: intentional test error.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <p className="text-sm text-slate-600">Preparing the Error Boundary test...</p>
    </main>
  );
}
