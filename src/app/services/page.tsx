import Link from "next/link";
import RequestPickupLink from "@/components/public-site/request-pickup-link";
import WasteCategoryCard from "@/components/public-site/waste-category-card";
import { getPublicWasteCategories } from "@/lib/public-api";

export const metadata = {
  title: "Waste Collection Services | EcoCycle",
  description: "Explore waste collection and recycling support available through EcoCycle.",
};

const serviceSteps = [
  {
    number: "01",
    title: "Convenient pickup requests",
    description: "Choose the waste categories you need collected, add pickup details and submit a request from your customer account.",
    icon: "⌂",
  },
  {
    number: "02",
    title: "Organised collection",
    description: "Follow request progress as the team reviews, schedules and records your collection.",
    icon: "↗",
  },
  {
    number: "03",
    title: "Sorting and recycling",
    description: "Collection records help track how collected materials are sorted and processed.",
    icon: "♻",
  },
];

export default async function ServicesPage() {
  const categories = await getPublicWasteCategories();

  return (
    <div className="bg-[#f8faf7]">
      <section className="bg-[#10251d] px-5 py-20 text-white sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">Our services</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Waste collection, made clearer from request to recycling.</h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-emerald-50/75 sm:text-lg">
            Use one connected platform to request collection, follow progress and understand the next steps in responsible waste handling.
          </p>
          <RequestPickupLink className="mt-8 inline-flex rounded-full bg-emerald-400 px-6 py-3.5 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-60">Request a pickup <span className="ml-2">↗</span></RequestPickupLink>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">How we help</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">A connected collection experience.</h2>
          <p className="mt-4 leading-7 text-slate-600">The platform supports the key stages of a waste collection journey without making the process complicated.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {serviceSteps.map((step) => (
            <article key={step.number} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-3xl text-emerald-700">{step.icon}</span>
                <span className="text-sm font-black text-slate-300">{step.number}</span>
              </div>
              <h3 className="mt-7 text-xl font-extrabold text-slate-900">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Available collections</p>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Choose what needs collecting.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">These categories are loaded from the platform database and reflect the active options managed by the team.</p>
            </div>
            <Link href="/waste-categories" className="text-sm font-bold text-emerald-700 hover:text-emerald-900">View all categories ↗</Link>
          </div>
          {categories.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => <WasteCategoryCard key={category._id} category={category} />)}
            </div>
          ) : (
            <div className="mt-10 rounded-3xl border border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-12 text-center">
              <p className="text-lg font-bold text-slate-800">No active categories are available yet.</p>
              <p className="mt-2 text-sm text-slate-600">Please check again soon. Collection options will appear here when they are published.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
