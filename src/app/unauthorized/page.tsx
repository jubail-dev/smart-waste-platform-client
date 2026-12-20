import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#f8faf7] px-5 py-20">
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-10 -z-10 h-72 w-72 rounded-full bg-amber-200/35 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-20 -z-10 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl" />

      <section className="w-full max-w-2xl text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-amber-100 bg-white text-3xl font-black text-amber-600 shadow-sm">
          401
        </div>

        <p className="mt-8 text-xs font-black uppercase tracking-[0.24em] text-amber-600">
          Authentication required
        </p>
        <h1 className="mt-5 text-4xl font-black tracking-tight text-[#10251d] sm:text-6xl">
          Please sign in to
          <span className="block text-emerald-700">continue.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
          Your session may have expired, or you may not be signed in. Sign in
          with your account to access protected features.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-full bg-emerald-800 px-7 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            Sign in
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-emerald-800/20 bg-white px-7 py-3.5 text-sm font-extrabold text-emerald-900 transition hover:-translate-y-0.5 hover:border-emerald-800/40 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
          >
            Back to homepage
          </Link>
        </div>

        <p className="mt-10 text-xs font-medium text-slate-400">
          EcoCycle · A cleaner way forward
        </p>
      </section>
    </main>
  );
}
