import RequestPickupLink from "@/components/public-site/request-pickup-link";
import { getPublicWasteCategories } from "@/lib/public-api";

export const metadata = {
  title: "Waste Categories | EcoCycle",
  description: "Browse active waste collection categories and their current collection rates.",
};

export default async function WasteCategoriesPage() {
  const categories = await getPublicWasteCategories();

  return (
    <div className="min-h-screen bg-[#f8faf7]">
      <section className="bg-[#10251d] px-5 py-20 text-white sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">Collection categories</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Know what can be collected.</h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-emerald-50/75 sm:text-lg">
            Browse the currently active waste categories and review the collection information available for each one.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Active in the platform</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Available waste categories</h2>
          </div>
          <p className="text-sm text-slate-500">{categories.length} active {categories.length === 1 ? "category" : "categories"}</p>
        </div>

        {categories.length > 0 ? (
          <div className="mt-9 grid gap-6 md:grid-cols-2">
            {categories.map((category) => (
              <article key={category._id} className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
                <div className="grid sm:grid-cols-[220px_1fr]">
                  <div
                    role="img"
                    aria-label={`${category.name} waste`}
                    className="min-h-52 bg-gradient-to-br from-emerald-100 to-lime-50 bg-cover bg-center"
                    style={category.image ? { backgroundImage: `linear-gradient(180deg, transparent, rgba(10,35,25,.12)), url("${category.image}")` } : undefined}
                  >
                    {!category.image && <div className="flex h-full min-h-52 items-center justify-center text-6xl text-emerald-700/50">♻</div>}
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h3 className="text-xl font-extrabold text-slate-900">{category.name}</h3>
                      <span className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800">৳{category.pricePerKg}/kg</span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{category.description}</p>

                    {category.acceptedWasteExamples?.length ? (
                      <div className="mt-5">
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Accepted waste examples</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {category.acceptedWasteExamples.map((example) => (
                            <span key={example} className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                              {example}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 text-xs text-slate-500">Accepted waste examples have not been added for this category yet.</p>
                    )}
                    <details id={`category-${category._id}`} className="group mt-5 border-t border-slate-100 pt-4">
                      <summary className="cursor-pointer list-none text-sm font-bold text-emerald-700 marker:hidden">
                        Category details <span className="ml-1 inline-block transition group-open:rotate-180">⌄</span>
                      </summary>
                      <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                        <p><strong className="text-slate-800">{category.name}</strong> is active for collection at <strong className="text-emerald-800">৳{category.pricePerKg}/kg</strong>. Pricing and accepted materials are maintained by the platform administrator.</p>
                        {category.acceptedWasteExamples?.length ? (
                          <p>Accepted examples: {category.acceptedWasteExamples.join(", ")}.</p>
                        ) : (
                          <p>Accepted waste examples have not been added for this category yet. Contact the platform team if you are unsure whether an item belongs here.</p>
                        )}
                      </div>
                    </details>
                    <RequestPickupLink className="mt-5 inline-flex rounded-full bg-emerald-700 px-5 py-3 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">Request this pickup ↗</RequestPickupLink>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-9 rounded-3xl border border-dashed border-emerald-200 bg-white px-6 py-14 text-center">
            <span className="text-4xl text-emerald-700">♻</span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">No active waste categories yet</h3>
            <p className="mt-2 text-sm text-slate-600">The collection list will appear here as soon as categories are added and activated.</p>
          </div>
        )}
      </section>
    </div>
  );
}
