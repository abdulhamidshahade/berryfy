import { CategoryDto } from "../../types/category";
import Link from "next/link";

interface Props {
  categories: CategoryDto[];
}

export default async function CategoryList({ categories }: Props) {
  if (!categories.length) {
    return (
      <div
        className="flex items-center rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
        role="alert"
      >
        <i className="bi bi-info-circle-fill mr-2.5"></i>
        <div>
          No categories available at the moment. Please check back later.
        </div>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <div
          key={category.id}
          className="hover-lift group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="relative h-52 overflow-hidden bg-slate-100">
            <img
              src={category.imageUrl}
              alt={category.name}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent opacity-0 transition group-hover:opacity-100"></div>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <Link
              href={`/categories/${category.id}`}
              className="absolute inset-0 z-0"
              aria-label={`Explore ${category.name}`}
            />

            <h5 className="mb-2 text-lg font-bold text-berryfy-primary">
              {category.name}
            </h5>
            <p className="mb-4 flex-1 text-sm text-slate-500">
              {category.description}
            </p>
            <div className="relative z-10 mt-auto">
              <Link
                href={`/categories/${category.id}`}
                className="btn-berryfy inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-xs font-medium text-white no-underline transition"
              >
                Explore Category
                <i className="bi bi-arrow-right ml-2"></i>
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}