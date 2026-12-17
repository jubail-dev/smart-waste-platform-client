import WasteCategoryCard from "@/components/public-site/waste-category-card";
import { getPublicWasteCategories } from "@/lib/public-api";

export default async function HomeWasteCategories() {
  const categories = await getPublicWasteCategories();
  const featuredCategories = categories.slice(0, 3);

  return (
    <>
      {featuredCategories.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCategories.map((category) => (
            <WasteCategoryCard key={category._id} category={category} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-emerald-200 bg-white px-6 py-12 text-center">
          <span className="text-4xl text-emerald-700">♻</span>
          <p className="mt-3 text-lg font-bold text-slate-800">New collection categories are on the way.</p>
          <p className="mt-2 text-sm text-slate-500">Active categories will appear here when they are added by the platform team.</p>
        </div>
      )}
    </>
  );
}
