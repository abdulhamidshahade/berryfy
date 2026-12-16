import { notFound } from 'next/navigation';
import Link from 'next/link';
import { deleteProduct, getProduct } from '../../../../../lib/actions/product-actions';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function DeleteProductPage({ params }: PageProps) {
  const { id } = await params;
  const productId = parseInt(id as string);

  if (isNaN(productId)) {
    notFound();
  }

  const product = await getProduct(productId);

  if (!product) {
    notFound();
  }

  const stockBadgeClass =
    product.stockQuantity <= product.lowStockThreshold
      ? 'bg-red-100 text-red-800'
      : product.stockQuantity <= product.lowStockThreshold * 2
        ? 'bg-amber-100 text-amber-800'
        : 'bg-emerald-100 text-emerald-800';

  async function handleDeleteProduct(formData: FormData) {
    'use server';

    await deleteProduct(formData);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <nav aria-label="breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <a
              href="/admin"
              className="inline-flex items-center text-berryfy-primary transition hover:underline"
            >
              <i className="bi bi-house-door mr-1"></i>Admin
            </a>
          </li>
          <li className="text-slate-300">/</li>
          <li>
            <a
              href="/admin/products"
              className="inline-flex items-center text-berryfy-primary transition hover:underline"
            >
              <i className="bi bi-box-seam mr-1"></i>Products
            </a>
          </li>
          <li className="text-slate-300">/</li>
          <li className="inline-flex items-center font-medium text-slate-700" aria-current="page">
            <i className="bi bi-trash mr-1"></i>Delete: {product.name}
          </li>
        </ol>
      </nav>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
        <div className="bg-red-600 px-6 py-4 text-white">
          <h4 className="flex items-center text-lg font-semibold">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            Confirm Product Deletion
          </h4>
        </div>
        <div className="space-y-6 p-6">
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0 text-amber-600"></i>
            <div>
              <strong>Warning:</strong> This action cannot be undone. The product and all its
              associated data will be permanently removed.
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="md:col-span-4">
              {product.imageUrl && (
                <picture>
                  <img
                    src={product.imageUrl}
                    className="mb-3 w-full rounded-lg bg-[url('/api/placeholder/300/200')] bg-cover bg-center object-cover ring-1 ring-slate-200"
                    alt={product.name}
                  />
                </picture>
              )}
            </div>
            <div className="space-y-3 md:col-span-8">
              <h5 className="text-lg font-semibold text-slate-900">{product.name}</h5>
              <p className="text-sm text-slate-500">
                <strong className="text-slate-700">SKU:</strong> {product.sku}
              </p>
              <p className="text-sm text-slate-700">{product.description}</p>

              <div className="grid grid-cols-1 gap-3 pt-1 text-sm sm:grid-cols-2">
                <div>
                  <strong className="text-slate-700">Price:</strong> ${product.price.toFixed(2)}
                </div>
                <div>
                  <strong className="text-slate-700">Stock:</strong>
                  <span
                    className={`ml-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${stockBadgeClass}`}
                  >
                    {product.stockQuantity} units
                  </span>
                </div>
                <div>
                  <strong className="text-slate-700">Reserved:</strong> {product.reservedStock}
                </div>
                <div>
                  <strong className="text-slate-700">Status:</strong>
                  <span
                    className={`ml-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      product.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
            <Link
              href="/admin/products"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <i className="bi bi-x-circle mr-1.5"></i>Cancel
            </Link>
            <Link
              href={`/admin/products/update/${product.id}`}
              className="inline-flex items-center justify-center rounded-lg border border-amber-400 bg-white px-4 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
            >
              <i className="bi bi-pencil-square mr-1.5"></i>Edit Instead
            </Link>
            <form action={handleDeleteProduct} className="inline">
              <input type="hidden" name="id" value={product.id} />
              <input type="hidden" name="productName" value={product.name} />
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                <i className="bi bi-trash mr-1.5"></i>Delete Product
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
