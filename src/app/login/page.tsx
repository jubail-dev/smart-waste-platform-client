"use client";

import { notify } from "@/components/ui/toast-provider";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function getDashboardPath(role?: string | null) {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/admin/dashboard";
    case "OPERATOR":
      return "/operator/dashboard";
    case "CUSTOMER":
      return "/dashboard";
    default:
      return "";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Sign in failed", error); }, [error]);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message || "Unable to sign in. Please check your details.");
        return;
      }
      // Confirm that the browser can read the newly-created session before
      // navigating to a protected dashboard. This avoids a stale/empty session
      // read immediately after the sign-in response.
      const sessionResult = await authClient.getSession({
        query: { disableCookieCache: true },
      });

      if (sessionResult.error || !sessionResult.data?.user) {
        setError(
          "Sign-in succeeded, but your session could not be verified. Please try again.",
        );
        return;
      }

      const role = sessionResult.data.user.role;
      const dashboardPath = getDashboardPath(role);

      if (!dashboardPath) {
        setError("Your account role could not be verified.");
        return;
      }
      // Invalidate the shared useSession() atom so navbar/sidebar subscribers
      // refetch the fresh session instead of rendering a cached signed-out state.
      authClient.$store.notify("$sessionSignal");
      notify("success", "Welcome back!", "You have signed in to your EcoCycle account.");
      router.replace(dashboardPath);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "/auth/callback" });
    } catch {
      setError("Google login failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f8f3] px-4 py-10 sm:px-6 lg:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 -top-28 h-80 w-80 rounded-full bg-emerald-100/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 rounded-full bg-lime-100/70 blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white bg-white shadow-[0_28px_90px_-38px_rgba(15,75,48,0.28)] lg:min-h-[650px] lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#123f31] p-10 text-white lg:flex xl:p-12">
          <div aria-hidden="true" className="absolute -right-24 top-28 h-72 w-72 rounded-full border-[42px] border-white/5" />
          <div aria-hidden="true" className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-emerald-400/10 blur-2xl" />
          <Link href="/" className="relative inline-flex w-fit items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#d8f3dc] text-2xl text-[#14532d]">♻</span>
            <span className="text-xl font-bold tracking-tight">EcoCycle</span>
          </Link>
          <div className="relative max-w-md">
            <span className="inline-flex rounded-full border border-emerald-200/25 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100">A cleaner tomorrow</span>
            <h1 className="mt-7 text-4xl font-bold leading-[1.15] tracking-tight xl:text-5xl">Small actions.<br /><span className="text-[#a7e6b5]">A greener world.</span></h1>
            <p className="mt-6 max-w-sm text-base leading-7 text-emerald-50/75">Make waste collection simple, track your pickups, and be part of a community that cares for the planet.</p>
            <div className="mt-10 flex items-center gap-3">
              <span className="flex -space-x-2"><span className="h-9 w-9 rounded-full border-2 border-[#123f31] bg-[#b7e4c7]" /><span className="h-9 w-9 rounded-full border-2 border-[#123f31] bg-[#95d5b2]" /><span className="h-9 w-9 rounded-full border-2 border-[#123f31] bg-[#74c69d]" /></span>
              <p className="text-xs leading-5 text-emerald-50/70">Join the movement<br /><strong className="text-white">for a cleaner community</strong></p>
            </div>
          </div>
          <p className="relative text-xs text-emerald-100/50">Collect responsibly. Recycle thoughtfully.</p>
        </aside>

        <section className="flex items-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-md">
            <Link href="/" className="mb-9 inline-flex items-center gap-2 text-sm font-bold text-[#14532d] lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-xl">♻</span> EcoCycle
            </Link>
            <div className="mb-8">
              <p className="text-sm font-semibold tracking-wide text-emerald-700">WELCOME BACK</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Sign in to your account</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">Continue your journey towards a cleaner, greener community.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
                <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 bg-[#fbfdfb] px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50" />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between"><label htmlFor="password" className="block text-sm font-semibold text-slate-700">Password</label></div>
                <div className="relative"><input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" placeholder="Enter your password" className="w-full rounded-xl border border-slate-200 bg-[#fbfdfb] px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50" /><button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500">{showPassword ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.3-2.3 3.4M6.2 6.2C3.9 7.7 2.7 10 2.5 12c1 2.8 4.5 7 9.5 7 1.3 0 2.5-.3 3.6-.8" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>}</button></div>
              </div>
              {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={loading || googleLoading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16734b] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:-translate-y-0.5 hover:bg-[#105d3c] disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Signing in..." : "Sign in"} <span aria-hidden="true">→</span></button>
            </form>

            <div className="my-6 flex items-center gap-4"><span className="h-px flex-1 bg-slate-200" /><span className="text-xs font-medium text-slate-400">OR CONTINUE WITH</span><span className="h-px flex-1 bg-slate-200" /></div>
            <button type="button" onClick={handleGoogleLogin} disabled={loading || googleLoading} className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"><span className="text-base font-bold text-[#4285F4]">G</span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</button>
            <p className="mt-8 text-center text-sm text-slate-500">New to EcoCycle? <Link href="/signup" className="font-bold text-emerald-700 hover:text-emerald-800">Create an account</Link></p>
            <p className="mt-8 text-center text-xs text-slate-400">By continuing, you help build a cleaner tomorrow.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
