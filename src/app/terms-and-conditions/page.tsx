export const metadata = {
  title: "Terms & Conditions | EcoCycle",
  description: "Read the basic terms for using the EcoCycle waste collection platform.",
};

export default function TermsAndConditionsPage() {
  return (
    <article className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Legal information</p>
      <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900">Terms & conditions</h1>
      <p className="mt-5 text-sm leading-7 text-slate-600">These are general platform-use terms for the assignment project. The platform owner should review and complete them with final service rules and legal details before production use.</p>
      <div className="mt-10 space-y-8">
        <section><h2 className="text-xl font-extrabold text-slate-900">Using your account</h2><p className="mt-3 leading-7 text-slate-600">Provide accurate account and contact information, keep your sign-in details secure and use only the dashboard features assigned to your account role.</p></section>
        <section><h2 className="text-xl font-extrabold text-slate-900">Collection requests</h2><p className="mt-3 leading-7 text-slate-600">Customers should provide a correct pickup address, select the appropriate active waste categories and enter accurate request details. A submitted request is subject to review and scheduling by the platform team.</p></section>
        <section><h2 className="text-xl font-extrabold text-slate-900">Collection fees and payment</h2><p className="mt-3 leading-7 text-slate-600">The estimated fee may change after the operator records the actual collected weight. The final fee is calculated by the backend using the saved category prices. A payment is considered complete only after the payment gateway response has been verified by the server.</p></section>
        <section><h2 className="text-xl font-extrabold text-slate-900">Responsible use</h2><p className="mt-3 leading-7 text-slate-600">Users should provide safe and reasonable collection instructions and follow any category-specific guidance published by the platform team.</p></section>
      </div>
      <p className="mt-12 rounded-2xl bg-amber-50 p-5 text-sm leading-6 text-amber-900">Administrator note: confirm the service area, cancellation rules, prohibited materials, liability terms, governing law and official contact details before treating this page as the final agreement.</p>
    </article>
  );
}
