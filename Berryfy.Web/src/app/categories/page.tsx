import CategoryList from "../../components/category/CategoryList";
import { CategoryService } from "../../lib/services/category/service";
import { ICategoryService } from "../../lib/services/category/interface";
import { CategoryDto } from "../../types/category";

export const dynamic = 'force-dynamic';

const categoryService: ICategoryService = new CategoryService();

export default async function CategoriesPage() {
  let categories: CategoryDto[] = [];
  let hasError = false;

  try {
    categories = await categoryService.getAll();
  } catch (error) {
    console.error("Failed to load categories:", error);
    hasError = true;
  }

  return (
    <>
      <div className="berryfy-gradient mb-10 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="lg:max-w-2xl">
              <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-5xl">
                <i className="bi bi-grid-3x3-gap-fill mr-3"></i>
                Categories
              </h1>
              <p className="mb-0 text-lg text-white/80">
                Explore organized product categories in this dedicated Berryfy store.
              </p>
            </div>
            <div>
              <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-berryfy-primary shadow-sm">
                {categories.length} Categories Available
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        {hasError && (
          <div
            className="mb-6 flex items-center rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            <i className="bi bi-exclamation-triangle-fill mr-2.5 shrink-0"></i>
            <div>
              <strong>Oops!</strong> We encountered an issue loading the categories. 
              Please try refreshing the page or contact support if the problem persists.
            </div>
          </div>
        )}

        <div className="mb-6 flex flex-col items-stretch justify-between gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1 lg:max-w-md">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <i className="bi bi-search"></i>
            </span>
            <input 
              type="text" 
              className="block w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100"
              placeholder="Search categories..."
              disabled
            />
          </div>
          <div className="flex lg:justify-end">
            <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 bg-white shadow-xs" role="group">
              <button
                type="button"
                className="bg-slate-100 px-3 py-2 text-sm text-slate-900 transition hover:bg-slate-200"
                aria-label="Grid view"
              >
                <i className="bi bi-grid-3x3-gap"></i>
              </button>
              <button
                type="button"
                className="border-l border-slate-300 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50"
                aria-label="List view"
              >
                <i className="bi bi-list"></i>
              </button>
            </div>
          </div>
        </div>

        <CategoryList categories={categories} />

        {categories.length > 0 && (
          <div className="mt-10 text-center">
            <button
              className="inline-flex cursor-not-allowed items-center justify-center rounded-lg border border-berryfy-primary bg-white px-6 py-3 text-base font-medium text-berryfy-primary opacity-50"
              disabled
            >
              <i className="bi bi-arrow-clockwise mr-2"></i>
              Load More Categories
            </button>
          </div>
        )}
      </div>
    </>
  );
}
