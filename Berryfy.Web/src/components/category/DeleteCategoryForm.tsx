import { CategoryService } from '../../lib/services/category/service';
import { ICategoryService } from '../../lib/services/category/interface';
import { CategoryDto } from '../../types/category';
import { deleteCategory, validateConfirmation } from '../../lib/actions/category-actions';

interface Props {
  category: CategoryDto;
  searchParams?: { [key: string]: string | string[] | undefined };
}

const categoryService: ICategoryService = new CategoryService();

export default function DeleteCategoryForm({ category, searchParams }: Props) {
  const expectedConfirmation = 'DELETE';
  
  const error = searchParams?.error as string;
  const attempted = searchParams?.attempted === 'true';
  const confirmed = searchParams?.confirmed === 'true';

  return (
    <div>
      {error && (
        <div
          className="mb-5 flex items-center rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill mr-2.5 shrink-0"></i>
          <div>{error}</div>
          <a 
            href={`/admin/categories/delete/${category.id}`} 
            className="ml-auto inline-flex items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 no-underline transition hover:bg-slate-50"
          >
            <i className="bi bi-x mr-1"></i>
            Dismiss
          </a>
        </div>
      )}

      {!confirmed ? (
        <form action={validateConfirmation}>
          <input type="hidden" name="categoryId" value={category.id} />
          <div className="mb-5">
            <h6 className="mb-2 text-sm font-semibold text-slate-900">
              <i className="bi bi-shield-exclamation mr-2 text-red-500"></i>
              Confirmation Required
            </h6>
            <p className="mb-3 text-sm text-slate-600">
              To confirm deletion, please type <strong className="text-slate-900">{expectedConfirmation}</strong> in the field below:
            </p>
            <input
              type="text"
              name="confirmationText"
              className={`block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:outline-none focus:ring-2 ${
                attempted && error
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/25'
                  : 'border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25'
              }`}
              placeholder={`Type "${expectedConfirmation}" to confirm`}
              required
              autoComplete="off"
            />
            {attempted && error && (
              <div className="mt-1.5 text-xs text-red-600">
                Please type &quot;{expectedConfirmation}&quot; exactly as shown
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <i className="bi bi-check-circle mr-2"></i>
              Verify Confirmation
            </button>
            
            <a
              href="/admin/categories"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
            >
              <i className="bi bi-x-circle mr-2"></i>
              Cancel
            </a>
          </div>
        </form>
      ) : (
        <div>
          <div
            className="mb-5 flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            role="alert"
          >
            <i className="bi bi-check-circle-fill mr-2.5 shrink-0"></i>
            <div>
              <strong>Confirmation verified!</strong> You can now proceed with the deletion.
            </div>
          </div>

          <form action={deleteCategory}>
            <input type="hidden" name="id" value={category.id} />
            <div className="mb-5">
              <h6 className="mb-2 text-sm font-semibold text-emerald-700">
                <i className="bi bi-shield-check mr-2"></i>
                Ready to Delete
              </h6>
              <p className="mb-3 text-sm text-slate-600">
                Confirmation received. Click the button below to permanently delete the category.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                <i className="bi bi-trash mr-2"></i>
                Delete Category Now
              </button>
              
              <a
                href="/admin/categories"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
              >
                <i className="bi bi-x-circle mr-2"></i>
                Cancel
              </a>
            </div>
          </form>
        </div>
      )}

      <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h6 className="mb-2 text-sm font-semibold text-red-600">
          <i className="bi bi-exclamation-triangle mr-2"></i>
          This action will:
        </h6>
        <ul className="mb-0 list-disc space-y-1 pl-5 text-xs text-slate-600">
          <li>Permanently delete the category &quot;{category.name}&quot;</li>
          <li>Remove all references to this category</li>
          <li>This action cannot be undone</li>
        </ul>
      </div>
    </div>
  );
}