import { CategoryDto } from "../../types/category";
import { ProductDto } from "../../types/product";

interface ProductFormProps {
  product?: ProductDto;
  action: (formData: FormData) => Promise<void>;
  submitText: string;
  isEdit?: boolean;
  categories: CategoryDto[];
  searchParams?: { [key: string]: string | string[] | undefined };
}

export default function ProductForm({
  product,
  action,
  submitText,
  isEdit = false,
  categories,
  searchParams,
}: ProductFormProps) {
  const errorImageFile = searchParams?.error_imageFile as string;
  const inputClass =
    "block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 read-only:bg-slate-50 disabled:bg-slate-100";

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
            {isEdit ? "Edit Product" : "Create New Product"}
          </h4>
        </div>
        <div className="p-6">
          <form action={action} className="space-y-4">
            {isEdit && product && (
              <input type="hidden" name="id" value={product.id} />
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-tag mr-1.5 text-slate-400"></i>Product Name *
                </label>
                <input
                  type="text"
                  className={inputClass}
                  id="name"
                  name="name"
                  defaultValue={product?.name || ""}
                  required
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label htmlFor="sku" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-upc-scan mr-1.5 text-slate-400"></i>SKU *
                </label>
                <input
                  type="text"
                  className={inputClass}
                  id="sku"
                  name="sku"
                  defaultValue={product?.sku || ""}
                  required
                  placeholder="Enter SKU"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-slate-700">
                <i className="bi bi-card-text mr-1.5 text-slate-400"></i>Description *
              </label>
              <textarea
                className={inputClass}
                id="description"
                name="description"
                rows={4}
                defaultValue={product?.description || ""}
                required
                placeholder="Enter product description"
              ></textarea>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label htmlFor="price" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-currency-dollar mr-1.5 text-slate-400"></i>Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className={inputClass}
                  id="price"
                  name="price"
                  defaultValue={product?.price || ""}
                  required
                  placeholder="0.00"
                />
              </div>

              <div>
                <label htmlFor="stockQuantity" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-box-seam mr-1.5 text-slate-400"></i>Stock Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  id="stockQuantity"
                  name="stockQuantity"
                  defaultValue={product?.stockQuantity ?? ""}
                  readOnly={isEdit}
                  required
                  placeholder="0"
                />
                {isEdit && (
                  <small className="mt-1 block text-xs text-slate-500">
                    Change stock from Inventory to record the adjustment.
                  </small>
                )}
              </div>

              <div>
                <label htmlFor="reservedStock" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-archive mr-1.5 text-slate-400"></i>Reserved Stock
                </label>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  id="reservedStock"
                  name="reservedStock"
                  defaultValue={product?.reservedStock || 0}
                  readOnly
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="lowStockThreshold" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-exclamation-triangle mr-1.5 text-slate-400"></i>Low
                  Stock Threshold
                </label>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  id="lowStockThreshold"
                  name="lowStockThreshold"
                  defaultValue={product?.lowStockThreshold || 10}
                  placeholder="10"
                />
              </div>

              <div>
                <label htmlFor="imageFile" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-image mr-1.5 text-slate-400"></i>
                  {isEdit ? "New Product Image" : "Product Image"} *
                </label>
                <input
                  type="file"
                  className={`block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200 focus:outline-none focus:ring-2 ${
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
            </div>

            {isEdit && product?.imageUrl && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-image mr-1.5 text-slate-400"></i>Current Image
                </label>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <img
                    src={product.imageUrl}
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

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="categories" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-collection mr-1.5 text-slate-400"></i>Categories
                </label>
                <select
                  multiple
                  className={inputClass}
                  id="categories"
                  name="categories"
                  defaultValue={
                    product?.productCategories?.map((cat) =>
                      String(cat.id)
                    ) || []
                  }
                >
                  {categories.map((category) => (
                    <option key={category.id} value={String(category.id)}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <div className="mt-1.5 text-xs text-slate-500">
                  Hold Ctrl (or Cmd) to select multiple categories
                </div>
              </div>

              <div className="flex items-end pb-1">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                    id="isActive"
                    name="isActive"
                    defaultChecked={product?.isActive !== false}
                  />
                  <label className="text-sm font-medium text-slate-700" htmlFor="isActive">
                    <i className="bi bi-check-circle mr-1.5 text-emerald-600"></i>Active
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-slate-200 pt-4">
              <a
                href="/admin/products"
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
