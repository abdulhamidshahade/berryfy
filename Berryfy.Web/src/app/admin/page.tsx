import { unstable_rethrow } from 'next/navigation';
import Link from 'next/link';
import { getProducts } from '../../lib/actions/product-actions';
import { IOrderService } from '../../lib/services/order/interface';
import { OrderService } from '../../lib/services/order/service';
import { getStatusColor, getStatusText } from './orders/page';
import { OrderStatus } from '../../types/order';
import { IUserService } from '../../lib/services/user/interface';
import { UserService } from '../../lib/services/user/service';
import SalesOverview from '../../components/admin/SalesOverview';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  try {
    return await loadAdminDashboard();
  } catch (error) {
    unstable_rethrow(error);
    console.error('Error loading admin dashboard:', error);
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <i className="bi bi-exclamation-triangle mb-3 block text-5xl text-red-500"></i>
        <h2 className="text-2xl font-bold text-slate-900">Error Loading Dashboard</h2>
        <p className="mt-2 text-sm text-slate-500">
          {error instanceof Error ? error.message : 'An unexpected error occurred'}
        </p>
        <Link
          href="/admin"
          className="btn-berryfy mt-5 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
        >
          <i className="bi bi-arrow-clockwise mr-2"></i>
          Reload Dashboard
        </Link>
      </div>
    );
  }
}

async function loadAdminDashboard() {
  const products = await getProducts();

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.isActive).length;
  const lowStockProducts = products.filter(
    (p) => p.stockQuantity <= p.lowStockThreshold
  ).length;
  const outOfStockProducts = products.filter(
    (p) => p.stockQuantity <= p.reservedStock
  ).length;

  const orderService: IOrderService = new OrderService();
  const orders = await orderService.getAllOrders();

  const userService: IUserService = new UserService();
  const users = await userService.getAll();

  const compLetedOrders = orders.filter(
    (o) =>
      o.isPaid &&
      o.status !== OrderStatus.Refunded &&
      o.status !== OrderStatus.Cancelled
  );
  const totalSales = compLetedOrders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here&apos;s what&apos;s happening in your store.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <span className="block text-xs text-slate-500">Last updated</span>
          <strong className="text-sm font-semibold text-slate-800">
            {new Date().toLocaleString()}
          </strong>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="berryfy-gradient rounded-xl p-5 text-white shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-2xl font-bold">${totalSales.toFixed(2)}</h4>
              <p className="mt-0.5 text-xs text-white/80">Recent Paid Order Totals</p>
            </div>
            <i className="bi bi-currency-dollar text-4xl text-white/75"></i>
          </div>
          <div className="mt-3 text-xs text-white/80">
            <i className="bi bi-arrow-up mr-1"></i>
            From the latest {orders.length} orders
          </div>
        </div>

        <div className="rounded-xl bg-emerald-600 p-5 text-white shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-2xl font-bold">{orders.length}</h4>
              <p className="mt-0.5 text-xs text-white/80">Recent Orders</p>
            </div>
            <i className="bi bi-receipt text-4xl text-white/75"></i>
          </div>
          <div className="mt-3 text-xs text-white/80">
            <i className="bi bi-arrow-up mr-1"></i>
            Latest 50 orders
          </div>
        </div>

        <div className="rounded-xl bg-sky-600 p-5 text-white shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-2xl font-bold">{totalProducts}</h4>
              <p className="mt-0.5 text-xs text-white/80">Total Products</p>
            </div>
            <i className="bi bi-box text-4xl text-white/75"></i>
          </div>
          <div className="mt-3 text-xs text-white/80">{activeProducts} active products</div>
        </div>

        <div className="rounded-xl bg-amber-500 p-5 text-white shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-2xl font-bold">{users.length}</h4>
              <p className="mt-0.5 text-xs text-white/85">Total Customers</p>
            </div>
            <i className="bi bi-people text-4xl text-white/80"></i>
          </div>
          <div className="mt-3 text-xs text-white/85">
            <i className="bi bi-arrow-up mr-1"></i>
            Registered accounts
          </div>
        </div>
      </div>

      {/* Inventory Alerts & Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="flex items-center text-base font-semibold text-slate-900">
              <i className="bi bi-exclamation-triangle mr-2 text-amber-500"></i>
              Inventory Alerts
            </h5>
          </div>
          <div className="p-5">
            {lowStockProducts > 0 || outOfStockProducts > 0 ? (
              <div className="space-y-3">
                {outOfStockProducts > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <div>
                      <i className="bi bi-x-circle mr-2"></i>
                      <strong>{outOfStockProducts}</strong> products are out of stock
                    </div>
                    <Link
                      href="/admin/inventory"
                      className="inline-flex items-center rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 transition hover:bg-red-100"
                    >
                      View All
                    </Link>
                  </div>
                )}
                {lowStockProducts > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    <div>
                      <i className="bi bi-exclamation-triangle mr-2"></i>
                      <strong>{lowStockProducts}</strong> products are low in stock
                    </div>
                    <Link
                      href="/admin/inventory"
                      className="inline-flex items-center rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100"
                    >
                      Manage
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-6 text-center text-emerald-600">
                <i className="bi bi-check-circle mb-2 block text-3xl"></i>
                <p className="text-sm font-medium">All products are in good stock!</p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="flex items-center text-base font-semibold text-slate-900">
              <i className="bi bi-lightning mr-2 text-berryfy-primary"></i>
              Quick Actions
            </h5>
          </div>
          <div className="grid grid-cols-1 gap-2.5 p-5">
            <Link
              href="/admin/products/create"
              className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
            >
              <i className="bi bi-plus-circle mr-2"></i>
              Add New Product
            </Link>
            <Link
              href="/admin/coupons/create"
              className="inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
            >
              <i className="bi bi-tag mr-2"></i>
              Create Coupon
            </Link>
            <Link
              href="/admin/orders"
              className="inline-flex items-center justify-center rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-600 hover:text-white"
            >
              <i className="bi bi-receipt mr-2"></i>
              View Orders
            </Link>
            <Link
              href="/admin/reports"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <i className="bi bi-file-earmark-text mr-2"></i>
              Generate Report
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Orders & Sales Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">Recent Orders</h5>
            <Link
              href="/admin/orders"
              className="inline-flex items-center rounded-lg border border-berryfy-primary/40 px-3 py-1 text-xs font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
            >
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {order.referenceNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{order.userId}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      ${order.total.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium text-white ${getStatusColor(order.status)}`}
                      >
                        {getStatusText(order.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">Sales Overview</h5>
          </div>
          <div className="p-5">
            <SalesOverview orders={orders} />
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h5 className="flex items-center text-base font-semibold text-slate-900">
            <i className="bi bi-gear mr-2 text-emerald-600"></i>
            System Status
          </h5>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <i className="bi bi-check-circle text-2xl text-emerald-600"></i>
            <div>
              <strong className="block text-sm font-semibold text-slate-900">Database</strong>
              <span className="text-xs text-slate-500">Connected</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <i className="bi bi-check-circle text-2xl text-emerald-600"></i>
            <div>
              <strong className="block text-sm font-semibold text-slate-900">API Services</strong>
              <span className="text-xs text-slate-500">Online</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <i className="bi bi-check-circle text-2xl text-emerald-600"></i>
            <div>
              <strong className="block text-sm font-semibold text-slate-900">Cache</strong>
              <span className="text-xs text-slate-500">Operational</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <i className="bi bi-check-circle text-2xl text-emerald-600"></i>
            <div>
              <strong className="block text-sm font-semibold text-slate-900">Storage</strong>
              <span className="text-xs text-slate-500">Available</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
