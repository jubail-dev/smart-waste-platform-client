import Link from "next/link";

export const metadata = {
  title: "About Us | EcoCycle",
  description: "Learn how EcoCycle makes waste collection and responsible recycling easier.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#f8faf7]">
      <section className="relative overflow-hidden bg-[#10251d] px-5 py-24 text-white sm:px-8">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">About EcoCycle</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">
            A cleaner tomorrow starts with the way we handle waste today.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-emerald-50/75 sm:text-lg">
            EcoCycle brings customers, collection teams and administrators together in one place to make waste collection more organised and recycling easier to understand.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Our purpose</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Make responsible waste management feel simple.</h2>
          <p className="mt-6 leading-8 text-slate-600">
            From submitting a pickup request to following its progress, the platform is designed to make each step clearer. Collection teams can manage assigned work, while customers can keep track of their requests and payments.
          </p>
          <p className="mt-4 leading-8 text-slate-600">
            We believe better information and a more connected collection process can help communities build more responsible everyday habits.
          </p>
          <Link href="/services" className="mt-8 inline-flex rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-800">Explore our services</Link>
        </div>
        <div className="relative min-h-[360px] overflow-hidden rounded-[2rem] bg-[#dcebe0]">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(135deg, rgba(12,45,31,.08), rgba(12,45,31,.15)), url('https://images.unsplash.com/photo-1532996122724-a3c354a0b15b?auto=format&fit=crop&w=1200&q=85')" }} />
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/50 bg-white/90 p-5 shadow-xl backdrop-blur">
            <p className="text-sm font-extrabold text-slate-900">Small actions. Better habits.</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">Separate waste thoughtfully, request collection and help keep useful materials in circulation.</p>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">What guides us</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              ["01", "Convenience", "A clear digital process for requesting and following waste collection."],
              ["02", "Transparency", "Visible request progress and clear collection information for customers."],
              ["03", "Responsibility", "Encouraging sorting, recycling awareness and better disposal habits."],
            ].map(([number, title, description]) => (
              <article key={number} className="rounded-3xl border border-slate-100 bg-[#f8faf7] p-7">
                <span className="text-sm font-black text-emerald-700">{number}</span>
                <h3 className="mt-5 text-xl font-extrabold text-slate-900">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
