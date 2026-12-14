import CategoryForm from '../../../../components/category/CategoryForm';
import { createCategory } from '../../../../lib/actions/category-actions';

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CreateCategoryPage({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <a
          href="/admin/categories"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50"
          title="Back to Categories"
        >
          <i className="bi bi-arrow-left"></i>
        </a>
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-plus-circle mr-2 text-emerald-600"></i>
            Create New Category
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Add a new category to organize your products
          </p>
        </div>
      </div>

      <CategoryForm
        action={createCategory}
        isEdit={false}
        submitText="Create Category"
        searchParams={resolvedSearchParams}
      />
    </div>
  );
}
