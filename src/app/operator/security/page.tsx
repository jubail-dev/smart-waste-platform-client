import ChangePasswordForm from "@/components/dashboard/change-password-form";

export default function OperatorSecurityPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <header>
        <p className="text-sm font-semibold text-emerald-700">Account Security</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Security Settings</h1>
        <p className="mt-2 text-sm text-slate-500">Manage your password and keep your account secure.</p>
      </header>
      <ChangePasswordForm />
    </div>
  );
}
