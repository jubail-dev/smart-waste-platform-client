"use client";

import { notify } from "@/components/ui/toast-provider";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const API_URL = "http://localhost:5000";

export default function SignupPage() {
  const router = useRouter();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Account creation failed", error); }, [error]);
  const [imageWarning, setImageWarning] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [signupComplete, setSignupComplete] = useState(false);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp", "image/x-ms-bmp", "image/tiff", "image/avif"];
    if (!allowedTypes.includes(file.type)) {
      setError("Choose a JPG, PNG, WebP, GIF, BMP, TIFF, or AVIF image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Profile image must not exceed 5 MB.");
      event.target.value = "";
      return;
    }
    setError("");
    setProfileImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSignup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setImageWarning("");
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please check and try again.");
      return;
    }
    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      if (result.error) {
        setError(result.error.message || "Unable to create your account.");
        return;
      }

      if (profileImage) {
        try {
          const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
          const tokenResult = await tokenResponse.json();
          if (!tokenResponse.ok || !tokenResult.token) throw new Error("Your account was created, but the upload session was not ready.");
          const formData = new FormData();
          formData.append("image", profileImage);
          const uploadResponse = await fetch(`${API_URL}/api/uploads/profile-image`, {
            method: "POST",
            headers: { Authorization: `Bearer ${tokenResult.token}` },
            body: formData,
          });
          const uploadResult = await uploadResponse.json();
          if (!uploadResponse.ok || !uploadResult.success) throw new Error(uploadResult.message || "Profile image upload failed.");
        } catch {
          notify("warning", "Account created", "Your account is ready, but the profile picture could not be uploaded. You can add it later from My Profile.");
          setImageWarning("Your account was created successfully, but the profile picture could not be uploaded. You can add it later from My Profile.");
          setSignupComplete(true);
          return;
        }
      }

      notify("success", "Account created successfully", "Welcome to EcoCycle! Your account is ready.");
      router.replace("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "/auth/callback" });
    } catch {
      setError("Google signup failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f8f3] px-4 py-8 sm:px-6 lg:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 -top-28 h-80 w-80 rounded-full bg-emerald-100/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 rounded-full bg-lime-100/70 blur-3xl" />
      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white bg-white shadow-[0_28px_90px_-38px_rgba(15,75,48,0.28)] lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#123f31] p-10 text-white lg:flex xl:p-12">
          <div aria-hidden="true" className="absolute -right-24 top-28 h-72 w-72 rounded-full border-[42px] border-white/5" />
          <div aria-hidden="true" className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-emerald-400/10 blur-2xl" />
          <Link href="/" className="relative inline-flex w-fit items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#d8f3dc] text-2xl text-[#14532d]">♻</span><span className="text-xl font-bold tracking-tight">EcoCycle</span></Link>
          <div className="relative max-w-md">
            <span className="inline-flex rounded-full border border-emerald-200/25 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100">Join the green movement</span>
            <h1 className="mt-7 text-4xl font-bold leading-[1.15] tracking-tight xl:text-5xl">Your everyday choices can <span className="text-[#a7e6b5]">change the planet.</span></h1>
            <p className="mt-6 text-base leading-7 text-emerald-50/75">Create your account to schedule waste pickups, follow collection progress, and discover smarter ways to recycle.</p>
            <div className="mt-10 space-y-4 text-sm text-emerald-50/85"><p className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#a7e6b5]">✓</span>Easy waste collection requests</p><p className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#a7e6b5]">✓</span>Track your pickup and recycling</p><p className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#a7e6b5]">✓</span>Make your community cleaner</p></div>
          </div>
          <p className="relative text-xs text-emerald-100/50">One account. A positive impact.</p>
        </aside>

        <section className="flex items-center px-6 py-9 sm:px-10 lg:px-12 xl:px-14">
          <div className="mx-auto w-full max-w-lg">
            <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-[#14532d] lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-xl">♻</span> EcoCycle</Link>
            {signupComplete ? (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-3xl text-amber-700">!</div>
                <h2 className="mt-6 text-2xl font-bold text-slate-900">Your account is ready</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">{imageWarning}</p>
                <button type="button" onClick={() => { router.replace("/"); router.refresh(); }} className="mt-7 w-full rounded-xl bg-[#16734b] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#105d3c]">Continue to EcoCycle</button>
              </div>
            ) : (
              <>
                <div className="mb-7">
                  <p className="text-sm font-semibold tracking-wide text-emerald-700">GET STARTED FOR FREE</p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Create your account</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Join EcoCycle and take your first step towards a cleaner community.</p>
                </div>

                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-emerald-200 bg-[#f8fcf8] p-4 sm:flex-row">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-2xl text-emerald-700 ring-4 ring-white">
                      {imagePreview ? <img src={imagePreview} alt="Profile preview" className="h-full w-full object-cover" /> : <span>♙</span>}
                    </div>
                    <div className="min-w-0 flex-1 text-center sm:text-left">
                      <p className="text-sm font-semibold text-slate-800">Profile picture <span className="font-normal text-slate-400">(Optional)</span></p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">Add a photo now or upload one later from My Profile. Max 5 MB.</p>
                    </div>
                    <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" aria-label="Choose optional profile picture" />
                    <button type="button" onClick={() => imageInputRef.current?.click()} className="shrink-0 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50">{imagePreview ? "Change photo" : "Choose photo"}</button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2"><label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-slate-700">Full name</label><input id="name" type="text" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} autoComplete="name" placeholder="Enter your full name" className="w-full rounded-xl border border-slate-200 bg-[#fbfdfb] px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50" /></div>
                    <div className="sm:col-span-2"><label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">Email address</label><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 bg-[#fbfdfb] px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50" /></div>
                    <div className="sm:col-span-2"><label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-slate-700">Phone number</label><input id="phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required minLength={7} maxLength={20} autoComplete="tel" placeholder="Enter your phone number" className="w-full rounded-xl border border-slate-200 bg-[#fbfdfb] px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50" /></div>
                    <div className="sm:col-span-2"><label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label><div className="relative"><input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className="w-full rounded-xl border border-slate-200 bg-[#fbfdfb] px-4 py-3 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50" /><button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500">{showPassword ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.3-2.3 3.4M6.2 6.2C3.9 7.7 2.7 10 2.5 12c1 2.8 4.5 7 9.5 7 1.3 0 2.5-.3 3.6-.8" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>}</button></div></div>
                  </div>

                    <div className="sm:col-span-2"><label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-semibold text-slate-700">Confirm password</label><div className="relative"><input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} autoComplete="new-password" placeholder="Re-enter your password" className="w-full rounded-xl border border-slate-200 bg-[#fbfdfb] px-4 py-3 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50" /><button type="button" onClick={() => setShowConfirmPassword((current) => !current)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword} className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500">{showConfirmPassword ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.3-2.3 3.4M6.2 6.2C3.9 7.7 2.7 10 2.5 12c1 2.8 4.5 7 9.5 7 1.3 0 2.5-.3 3.6-.8" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>}</button></div></div>
                  {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                  <button type="submit" disabled={loading || googleLoading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16734b] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:-translate-y-0.5 hover:bg-[#105d3c] disabled:cursor-not-allowed disabled:opacity-60">{loading ? (profileImage ? "Creating account & uploading..." : "Creating account...") : "Create account"} <span aria-hidden="true">→</span></button>
                </form>

                <div className="my-5 flex items-center gap-4"><span className="h-px flex-1 bg-slate-200" /><span className="text-xs font-medium text-slate-400">OR SIGN UP WITH</span><span className="h-px flex-1 bg-slate-200" /></div>
                <button type="button" onClick={handleGoogleSignup} disabled={loading || googleLoading} className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"><span className="text-base font-bold text-[#4285F4]">G</span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</button>
                <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="font-bold text-emerald-700 hover:text-emerald-800">Sign in</Link></p>
                <p className="mt-6 text-center text-xs text-slate-400">Your information is used to manage your EcoCycle account.</p>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
