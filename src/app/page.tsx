import Link from "next/link";
import { Suspense } from "react";
import HomeWasteCategories from "@/components/public-site/home-waste-categories";
import RequestPickupCTA from "@/components/public-site/request-pickup-cta";

export const metadata = {
  title: "EcoCycle | Smart Waste Collection & Recycling",
  description: "Request waste collection, follow your pickup and discover more responsible recycling with EcoCycle.",
};

const benefits = [
  ["01", "Easy to request", "Submit a collection request with your waste details and preferred pickup information."],
  ["02", "Clear progress", "Follow your request as it moves through review, scheduling, collection and payment."],
  ["03", "More responsible", "Support better sorting and recycling habits with clearer collection records."],
];

const process = [
  ["01", "Submit a request", "Choose waste categories and share your pickup details.", "request"],
  ["02", "Admin reviews", "The team reviews the request and assigns an operator.", "review"],
  ["03", "Pickup is scheduled", "The operator confirms a suitable pickup schedule.", "schedule"],
  ["04", "Waste is collected", "Collected quantities and the final service fee are recorded.", "collect"],
  ["05", "Pay and recycle", "Complete payment and follow the waste processing journey.", "recycle"],
] as const;

const sortingGuide = [
  ["Plastic", "Rinse bottles and containers, remove caps where required, and keep materials dry before collection."],
  ["Paper", "Keep paper and cardboard clean and flat; remove plastic liners and food residue."],
  ["Glass", "Separate glass jars and bottles and handle broken glass with care according to local guidance."],
  ["Metal", "Empty and rinse cans and tins, then place them with your selected recyclable metal category."],
] as const;

function StepIllustration({ kind }: { kind: string }) {
  const common = { viewBox: "0 0 48 48", fill: "none", className: "h-11 w-11 shrink-0 text-emerald-700", "aria-hidden": true as const };

  if (kind === "request") {
    return (
      <svg {...common}>
        <rect x="10" y="6" width="28" height="36" rx="5" stroke="currentColor" strokeWidth="2" />
        <path d="M17 16h14M17 23h14M17 30h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="34" cy="34" r="7" fill="#d1fae5" stroke="currentColor" strokeWidth="2" />
        <path d="m31 34 2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "review") {
    return (
      <svg {...common}>
        <circle cx="24" cy="24" r="17" stroke="currentColor" strokeWidth="2" />
        <path d="m17 24 5 5 10-11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "schedule") {
    return (
      <svg {...common}>
        <rect x="8" y="11" width="32" height="29" rx="5" stroke="currentColor" strokeWidth="2" />
        <path d="M8 20h32M16 7v8M32 7v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="30" r="5" fill="#d1fae5" stroke="currentColor" strokeWidth="2" />
        <path d="M24 27v3l2 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "collect") {
    return (
      <svg {...common}>
        <path d="M9 17h30l-3 23H12L9 17Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M16 17v-5a8 8 0 0 1 16 0v5" stroke="currentColor" strokeWidth="2" />
        <path d="M19 26h10M24 22v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M17 15h14l-2 26H19l-2-26Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 15h20M19 10h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M21 24c1 4 2 7 3 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M27 24c-1 4-2 7-3 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="overflow-hidden bg-[#f8faf7]">
      <section className="relative isolate bg-[#10251d] text-white">
        <div className="absolute inset-0 -z-10 bg-cover bg-center opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1532996122724-a3c354a0b15b?auto=format&fit=crop&w=2000&q=90')" }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10251d] via-[#10251d]/95 to-[#10251d]/55" />
        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.1fr_.9fr] lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-lime-300" /> A cleaner way forward
            </span>
            <h1 className="mt-7 text-5xl font-black leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Waste less.
              <span className="block text-emerald-300">Live greener.</span>
              <span className="block">Start with one pickup.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-emerald-50/75 sm:text-lg">
              Make waste collection simpler. Request a pickup, follow each step and help useful materials find their way back into the cycle.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <RequestPickupCTA />
              <Link href="/services" className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-7 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10">
                Explore services
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold text-emerald-50/70">
              <span>✓ Simple digital requests</span>
              <span>✓ Transparent progress</span>
              <span>✓ Recycling awareness</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -inset-5 rounded-[3rem] bg-emerald-400/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur">
              <div className="min-h-[420px] rounded-[2rem] bg-cover bg-center" style={{ backgroundImage: "linear-gradient(180deg, rgba(7,32,22,.02) 35%, rgba(7,32,22,.8)), url('https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1100&q=85')" }}>
                <div className="flex min-h-[420px] flex-col justify-end p-7 sm:p-9">
                  <span className="w-fit rounded-full bg-lime-300 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-950">Better habits, together</span>
                  <p className="mt-4 max-w-xs text-3xl font-black leading-tight text-white">Every thoughtful choice makes a difference.</p>
                  <p className="mt-3 text-sm leading-6 text-white/75">A connected journey from collection to responsible processing.</p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-7 -left-5 hidden rounded-2xl border border-emerald-100 bg-white p-4 text-slate-900 shadow-xl sm:block">
              <span className="block text-2xl">♻</span>
              <span className="mt-1 block text-xs font-extrabold">Keep materials in use</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">What can we collect?</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Explore active waste categories.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">Browse the categories currently available in the platform. The list is connected to the administrator-managed database.</p>
          </div>
          <Link href="/waste-categories" className="shrink-0 text-sm font-bold text-emerald-700 transition hover:text-emerald-900">All categories ↗</Link>
        </div>
        <Suspense
          fallback={
            <div className="mt-10 rounded-3xl border border-slate-100 bg-white px-6 py-12 text-center text-sm text-slate-500">
              Loading available waste categories...
            </div>
          }
        >
          <HomeWasteCategories />
        </Suspense>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Why EcoCycle</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">A more thoughtful way to manage waste.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">A clear process helps customers and collection teams stay on the same page.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {benefits.map(([number, title, description]) => (
              <article key={number} className="rounded-3xl border border-slate-100 bg-[#f8faf7] p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-sm font-black text-emerald-800">{number}</span>
                <h3 className="mt-6 text-xl font-extrabold text-slate-900">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">How it works</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Five steps. One cleaner cycle.</h2>
            <p className="mt-5 text-sm leading-7 text-slate-600">From the first request to the final recycling record, each stage has a clear place in the process.</p>
            <Link href="/services" className="mt-8 inline-flex rounded-full border border-emerald-700 px-6 py-3.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-700 hover:text-white">See how our services work</Link>
          </div>
          <div className="space-y-4">
            {process.map(([number, title, description, kind], index) => (
              <div key={number} className="flex gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col items-center">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-black text-white">{number}</span>
                  {index !== process.length - 1 && <span className="mt-2 h-full min-h-5 w-px bg-emerald-100" />}
                </div>
                <div className="flex min-w-0 flex-1 items-start gap-4 pb-1">
                  <div className="hidden rounded-2xl bg-emerald-50 p-2.5 sm:block"><StepIllustration kind={kind} /></div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#eaf3eb] px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">Recycling awareness</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Give useful materials another chance.</h2>
            <p className="mt-5 text-sm leading-7 text-slate-700">Separating waste thoughtfully can make collection and sorting easier. Keep recyclable materials clean and dry where possible, and follow the category guidance available in the platform.</p>
            <Link href="/waste-categories" className="mt-8 inline-flex rounded-full bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-900">Explore waste categories</Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="min-h-48 rounded-[2rem] bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1532996122724-a3c354a0b15b?auto=format&fit=crop&w=700&q=80')" }} />
            <div className="mt-10 min-h-48 rounded-[2rem] bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=700&q=80')" }} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Sorting guide</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Prepare materials the right way.</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">Simple preparation habits help collection teams sort and recycle materials more effectively. Always check your active categories for platform-specific acceptance.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sortingGuide.map(([material, guidance]) => (
            <article key={material} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-2xl text-emerald-700" aria-hidden="true">♻</span>
              <h3 className="mt-6 text-xl font-extrabold text-slate-900">{material}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{guidance}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#10251d] px-5 py-20 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-[2rem] border border-white/10 bg-white/5 p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Take the next step</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Ready to make waste collection easier?</h2>
            <p className="mt-4 text-sm leading-7 text-emerald-50/70">Create your customer account and send your first pickup request.</p>
          </div>
          <Link href="/signup" className="inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-400 px-7 py-4 text-sm font-extrabold text-emerald-950 transition hover:-translate-y-1 hover:bg-emerald-300">Create your account ↗</Link>
        </div>
      </section>
    </div>
  );
}
