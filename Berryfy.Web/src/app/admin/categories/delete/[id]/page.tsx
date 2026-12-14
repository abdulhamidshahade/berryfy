import { notFound } from 'next/navigation';
import DeleteCategoryForm from '../../../../../components/category/DeleteCategoryForm';
import { CategoryService } from '../../../../../lib/services/category/service';
import { ICategoryService } from '../../../../../lib/services/category/interface';

const categoryService: ICategoryService = new CategoryService();

interface Props {
  params: Promise<{
    id: string;
  }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DeleteCategoryPage({ params, searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  const { id } = await params;
  const categoryId = parseInt(id);

  if (isNaN(categoryId)) {
    notFound();
  }

  let category;
  try {
    category = await categoryService.getById(categoryId);
  } catch (error) {
    console.error('Failed to load category:', error);
    notFound();
  }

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
            <i className="bi bi-trash mr-2 text-red-600"></i>
            Delete Category
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Permanently remove &quot;{category.name}&quot; from the system
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-2xl space-y-6">
        <div
          className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0 text-amber-600"></i>
          <div>
            <strong>Warning!</strong> This action cannot be undone. The category and all
            associated data will be permanently deleted.
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h5 className="flex items-center text-base font-semibold text-slate-900">
              <i className="bi bi-info-circle mr-2 text-berryfy-primary"></i>
              Category Details
            </h5>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-4">
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  className="h-[150px] w-full rounded-lg object-cover ring-1 ring-slate-200"
                />
              </div>
              <div className="md:col-span-8">
                <h5 className="mb-2 text-lg font-semibold text-slate-900">
                  {category.name}
                </h5>
                <p className="mb-2 text-sm text-slate-600">
                  <strong className="text-slate-800">ID:</strong> {category.id}
                </p>
                <p className="text-sm text-slate-500">{category.description}</p>
              </div>
            </div>

            <hr className="my-6 border-slate-200" />

            <DeleteCategoryForm category={category} searchParams={resolvedSearchParams} />
          </div>
        </div>
      </div>
    </div>
  );
}
