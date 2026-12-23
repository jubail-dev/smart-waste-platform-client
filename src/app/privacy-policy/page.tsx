export const metadata = {
  title: "Privacy Policy | EcoCycle",
  description: "Learn what information is used when you use the EcoCycle platform.",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Legal information</p>
      <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900">Privacy policy</h1>
      <p className="mt-5 text-sm leading-7 text-slate-600">This page provides a general overview of information involved in using the EcoCycle platform. The platform owner should review and complete this policy with the organisation’s final contact, retention and data-handling details before production use.</p>
      <div className="mt-10 space-y-8">
        <section><h2 className="text-xl font-extrabold text-slate-900">Information used by the platform</h2><p className="mt-3 leading-7 text-slate-600">Account details such as name, email address and phone number are used for account access and communication. When a customer requests collection, the platform also processes pickup details, selected waste categories and request progress information.</p></section>
        <section><h2 className="text-xl font-extrabold text-slate-900">Collection and payment records</h2><p className="mt-3 leading-7 text-slate-600">Collection requests, recorded weights, payment status and transaction references are used to manage the service. Online payments are handled through the configured payment gateway; customers should follow the gateway’s own privacy information when completing payment.</p></section>
        <section><h2 className="text-xl font-extrabold text-slate-900">AI waste assistant</h2><p className="mt-3 leading-7 text-slate-600">When you use the EcoMate assistant, your chat messages and the active account context needed to answer your question (such as your own request, payment and recycling records) are sent to the configured AI provider to generate a response. The assistant is intended for general recycling guidance and account information; do not enter passwords, payment card numbers, or other sensitive information in chat.</p></section>
        <section><h2 className="text-xl font-extrabold text-slate-900">Account access</h2><p className="mt-3 leading-7 text-slate-600">Platform features are separated by customer, operator and administrator roles so that users can access the parts of the service intended for their role.</p></section>
        <section><h2 className="text-xl font-extrabold text-slate-900">Questions and requests</h2><p className="mt-3 leading-7 text-slate-600">For privacy questions, contact the platform team using the official contact details published in the website footer once those details have been configured.</p></section>
      </div>
      <p className="mt-12 rounded-2xl bg-amber-50 p-5 text-sm leading-6 text-amber-900">Administrator note: add the organisation’s legal identity, contact details, data retention periods, applicable jurisdiction and user-rights process before treating this page as the final legal policy.</p>
    </article>
  );
}
