import Link from 'next/link';
import { CategoryService } from '../../../lib/services/category/service';
import { ICategoryService } from '../../../lib/services/category/interface';
import { CategoryDto } from '../../../types/category';
import CategoryActionButtons from '../../../components/category/CategoryActionButtons';
import { ADMIN_CATALOG_MUTATIONS_DISABLED } from '../../../lib/config/admin-catalog';
import { DismissibleAlert } from '../../../components/ui/DismissibleAlert';

const categoryService: ICategoryService = new CategoryService();

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AdminCategoriesPage({ searchParams }: Props) {
  let categories: CategoryDto[] = [];
  let hasError = false;

  const resolvedSearchParams = await searchParams;

  const successMessage = resolvedSearchParams?.success as string;
  const errorMessage = resolvedSearchParams?.error as string;

  try {
    categories = await categoryService.getAll();
  } catch (error) {
    console.error('Failed to load categories:', error);
    hasError = true;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 sm:items-center">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-gear mr-2 text-berryfy-primary"></i>
            Manage Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, and manage product categories
          </p>
        </div>
        {ADMIN_CATALOG_MUTATIONS_DISABLED ? (
          <button
            type="button"
            disabled
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            title="Adding categories is disabled"
          >
            <i className="bi bi-plus-circle mr-2"></i>
            Add New Category
          </button>
        ) : (
          <Link
            href="/admin/categories/create"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-plus-circle mr-2"></i>
            Add New Category
          </Link>
        )}
      </div>

      {/* Alerts */}
      {successMessage && (
        <DismissibleAlert variant="success">
          <div className="flex items-center gap-2">
            <i className="bi bi-check-circle-fill shrink-0"></i>
            <span>
              <strong>Success!</strong> {successMessage}
            </span>
          </div>
        </DismissibleAlert>
      )}

      {errorMessage && (
        <DismissibleAlert variant="danger">
          <div className="flex items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill shrink-0"></i>
            <span>
              <strong>Error!</strong> {errorMessage}
            </span>
          </div>
        </DismissibleAlert>
      )}

      {hasError && (
        <div
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill shrink-0"></i>
          <div>
            <strong>Error!</strong> Failed to load categories. Please try refreshing the page.
          </div>
        </div>
      )}

      {/* Categories Table Card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h5 className="flex items-center text-base font-semibold text-slate-900">
            <i className="bi bi-list-ul mr-2 text-slate-500"></i>
            Categories ({categories.length})
          </h5>
          <div className="relative w-full max-w-[300px]">
            <i className="bi bi-search pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-slate-400"></i>
            <input
              type="text"
              className="block w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-9 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
              placeholder="Search categories..."
            />
          </div>
        </div>

        <div>
          {categories.length === 0 && !hasError ? (
            <div className="px-6 py-14 text-center">
              <i className="bi bi-folder-x mb-3 block text-6xl text-slate-300"></i>
              <h5 className="text-lg font-semibold text-slate-700">No Categories Found</h5>
              <p className="mt-1 mb-5 text-sm text-slate-500">
                Get started by creating your first category.
              </p>
              {ADMIN_CATALOG_MUTATIONS_DISABLED ? (
                <button
                  type="button"
                  disabled
                  className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                  title="Creating categories is disabled"
                >
                  <i className="bi bi-plus-circle mr-2"></i>
                  Create First Category
                </button>
              ) : (
                <Link
                  href="/admin/categories/create"
                  className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
                >
                  <i className="bi bi-plus-circle mr-2"></i>
                  Create First Category
                </Link>
              )}
            </div>
          ) : !hasError ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                  <tr>
                    <th scope="col" className="w-20 px-5 py-3">
                      Image
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Name
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Description
                    </th>
                    <th scope="col" className="w-32 px-5 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categories.map((category) => (
                    <tr key={category.id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-3">
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="h-[50px] w-[50px] rounded-lg object-cover ring-1 ring-slate-200"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-semibold text-slate-900">{category.name}</div>
                        <span className="text-xs text-slate-500">ID: {category.id}</span>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {category.description.length > 100
                          ? category.description.substring(0, 100) + '...'
                          : category.description}
                      </td>
                      <td className="px-5 py-3">
                        <CategoryActionButtons
                          categoryId={category.id}
                          editDisabled={ADMIN_CATALOG_MUTATIONS_DISABLED}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
