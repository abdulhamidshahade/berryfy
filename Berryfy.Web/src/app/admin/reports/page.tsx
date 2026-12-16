import Link from 'next/link';
import { getProducts } from '../../../lib/actions/product-actions';
import { OrderService } from '../../../lib/services/order/service';
import { UserService } from '../../../lib/services/user/service';
import { OrderStatus } from '../../../types/order';
import { formatCurrency } from '../../../lib/utils/formatCurrency';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const orderService = new OrderService();
  const userService = new UserService();

  const [products, orders, users] = await Promise.all([
    getProducts().catch(() => []),
    orderService.getAllOrders(1, 200).catch(() => []),
    userService.getAll().catch(() => []),
  ]);

  const paidOrders = orders.filter((o) => o.isPaid);
  const totalSales = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const totalDiscounts = orders.reduce((sum, o) => sum + (o.discountTotal || 0), 0);
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + p.price * p.stockQuantity,
    0
  );
  const lowStockCount = products.filter(
    (p) => p.stockQuantity <= p.lowStockThreshold
  ).length;

  return (
    <div className="space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-file-earmark-spreadsheet mr-2 text-berryfy-primary"></i>
            Store Reports &amp; Exports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Generate and download operational reports for orders, customers, wishlists, and inventory
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {/* Orders Report */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-berryfy-primary/10 text-berryfy-primary">
                <i className="bi bi-receipt text-2xl"></i>
              </div>
              <div>
                <h5 className="text-base font-semibold text-slate-900">Orders Report</h5>
                <p className="text-xs text-slate-500">
                  {orders.length} orders ({formatCurrency(totalSales)} paid)
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Full order history including customer details, payment status, discounts (
              {formatCurrency(totalDiscounts)}), and totals.
            </p>
          </div>
          <div className="mt-4 flex gap-2">
            <a
              href="/admin/orders/export?format=csv"
              className="btn-berryfy inline-flex flex-1 items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium text-white transition"
            >
              <i className="bi bi-download mr-1.5"></i>CSV
            </a>
            <a
              href="/admin/orders/export?format=json"
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <i className="bi bi-filetype-json mr-1.5"></i>JSON
            </a>
          </div>
        </div>

        {/* Customers Report */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <i className="bi bi-people text-2xl"></i>
              </div>
              <div>
                <h5 className="text-base font-semibold text-slate-900">Customers Report</h5>
                <p className="text-xs text-slate-500">{users.length} registered accounts</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Customer directory with verification status, lockout status, and account details.
            </p>
          </div>
          <div className="mt-4 flex gap-2">
            <a
              href="/admin/customers/export"
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
            >
              <i className="bi bi-download mr-1.5"></i>Export CSV
            </a>
            <Link
              href="/admin/customers"
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              View
            </Link>
          </div>
        </div>

        {/* Inventory Summary */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <i className="bi bi-boxes text-2xl"></i>
              </div>
              <div>
                <h5 className="text-base font-semibold text-slate-900">Inventory Summary</h5>
                <p className="text-xs text-slate-500">
                  {formatCurrency(totalInventoryValue)} stock value
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              {products.length} total SKUs tracked, with {lowStockCount} low-stock alerts requiring
              attention.
            </p>
          </div>
          <div className="mt-4 flex gap-2">
            <Link
              href="/admin/inventory"
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-medium text-slate-900 transition hover:bg-amber-500"
            >
              <i className="bi bi-box-seam mr-1.5"></i>Manage Stock
            </Link>
            <Link
              href="/admin/inventory/logs"
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Logs
            </Link>
          </div>
        </div>

        {/* Wishlists Export */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <i className="bi bi-heart text-2xl"></i>
              </div>
              <div>
                <h5 className="text-base font-semibold text-slate-900">Wishlists Export</h5>
                <p className="text-xs text-slate-500">Customer saved items</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Export all customer wishlists, item counts, and total saved value in CSV or JSON
              format.
            </p>
          </div>
          <div className="mt-4 flex gap-2">
            <a
              href="/admin/wishlists/export?format=csv"
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700"
            >
              <i className="bi bi-download mr-1.5"></i>CSV
            </a>
            <a
              href="/admin/wishlists/export?format=json"
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              JSON
            </a>
          </div>
        </div>
      </div>

      {/* Financial Summary Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h5 className="text-base font-semibold text-slate-900">Recent Financial Summary</h5>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3">Metric</th>
                <th className="px-5 py-3">Count</th>
                <th className="px-5 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="transition hover:bg-slate-50/80">
                <td className="px-5 py-3.5 text-slate-800">Paid Orders</td>
                <td className="px-5 py-3.5 text-slate-600">{paidOrders.length}</td>
                <td className="px-5 py-3.5 font-semibold text-emerald-600">
                  {formatCurrency(totalSales)}
                </td>
              </tr>
              <tr className="transition hover:bg-slate-50/80">
                <td className="px-5 py-3.5 text-slate-800">Pending Orders</td>
                <td className="px-5 py-3.5 text-slate-600">
                  {orders.filter((o) => o.status === OrderStatus.Pending).length}
                </td>
                <td className="px-5 py-3.5 text-slate-800">
                  {formatCurrency(
                    orders
                      .filter((o) => o.status === OrderStatus.Pending)
                      .reduce((s, o) => s + o.total, 0)
                  )}
                </td>
              </tr>
              <tr className="transition hover:bg-slate-50/80">
                <td className="px-5 py-3.5 text-slate-800">Total Discounts Applied</td>
                <td className="px-5 py-3.5 text-slate-600">
                  {orders.filter((o) => o.discountTotal > 0).length}
                </td>
                <td className="px-5 py-3.5 text-red-600">-{formatCurrency(totalDiscounts)}</td>
              </tr>
              <tr className="transition hover:bg-slate-50/80">
                <td className="px-5 py-3.5 text-slate-800">Total Inventory Valuation</td>
                <td className="px-5 py-3.5 text-slate-600">
                  {products.reduce((s, p) => s + p.stockQuantity, 0)} units
                </td>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  {formatCurrency(totalInventoryValue)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Reports | Admin Dashboard | Berryfy',
  description: 'Operational reports and data exports for Berryfy.',
};
