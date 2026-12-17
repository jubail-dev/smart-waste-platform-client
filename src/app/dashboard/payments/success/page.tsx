"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-12">
      <section className="w-full rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-4xl text-emerald-600" aria-hidden="true">
          ✓
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">
          Stripe Checkout
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Thank you for your payment!
        </h1>
        <p className="mx-auto mt-4 max-w-lg leading-7 text-slate-600">
          Stripe has returned you to the platform. We are confirming the payment
          with our secure webhook and updating your collection request. Your
          request will show <strong>PAID</strong> once that confirmation is saved.
        </p>

        {sessionId && (
          <p className="mt-5 break-all rounded-xl bg-slate-50 px-4 py-3 text-left text-xs text-slate-500">
            Checkout reference: {sessionId}
          </p>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            View My Requests
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Back to Dashboard
          </Link>
        </div>

        <p className="mt-6 text-xs leading-5 text-slate-400">
          If the request still shows AWAITING PAYMENT, refresh its details after
          a few moments. Do not pay again while the status is being updated.
        </p>
      </section>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl p-12 text-center text-slate-500">
          Loading payment confirmation...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
