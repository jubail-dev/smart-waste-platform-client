import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-12">
      <section className="w-full rounded-3xl border border-amber-100 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-4xl text-amber-600" aria-hidden="true">
          !
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-amber-700">
          Stripe Checkout
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Payment was cancelled
        </h1>
        <p className="mx-auto mt-4 max-w-lg leading-7 text-slate-600">
          You left the Stripe Checkout page before completing the payment. No
          successful payment has been confirmed for this attempt. Your
          collection request is still available in your account.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            Return to My Requests
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Back to Dashboard
          </Link>
        </div>

        <p className="mt-6 text-xs leading-5 text-slate-400">
          You can open the request details and try again when you are ready.
          If you already completed a payment, check its status before starting
          another attempt.
        </p>
      </section>
    </main>
  );
}
