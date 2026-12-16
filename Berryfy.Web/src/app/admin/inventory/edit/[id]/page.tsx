import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProduct, updateProduct } from '../../../../../lib/actions/product-actions';
import { getInventoryHistory } from '../../../../../lib/actions/inventory-actions';
import InventoryManager from '../../../../../components/admin/InventoryManager';
import { ModalTrigger } from '@/components/ui/Modal';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

async function handleUpdateProduct(formData: FormData) {
  'use server';
  await updateProduct(formData, formData.get('imageUrl') as string);
}

const inputClasses =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100';

export default async function InventoryEditProductPage({ params }: PageProps) {
  const resolvedSearchParams = await params;

  const productId = parseInt(resolvedSearchParams.id);

  if (isNaN(productId)) {
    notFound();
  }

  const [product, inventoryHistory] = await Promise.all([
    getProduct(productId),
    getInventoryHistory(productId, 20).catch(() => []),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="w-full space-y-6">
      <nav aria-label="breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <Link href="/admin" className="transition hover:text-berryfy-primary">
              <i className="bi bi-house-door mr-1"></i>Admin
            </Link>
          </li>
          <li className="text-slate-300">/</li>
          <li>
            <Link href="/admin/inventory" className="transition hover:text-berryfy-primary">
              <i className="bi bi-boxes mr-1"></i>Inventory
            </Link>
          </li>
          <li className="text-slate-300">/</li>
          <li className="font-medium text-slate-800" aria-current="page">
            <i className="bi bi-pencil-square mr-1"></i>Edit: {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="berryfy-gradient px-6 py-4 text-white">
              <h4 className="text-lg font-semibold">
                <i className="bi bi-pencil-square mr-2"></i>
                Edit Product Inventory
              </h4>
            </div>
            <div className="p-6">
              <form action={handleUpdateProduct} className="space-y-6">
                <input type="hidden" name="id" value={product.id} />

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                    <h6 className="text-sm font-semibold text-slate-800">Product Information</h6>
                  </div>
                  <div className="space-y-4 p-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Product Name
                        </label>
                        <input
                          type="text"
                          className={inputClasses}
                          name="name"
                          defaultValue={product.name}
                          required
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">SKU</label>
                        <input
                          type="text"
                          className={inputClasses}
                          name="sku"
                          defaultValue={product.sku}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Description
                      </label>
                      <textarea
                        className={inputClasses}
                        name="description"
                        rows={3}
                        defaultValue={product.description}
                        required
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="bg-amber-400 px-4 py-3 text-slate-900">
                    <h6 className="text-sm font-semibold">
                      <i className="bi bi-boxes mr-2"></i>
                      Inventory Settings
                    </h6>
                  </div>
                  <div className="space-y-4 p-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div>
                        <label
                          htmlFor="stockQuantity"
                          className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                          <i className="bi bi-box-seam mr-1"></i>Current Stock *
                        </label>
                        <input
                          type="number"
                          min="0"
                          className={inputClasses}
                          id="stockQuantity"
                          name="stockQuantity"
                          defaultValue={product.stockQuantity}
                          required
                        />
                        <p className="mt-1 text-xs text-slate-500">Current total inventory count</p>
                      </div>

                      <div>
                        <label
                          htmlFor="reservedStock"
                          className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                          <i className="bi bi-archive mr-1"></i>Reserved Stock
                        </label>
                        <input
                          type="number"
                          min="0"
                          className={inputClasses}
                          id="reservedStock"
                          name="reservedStock"
                          defaultValue={product.reservedStock}
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          Stock reserved for pending orders
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="lowStockThreshold"
                          className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                          <i className="bi bi-exclamation-triangle mr-1"></i>Low Stock Alert
                        </label>
                        <input
                          type="number"
                          min="0"
                          className={inputClasses}
                          id="lowStockThreshold"
                          name="lowStockThreshold"
                          defaultValue={product.lowStockThreshold}
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          Alert when stock falls below this level
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
                      <i className="bi bi-info-circle mr-2"></i>
                      <strong>Available Stock:</strong>{' '}
                      {product.stockQuantity - product.reservedStock} units
                      <div className="mt-0.5 text-xs text-sky-700">
                        This is the actual stock available for new orders.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="bg-emerald-600 px-4 py-3 text-white">
                    <h6 className="text-sm font-semibold">
                      <i className="bi bi-currency-dollar mr-2"></i>
                      Pricing
                    </h6>
                  </div>
                  <div className="p-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="price"
                          className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                          <i className="bi bi-currency-dollar mr-1"></i>Price *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          className={inputClasses}
                          id="price"
                          name="price"
                          defaultValue={product.price}
                          required
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="imageUrl"
                          className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                          <i className="bi bi-image mr-1"></i>Image URL
                        </label>
                        <input
                          type="url"
                          className={inputClasses}
                          id="imageUrl"
                          name="imageUrl"
                          defaultValue={product.imageUrl || ''}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="bg-slate-600 px-4 py-3 text-white">
                    <h6 className="text-sm font-semibold">
                      <i className="bi bi-toggle-on mr-2"></i>
                      Product Status
                    </h6>
                  </div>
                  <div className="p-4">
                    <label htmlFor="isActive" className="flex cursor-pointer items-start gap-3">
                      <input
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                        type="checkbox"
                        id="isActive"
                        name="isActive"
                        defaultChecked={product.isActive}
                      />
                      <div>
                        <strong className="block text-sm font-semibold text-slate-900">
                          Product is Active
                        </strong>
                        <small className="text-xs text-slate-500">
                          Inactive products won&apos;t appear in the store
                        </small>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <Link
                    href="/admin/inventory"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <i className="bi bi-arrow-left mr-2"></i>
                    Cancel
                  </Link>
                  <Link
                    href={`/admin/products/update/${product.id}`}
                    className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-indigo-50"
                  >
                    <i className="bi bi-gear mr-2"></i>
                    Full Edit
                  </Link>
                  <button
                    type="submit"
                    className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50"
                  >
                    <i className="bi bi-check-circle mr-2"></i>
                    Update Product
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
              <h6 className="text-sm font-semibold text-slate-800">
                <i className="bi bi-graph-up mr-2"></i>
                Current Stock Status
              </h6>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-lg border border-slate-200 p-3">
                  <h4 className="text-xl font-bold text-berryfy-primary">
                    {product.stockQuantity}
                  </h4>
                  <small className="text-xs text-slate-500">Total Stock</small>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <h4 className="text-xl font-bold text-amber-600">{product.reservedStock}</h4>
                  <small className="text-xs text-slate-500">Reserved</small>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <h4 className="text-xl font-bold text-emerald-600">
                    {product.stockQuantity - product.reservedStock}
                  </h4>
                  <small className="text-xs text-slate-500">Available</small>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <h4 className="text-xl font-bold text-sky-600">{product.lowStockThreshold}</h4>
                  <small className="text-xs text-slate-500">Alert Level</small>
                </div>
              </div>

              {product.stockQuantity <= product.lowStockThreshold && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  <i className="bi bi-exclamation-triangle mr-2"></i>
                  <strong>Low Stock!</strong>
                </div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
              <h6 className="text-sm font-semibold text-slate-800">
                <i className="bi bi-lightning mr-2 text-amber-500"></i>
                Quick Actions
              </h6>
            </div>
            <div className="flex flex-col gap-2.5 p-5">
              <Link
                href={`/admin/inventory/history/${product.id}`}
                className="inline-flex w-full items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-indigo-50"
              >
                <i className="bi bi-clock-history mr-2"></i>
                View Inventory History
              </Link>
              <ModalTrigger
                targetId={`inventoryModal${product.id}`}
                className="inline-flex w-full items-center justify-center rounded-lg border border-emerald-600 bg-white px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
              >
                <i className="bi bi-boxes mr-2"></i>
                Manage Inventory
              </ModalTrigger>
            </div>
          </div>
        </div>
      </div>

      <InventoryManager product={product} inventoryHistory={inventoryHistory || []} />
    </div>
  );
}
