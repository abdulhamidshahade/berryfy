import { unstable_rethrow } from 'next/navigation';
import Link from 'next/link';
import { getProducts } from '../../../lib/actions/product-actions';
import { getInventoryHistory } from '../../../lib/actions/inventory-actions';
import InventoryManager from '../../../components/admin/InventoryManager';
import { ModalTrigger } from '@/components/ui/Modal';
import { InventoryLogDto } from '../../../types/inventory';

export const dynamic = 'force-dynamic';

interface ProductWithHistory {
  product: any;
  inventoryHistory: InventoryLogDto[];
}

export default async function AdminInventoryPage() {
  try {
    return await loadAdminInventoryPage();
  } catch (error) {
    unstable_rethrow(error);
    console.error('Error loading inventory page:', error);
    return (
      <div className="w-full">
        <div className="py-16 text-center">
          <i className="bi bi-exclamation-triangle mb-4 block text-5xl text-red-500"></i>
          <h2 className="text-2xl font-bold text-slate-900">Error Loading Inventory</h2>
          <p className="mt-2 mb-6 text-sm text-slate-500">
            {error instanceof Error ? error.message : 'An unexpected error occurred'}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <i className="bi bi-arrow-left mr-2"></i>
              Back to Dashboard
            </Link>
            <Link
              href="/admin/inventory"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
            >
              <i className="bi bi-arrow-clockwise mr-2"></i>
              Try Again
            </Link>
          </div>
        </div>
      </div>
    );
  }
}

async function loadAdminInventoryPage() {
  const products = await getProducts();

  const productsWithHistory: ProductWithHistory[] = await Promise.all(
    products.map(async (product) => {
      try {
        const inventoryHistory = await getInventoryHistory(product.id, 10);
        return { product, inventoryHistory: inventoryHistory || [] };
      } catch (error) {
        console.error(`Error fetching history for product ${product.id}:`, error);
        return { product, inventoryHistory: [] };
      }
    })
  );

  const lowStockProducts = products.filter((p) => p.stockQuantity <= p.lowStockThreshold);
  const outOfStockProducts = products.filter((p) => p.stockQuantity <= p.reservedStock);
  const totalStockValue = products.reduce((sum, p) => sum + p.stockQuantity * p.price, 0);
  const totalReservedStock = products.reduce((sum, p) => sum + p.reservedStock, 0);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory Management</h1>
          <p className="mt-1 text-sm text-slate-500">Monitor and manage your product inventory</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/inventory/adjustments"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-indigo-50"
          >
            <i className="bi bi-arrow-up-down mr-2"></i>
            Stock Adjustments
          </Link>
          <Link
            href="/admin/inventory/logs"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <i className="bi bi-list-ul mr-2"></i>
            View Logs
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        <div className="rounded-xl border border-indigo-200 bg-white p-5 text-center shadow-sm">
          <h4 className="text-2xl font-bold text-berryfy-primary">
            {products.reduce((sum, p) => sum + p.stockQuantity, 0)}
          </h4>
          <small className="text-xs font-medium text-slate-500">Total Units</small>
        </div>
        <div className="rounded-xl border border-amber-200 bg-white p-5 text-center shadow-sm">
          <h4 className="text-2xl font-bold text-amber-600">{totalReservedStock}</h4>
          <small className="text-xs font-medium text-slate-500">Reserved Stock</small>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-5 text-center shadow-sm">
          <h4 className="text-2xl font-bold text-emerald-600">${totalStockValue.toFixed(0)}</h4>
          <small className="text-xs font-medium text-slate-500">Stock Value</small>
        </div>
        <div className="rounded-xl border border-red-200 bg-white p-5 text-center shadow-sm">
          <h4 className="text-2xl font-bold text-red-600">{lowStockProducts.length}</h4>
          <small className="text-xs font-medium text-slate-500">Low Stock Alerts</small>
        </div>
      </div>

      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <div className="overflow-hidden rounded-xl border border-amber-300 bg-white shadow-sm">
          <div className="border-b border-amber-200 bg-amber-50 px-5 py-3.5">
            <h5 className="text-base font-semibold text-amber-800">
              <i className="bi bi-exclamation-triangle mr-2"></i>
              Inventory Alerts
            </h5>
          </div>
          <div className="space-y-3 p-5">
            {outOfStockProducts.length > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                <strong>{outOfStockProducts.length}</strong> products are completely out of stock!
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {outOfStockProducts.slice(0, 3).map((product) => (
                    <span
                      key={product.id}
                      className="inline-flex items-center rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-medium text-white"
                    >
                      {product.name}
                    </span>
                  ))}
                  {outOfStockProducts.length > 3 && (
                    <span className="text-xs text-slate-600">
                      and {outOfStockProducts.length - 3} more...
                    </span>
                  )}
                </div>
              </div>
            )}
            {lowStockProducts.length > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <strong>{lowStockProducts.length}</strong> products are running low on stock.
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {lowStockProducts.slice(0, 5).map((product) => (
                    <span
                      key={product.id}
                      className="inline-flex items-center rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-950"
                    >
                      {product.name} ({product.stockQuantity - product.reservedStock} left)
                    </span>
                  ))}
                  {lowStockProducts.length > 5 && (
                    <span className="text-xs text-slate-600">
                      and {lowStockProducts.length - 5} more...
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5 sm:items-center">
          <h5 className="text-base font-semibold text-slate-800">Product Inventory</h5>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex w-72 max-w-full">
              <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-100 px-3 text-slate-500">
                <i className="bi bi-search text-sm"></i>
              </span>
              <input
                type="text"
                className="block w-full rounded-r-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                placeholder="Search products..."
              />
            </div>
            <select className="w-36 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25">
              <option value="">All Status</option>
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Total Stock</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Reserved</th>
                <th className="px-4 py-3">Value</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.map((product) => {
                const availableStock = product.stockQuantity - product.reservedStock;
                const stockBadgeClass =
                  product.stockQuantity <= product.lowStockThreshold
                    ? 'bg-red-100 text-red-800'
                    : product.stockQuantity <= product.lowStockThreshold * 2
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-100 text-emerald-800';

                return (
                  <tr key={product.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="mr-3 h-10 w-10 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                            <i className="bi bi-image text-slate-400"></i>
                          </div>
                        )}
                        <div>
                          <strong className="font-semibold text-slate-900">{product.name}</strong>
                          <div className="text-xs text-slate-500">${product.price.toFixed(2)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                        {product.sku}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <strong className="font-semibold text-slate-900">{product.stockQuantity}</strong>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${stockBadgeClass}`}
                      >
                        {availableStock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {product.reservedStock > 0 ? (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                          {product.reservedStock}
                        </span>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <strong className="font-semibold text-slate-900">
                        ${(product.stockQuantity * product.price).toFixed(2)}
                      </strong>
                    </td>
                    <td className="px-4 py-3">
                      {availableStock <= 0 ? (
                        <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                          Out of Stock
                        </span>
                      ) : product.stockQuantity <= product.lowStockThreshold ? (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1">
                        <ModalTrigger
                          targetId={`inventoryModal${product.id}`}
                          className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-2 py-1.5 text-xs text-berryfy-primary transition hover:bg-indigo-50"
                          title="Manage Inventory"
                        >
                          <i className="bi bi-boxes"></i>
                        </ModalTrigger>
                        <Link
                          href={`/admin/inventory/edit/${product.id}`}
                          className="inline-flex items-center justify-center rounded-lg border border-amber-300 bg-white px-2 py-1.5 text-xs text-amber-700 transition hover:bg-amber-50"
                          title="Edit Inventory"
                        >
                          <i className="bi bi-pencil-square"></i>
                        </Link>
                        <Link
                          href={`/admin/products/update/${product.id}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-600 transition hover:bg-slate-100"
                          title="Edit Product"
                        >
                          <i className="bi bi-pencil"></i>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h6 className="text-sm font-semibold text-slate-800">
            <i className="bi bi-lightning mr-2 text-amber-500"></i>
            Quick Actions
          </h6>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
            <button
              type="button"
              className="inline-flex w-full items-center justify-center rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
            >
              <i className="bi bi-plus-circle mr-2"></i>
              Bulk Restock
            </button>
            <button
              type="button"
              className="inline-flex w-full items-center justify-center rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
            >
              <i className="bi bi-exclamation-triangle mr-2"></i>
              Update Low Stock Alerts
            </button>
            <button
              type="button"
              className="inline-flex w-full items-center justify-center rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-50"
            >
              <i className="bi bi-download mr-2"></i>
              Export Inventory Report
            </button>
            <button
              type="button"
              className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <i className="bi bi-arrow-clockwise mr-2"></i>
              Refresh All Stock
            </button>
          </div>
        </div>
      </div>

      {productsWithHistory.map(({ product, inventoryHistory }) => (
        <InventoryManager
          key={product.id}
          product={product}
          inventoryHistory={inventoryHistory}
        />
      ))}
    </div>
  );
}
