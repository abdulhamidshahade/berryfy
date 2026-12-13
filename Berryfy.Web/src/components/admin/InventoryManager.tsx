import Link from 'next/link';
import { ProductDto } from '../../types/product';
import { InventoryChangeType, InventoryLogDto } from '../../types/inventory';
import {
  addStock,
  quickRestock,
  updateLowStockThreshold,
  releaseReservedStock,
} from '../../lib/actions/inventory-actions';
import { Modal, ModalCloseButton } from '../ui/Modal';

interface InventoryManagerProps {
  product: ProductDto;
  inventoryHistory?: InventoryLogDto[];
}

function getChangeTypeIcon(changeType: InventoryChangeType): string {
  switch (changeType) {
    case InventoryChangeType.Restock:
      return 'bi-arrow-up-circle-fill text-emerald-600';
    case InventoryChangeType.Purchase:
      return 'bi-cart-fill text-berryfy-primary';
    case InventoryChangeType.Return:
      return 'bi-arrow-clockwise text-sky-600';
    case InventoryChangeType.StockAdjustment:
      return 'bi-gear-fill text-amber-500';
    case InventoryChangeType.Damaged:
      return 'bi-exclamation-triangle-fill text-red-600';
    case InventoryChangeType.Reserved:
      return 'bi-lock-fill text-slate-500';
    case InventoryChangeType.ReleaseReservation:
      return 'bi-unlock-fill text-slate-500';
    case InventoryChangeType.InitialStock:
      return 'bi-plus-circle-fill text-berryfy-primary';
    default:
      return 'bi-circle-fill text-slate-400';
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
      className: 'text-slate-500',
    };
  }
}

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25';

export default function InventoryManager({
  product,
  inventoryHistory = [],
}: InventoryManagerProps) {
  const stockBadgeClass =
    product.stockQuantity <= product.lowStockThreshold
      ? product.stockQuantity === 0
        ? 'bg-red-100 text-red-800'
        : 'bg-amber-100 text-amber-800'
      : 'bg-emerald-100 text-emerald-800';

  const availableStock = product.stockQuantity - product.reservedStock;

  return (
    <Modal
      id={`inventoryModal${product.id}`}
      size="xl"
      title={
        <span id={`inventoryModalLabel${product.id}`} className="flex items-center">
          <i className="bi bi-boxes mr-2 text-berryfy-primary"></i>
          Manage Inventory: {product.name}
        </span>
      }
    >
      <div className="max-h-[75vh] space-y-6 overflow-y-auto px-6 py-5">
        {/* Stock Summary Bar */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <strong className="block text-xs font-semibold tracking-wider text-slate-500 uppercase">
                SKU
              </strong>
              <code className="mt-1 inline-block rounded bg-slate-200/70 px-2 py-0.5 text-sm font-mono text-slate-800">
                {product.sku}
              </code>
            </div>
            <div>
              <strong className="block text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Current Stock
              </strong>
              <span
                className={`mt-1 inline-flex items-center rounded-full px-3 py-0.5 text-sm font-semibold ${stockBadgeClass}`}
              >
                {product.stockQuantity}
              </span>
            </div>
            <div>
              <strong className="block text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Available
              </strong>
              <span className="mt-1 inline-flex items-center rounded-full bg-berryfy-primary/15 px-3 py-0.5 text-sm font-semibold text-berryfy-primary">
                {availableStock}
              </span>
            </div>
            <div>
              <strong className="block text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Reserved
              </strong>
              <span className="mt-1 inline-flex items-center rounded-full bg-slate-200 px-3 py-0.5 text-sm font-semibold text-slate-700">
                {product.reservedStock}
              </span>
            </div>
          </div>
        </div>

        {/* Low Stock Warning */}
        {product.stockQuantity <= product.lowStockThreshold && (
          <div
            className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            role="alert"
          >
            <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0 text-amber-600"></i>
            <div>
              <strong>Low Stock Warning!</strong> This product is below the low stock
              threshold of {product.lowStockThreshold} units.
            </div>
          </div>
        )}

        {/* Adjust Stock & Quick Actions */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h6 className="mb-3 text-sm font-semibold text-slate-900">Adjust Stock</h6>
            <form action={addStock} className="space-y-3.5">
              <input type="hidden" name="productId" value={product.id} />

              <div>
                <label
                  htmlFor={`adjustmentType${product.id}`}
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Adjustment Type
                </label>
                <select
                  className={inputClass}
                  id={`adjustmentType${product.id}`}
                  name="adjustmentType"
                  required
                >
                  <option value="">Select adjustment type</option>
                  <option value={InventoryChangeType.Restock}>Restock</option>
                  <option value={InventoryChangeType.StockAdjustment}>
                    Manual Adjustment
                  </option>
                  <option value={InventoryChangeType.Damaged}>Damaged/Lost</option>
                  <option value={InventoryChangeType.Return}>Return</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor={`quantity${product.id}`}
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Quantity
                </label>
                <input
                  type="number"
                  className={inputClass}
                  id={`quantity${product.id}`}
                  name="quantity"
                  min="1"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor={`notes${product.id}`}
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Notes
                </label>
                <textarea
                  className={inputClass}
                  id={`notes${product.id}`}
                  name="notes"
                  rows={3}
                  placeholder="Optional notes about this adjustment"
                ></textarea>
              </div>

              <button
                type="submit"
                className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
              >
                <i className="bi bi-plus-circle mr-2"></i>
                Apply Adjustment
              </button>
            </form>
          </div>

          <div>
            <h6 className="mb-3 text-sm font-semibold text-slate-900">Quick Actions</h6>
            <div className="grid grid-cols-1 gap-2.5">
              <form action={quickRestock}>
                <input type="hidden" name="productId" value={product.id} />
                <input
                  type="hidden"
                  name="quantity"
                  value={product.lowStockThreshold * 2}
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                >
                  <i className="bi bi-arrow-up-circle mr-2"></i>
                  Restock to {product.lowStockThreshold * 2} units
                </button>
              </form>

              <form action={updateLowStockThreshold}>
                <input type="hidden" name="productId" value={product.id} />
                <input
                  type="hidden"
                  name="lowStockThreshold"
                  value={Math.max(1, Math.floor(product.stockQuantity * 0.2))}
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-600 hover:text-white"
                >
                  <i className="bi bi-gear mr-2"></i>
                  Update Low Stock Alert
                </button>
              </form>

              <form action={releaseReservedStock}>
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="quantity" value={product.reservedStock} />
                <input type="hidden" name="referenceId" value="0" />
                <input type="hidden" name="referenceType" value="manual" />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={product.reservedStock === 0}
                >
                  <i className="bi bi-unlock mr-2"></i>
                  Release Reserved Stock ({product.reservedStock})
                </button>
              </form>

              <Link
                href={`/admin/products/update/${product.id}`}
                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <i className="bi bi-pencil-square mr-2"></i>
                Edit Product Details
              </Link>

              <Link
                href={`/admin/inventory/history/${product.id}`}
                className="inline-flex w-full items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
              >
                <i className="bi bi-clock-history mr-2"></i>
                View Full History
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Inventory Activity */}
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h6 className="flex items-center text-sm font-semibold text-slate-900">
              <i className="bi bi-clock-history mr-2 text-slate-500"></i>
              Recent Inventory Activity
            </h6>
          </div>
          <div className="p-4">
            {inventoryHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    <tr>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Change</th>
                      <th className="px-3 py-2">Stock After</th>
                      <th className="px-3 py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {inventoryHistory.map((log) => {
                      const quantityChange = formatQuantityChange(log.quantityChanged);
                      return (
                        <tr key={log.id} className="transition hover:bg-slate-50/80">
                          <td className="px-3 py-2 text-xs text-slate-600">
                            {new Date(log.createdAt).toLocaleDateString()}
                            <br />
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <i
                                className={`bi ${getChangeTypeIcon(log.changeType)} text-xs`}
                              ></i>
                              <span className="text-xs text-slate-700">
                                {getChangeTypeName(log.changeType)}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <span className={quantityChange.className}>
                              {quantityChange.text}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-semibold text-slate-900">
                            {log.currentStockQuantity}
                          </td>
                          <td className="px-3 py-2 text-xs text-slate-500">
                            {log.notes
                              ? log.notes.substring(0, 50) +
                                (log.notes.length > 50 ? '...' : '')
                              : '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center">
                <i className="bi bi-clock-history text-3xl text-slate-300"></i>
                <p className="mt-2 text-sm font-medium text-slate-600">
                  No inventory activity yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Inventory transactions will appear here once you make stock adjustments.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end border-t border-slate-200 px-6 py-4">
        <ModalCloseButton className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
          Close
        </ModalCloseButton>
      </div>
    </Modal>
  );
}
