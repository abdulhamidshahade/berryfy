import { unstable_rethrow, notFound } from 'next/navigation';
import Link from 'next/link';
import { getProduct } from '../../../../../lib/actions/product-actions';
import { getInventoryHistory } from '../../../../../lib/actions/inventory-actions';
import { InventoryChangeType } from '../../../../../types/inventory';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

function getChangeTypeIcon(changeType: InventoryChangeType): string {
  switch (changeType) {
    case InventoryChangeType.Restock:
      return 'bi bi-arrow-up-circle-fill text-emerald-600';
    case InventoryChangeType.Purchase:
      return 'bi bi-cart-fill text-berryfy-primary';
    case InventoryChangeType.Return:
      return 'bi bi-arrow-clockwise text-sky-600';
    case InventoryChangeType.StockAdjustment:
      return 'bi bi-gear-fill text-amber-500';
    case InventoryChangeType.Damaged:
      return 'bi bi-exclamation-triangle-fill text-red-600';
    case InventoryChangeType.Reserved:
      return 'bi bi-lock-fill text-slate-500';
    case InventoryChangeType.ReleaseReservation:
      return 'bi bi-unlock-fill text-slate-500';
    case InventoryChangeType.InitialStock:
      return 'bi bi-plus-circle-fill text-berryfy-primary';
    default:
      return 'bi bi-circle-fill text-slate-400';
  }
}

function getChangeTypeName(changeType: InventoryChangeType): string {
  switch (changeType) {
    case InventoryChangeType.Restock:
      return 'Restock';
    case InventoryChangeType.Purchase:
      return 'Purchase/Sale';
    case InventoryChangeType.Return:
      return 'Return';
    case InventoryChangeType.StockAdjustment:
      return 'Manual Adjustment';
    case InventoryChangeType.Damaged:
      return 'Damaged/Lost';
    case InventoryChangeType.Reserved:
      return 'Reserved';
    case InventoryChangeType.ReleaseReservation:
      return 'Released Reservation';
    case InventoryChangeType.InitialStock:
      return 'Initial Stock';
    default:
      return 'Unknown';
  }
}

function formatQuantityChange(quantity: number): { text: string; className: string } {
  if (quantity > 0) {
    return {
      text: `+${quantity}`,
      className: 'font-bold text-emerald-600',
    };
  } else if (quantity < 0) {
    return {
      text: `${quantity}`,
      className: 'font-bold text-red-600',
    };
  } else {
    return {
      text: '0',
      className: 'text-slate-400',
    };
  }
}

export default async function InventoryHistoryPage({ params }: PageProps) {
  try {
    return await loadInventoryHistoryPage({ params });
  } catch (error) {
    unstable_rethrow(error);
    console.error('Error loading inventory history:', error);
    return (
      <div className="w-full">
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <i className="bi bi-exclamation-triangle mr-2"></i>
          <strong>Error!</strong> Unable to load inventory history. Please try again later.
        </div>
      </div>
    );
  }
}

async function loadInventoryHistoryPage({ params }: PageProps) {
  const resolvedSearchParams = await params;
  const productId = parseInt(resolvedSearchParams.id);

  if (isNaN(productId)) {
    notFound();
  }

  const [product, history] = await Promise.all([
    getProduct(productId),
    getInventoryHistory(productId, 100),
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
            <i className="bi bi-clock-history mr-1"></i>History: {product.name}
          </li>
        </ol>
      </nav>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="berryfy-gradient flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-white">
          <h4 className="text-lg font-semibold">
            <i className="bi bi-clock-history mr-2"></i>
            Inventory History: {product.name}
          </h4>
          <Link
            href={`/admin/products/update/${product.id}`}
            className="inline-flex items-center rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs transition hover:bg-slate-100"
          >
            <i className="bi bi-pencil-square mr-1.5"></i>
            Edit Product
          </Link>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="md:col-span-2">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="max-h-24 w-full rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-24 w-full items-center justify-center rounded-lg bg-slate-100">
                  <i className="bi bi-image text-3xl text-slate-400"></i>
                </div>
              )}
            </div>
            <div className="md:col-span-10">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    SKU
                  </div>
                  <code className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800">
                    {product.sku}
                  </code>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Current Stock
                  </div>
                  <span className="mt-1 inline-flex items-center rounded-full bg-indigo-100 px-3 py-0.5 text-sm font-semibold text-indigo-800">
                    {product.stockQuantity}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Reserved
                  </div>
                  <span className="mt-1 inline-flex items-center rounded-full bg-slate-200 px-3 py-0.5 text-sm font-semibold text-slate-700">
                    {product.reservedStock}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Available
                  </div>
                  <span className="mt-1 inline-flex items-center rounded-full bg-emerald-100 px-3 py-0.5 text-sm font-semibold text-emerald-800">
                    {product.stockQuantity - product.reservedStock}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h5 className="text-base font-semibold text-slate-800">
            <i className="bi bi-list-ul mr-2"></i>
            Transaction History
          </h5>
        </div>
        <div className="p-5">
          {history && history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-800 text-xs font-semibold uppercase tracking-wider text-white">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Quantity Change</th>
                    <th className="px-4 py-3">Stock After</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {history.map((log) => {
                    const quantityChange = formatQuantityChange(log.quantityChanged);
                    return (
                      <tr key={log.id} className="odd:bg-white even:bg-slate-50/60 hover:bg-slate-100/70">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">
                            {new Date(log.createdAt).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-slate-500">
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <i className={`${getChangeTypeIcon(log.changeType)} mr-2`}></i>
                            <span className="text-slate-800">{getChangeTypeName(log.changeType)}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={quantityChange.className}>{quantityChange.text}</span>
                        </td>
                        <td className="px-4 py-3">
                          <strong className="font-semibold text-slate-900">
                            {log.currentStockQuantity}
                          </strong>
                        </td>
                        <td className="px-4 py-3">
                          {log.referenceType && log.referenceId > 0 ? (
                            <div>
                              <div className="text-xs text-slate-500">{log.referenceType}</div>
                              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                                #{log.referenceId}
                              </code>
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {log.notes ? (
                            <span className="text-slate-600">{log.notes}</span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center">
              <i className="bi bi-clock-history text-5xl text-slate-300"></i>
              <h5 className="mt-3 text-base font-semibold text-slate-600">
                No inventory history found
              </h5>
              <p className="mt-1 mb-5 text-sm text-slate-500">
                Inventory transactions will appear here once stock changes are made.
              </p>
              <Link
                href="/admin/inventory"
                className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
              >
                <i className="bi bi-arrow-left mr-2"></i>
                Back to Inventory
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
