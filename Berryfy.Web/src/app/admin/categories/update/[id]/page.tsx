import { notFound } from 'next/navigation';
import CategoryForm from '../../../../../components/category/CategoryForm';
import { CategoryService } from '../../../../../lib/services/category/service';
import { ICategoryService } from '../../../../../lib/services/category/interface';
import { updateCategory } from '../../../../../lib/actions/category-actions';

const categoryService: ICategoryService = new CategoryService();

interface Props {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function EditCategoryPage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const categoryId = parseInt(resolvedParams.id);

  if (isNaN(categoryId)) {
    notFound();
  }

  let category;
  try {
    category = await categoryService.getById(categoryId);
    if (!category) {
      notFound();
    }
  } catch (error) {
    console.error('Failed to load category:', error);
    notFound();
  }

  async function handleUpdateCategory(data: FormData) {
    'use server';
    const existingCategory = await categoryService.getById(
      parseInt(data.get('id') as string)
    );
    await updateCategory(data, existingCategory!.imageUrl);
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
            <i className="bi bi-pencil mr-2 text-amber-500"></i>
            Edit Category
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Update information for &quot;{category.name}&quot;
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h5 className="flex items-center text-base font-semibold text-slate-900">
              <i className="bi bi-info-circle mr-2 text-berryfy-primary"></i>
              Category Information
            </h5>
          </div>
          <div className="p-6">
            <CategoryForm
              category={category}
              action={handleUpdateCategory}
              isEdit={true}
              submitText="Update Category"
              searchParams={resolvedSearchParams}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
