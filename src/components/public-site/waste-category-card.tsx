import Link from "next/link";
import RequestPickupLink from "@/components/public-site/request-pickup-link";
import type { PublicWasteCategory } from "@/lib/public-api";

export default function WasteCategoryCard({
  category,
}: {
  category: PublicWasteCategory;
}) {
  return (
    <article className="group overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/8">
      <div
        role="img"
        aria-label={`${category.name} waste category`}
        className="relative h-52 overflow-hidden bg-gradient-to-br from-emerald-100 via-lime-50 to-slate-100 bg-cover bg-center transition duration-500 group-hover:scale-[1.02]"
        style={category.image ? { backgroundImage: `linear-gradient(180deg, transparent 45%, rgba(10,35,25,.28)), url("${category.image}")` } : undefined}
      >
        {!category.image && (
          <span className="flex h-full items-center justify-center text-6xl text-emerald-700/50">♻</span>
        )}
        <span className="absolute bottom-4 left-4 rounded-full border border-white/30 bg-white/90 px-3 py-1.5 text-xs font-bold text-emerald-800 backdrop-blur">
          Active collection
        </span>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-xl font-extrabold tracking-tight text-slate-900">{category.name}</h3>
          <span className="shrink-0 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
            ৳{category.pricePerKg}/kg
          </span>
        </div>
        <p className="mt-3 min-h-12 text-sm leading-6 text-slate-600">
          {category.description}
        </p>
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <Link href="/waste-categories" className="text-sm font-bold text-emerald-700 transition hover:text-emerald-900">
            Learn more <span aria-hidden="true">↗</span>
          </Link>
          <RequestPickupLink className="rounded-full bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
            Request pickup
          </RequestPickupLink>
        </div>
      </div>
    </article>
  );
}
