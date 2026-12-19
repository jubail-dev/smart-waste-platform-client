"use client";
import { useEffect } from "react";
import { notify } from "@/components/ui/toast-provider";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
  autoComplete: "current-password" | "new-password";
};

function PasswordField({ id, label, value, visible, onChange, onToggle, autoComplete }: PasswordFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          minLength={id === "current-password" ? 1 : 8}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 hover:text-emerald-700"
        >
          {visible ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.3-2.3 3.4M6.2 6.2C3.9 7.7 2.7 10 2.5 12c1 2.8 4.5 7 9.5 7 1.3 0 2.5-.3 3.6-.8" /></svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>
          )}
        </button>
      </div>
    </div>
  );
}

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [visible, setVisible] = useState({ current: false, next: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => { if (error) notify("error", "Password could not be changed", error); }, [error]);
  useEffect(() => { if (success) notify("success", "Password changed", success); }, [success]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }
    if (currentPassword === newPassword) {
      setError("Your new password must be different from your current password.");
      return;
    }

    try {
      setLoading(true);
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (result.error) {
        const message = result.error.message || "Unable to change your password.";
        setError(/password/i.test(message) ? message : "Current password is incorrect or the password could not be changed.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Your password has been changed successfully. Other active sessions have been signed out.");
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mt-7 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">⌑</div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">Change Password</h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">Use your current password to set a new, secure password for your account.</p>
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</p>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <PasswordField id="current-password" label="Current Password" value={currentPassword} visible={visible.current} onChange={setCurrentPassword} onToggle={() => setVisible((state) => ({ ...state, current: !state.current }))} autoComplete="current-password" />
        <PasswordField id="new-password" label="New Password" value={newPassword} visible={visible.next} onChange={setNewPassword} onToggle={() => setVisible((state) => ({ ...state, next: !state.next }))} autoComplete="new-password" />
        <PasswordField id="confirm-new-password" label="Confirm New Password" value={confirmPassword} visible={visible.confirm} onChange={setConfirmPassword} onToggle={() => setVisible((state) => ({ ...state, confirm: !state.confirm }))} autoComplete="new-password" />
        <p className="text-xs text-slate-400">New password must contain at least 8 characters.</p>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          {loading ? "Updating Password..." : "Update Password"}
        </button>
      </form>
    </section>
  );
}
