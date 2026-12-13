import { CategoryDto } from "../../types/category";

interface Props {
  category?: CategoryDto;
  action: (formData: FormData) => Promise<void>;
  isEdit?: boolean;
  submitText: string;
  searchParams?: { [key: string]: string | string[] | undefined };
}

export default function CategoryForm({
  category,
  action,
  isEdit = false,
  submitText,
  searchParams,
}: Props) {
  const errorName = searchParams?.error_name as string;
  const errorDescription = searchParams?.error_description as string;
  const errorImageFile = searchParams?.error_imageFile as string;
  const generalError = searchParams?.error as string;

  const preservedName = searchParams?.name as string;
  const preservedDescription = searchParams?.description as string;

  const inputBase =
    "block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:outline-none focus:ring-2 disabled:bg-slate-100";

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="berryfy-gradient px-6 py-4 text-white">
          <h4 className="mb-0 text-lg font-semibold">
            <i
              className={`bi ${
                isEdit ? "bi-pencil-square" : "bi-plus-circle"
              } mr-2`}
            ></i>
            {isEdit ? "Edit Category" : "Create New Category"}
          </h4>
        </div>
        <div className="p-6">
          {generalError && (
            <div
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              role="alert"
            >
              <i className="bi bi-exclamation-triangle-fill mr-2"></i>
              {generalError}
            </div>
          )}

          <form action={action} className="space-y-4">
            {isEdit && category && (
              <input type="hidden" name="id" value={category.id} />
            )}

            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
                <i className="bi bi-tag mr-1.5 text-slate-400"></i>Category Name *
              </label>
              <input
                type="text"
                className={`${inputBase} ${
                  errorName
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/25"
                    : "border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25"
                }`}
                id="name"
                name="name"
                defaultValue={preservedName || category?.name || ""}
                required
                placeholder="Enter category name"
              />
              {errorName && (
                <div className="mt-1 text-xs text-red-600">{errorName}</div>
              )}
            </div>

            <div>
              <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-slate-700">
                <i className="bi bi-card-text mr-1.5 text-slate-400"></i>Description *
              </label>
              <textarea
                className={`${inputBase} ${
                  errorDescription
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/25"
                    : "border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25"
                }`}
                id="description"
                name="description"
                rows={4}
                defaultValue={
                  preservedDescription || category?.description || ""
                }
                required
                placeholder="Enter category description"
              ></textarea>
              {errorDescription && (
                <div className="mt-1 text-xs text-red-600">{errorDescription}</div>
              )}
            </div>

            {isEdit && category?.imageUrl && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-image mr-1.5 text-slate-400"></i>Current Image
                </label>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <img
                    src={category.imageUrl}
                    alt="Current category image"
                    className="mb-3 max-h-[150px] max-w-[200px] rounded-lg border border-slate-200 bg-white object-cover p-1"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                      type="checkbox"
                      name="keepCurrentImage"
                      value="true"
                      id="keepCurrentImage"
                    />
                    <label
                      className="text-sm text-slate-700"
                      htmlFor="keepCurrentImage"
                    >
                      Keep current image (don&apos;t upload a new one)
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="imageFile" className="mb-1.5 block text-sm font-medium text-slate-700">
                <i className="bi bi-image mr-1.5 text-slate-400"></i>
                {isEdit ? "New Category Image" : "Category Image"} *
              </label>
              <input
                type="file"
                className={`${inputBase} file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200 ${
                  errorImageFile
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/25"
                    : "border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25"
                }`}
                id="imageFile"
                name="imageFile"
                accept="image/*"
                required={!isEdit}
              />
              <div className="mt-1.5 text-xs text-slate-500">
                <i className="bi bi-info-circle mr-1"></i>
                Upload JPG, PNG, GIF, or WebP (max 5MB)
                {isEdit && " - Leave empty to keep current image"}
              </div>
              {errorImageFile && (
                <div className="mt-1 text-xs text-red-600">{errorImageFile}</div>
              )}
            </div>

            <div className="flex justify-end gap-2.5 border-t border-slate-200 pt-4">
              <a
                href="/admin/categories"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
              >
                <i className="bi bi-x-circle mr-1.5"></i>Cancel
              </a>
              <button
                type="submit"
                className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition ${
                  isEdit
                    ? "bg-amber-500 hover:bg-amber-600"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                <i
                  className={`bi ${
                    isEdit ? "bi-pencil-square" : "bi-plus-circle"
                  } mr-1.5`}
                ></i>
                {submitText}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
