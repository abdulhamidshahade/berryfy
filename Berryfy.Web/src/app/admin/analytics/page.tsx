import Link from 'next/link';
import { getProducts } from '../../../lib/actions/product-actions';
import { getCategories } from '../../../lib/actions/category-actions';
import { OrderService } from '../../../lib/services/order/service';
import { UserService } from '../../../lib/services/user/service';
import { OrderStatus } from '../../../types/order';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import SalesOverview from '../../../components/admin/SalesOverview';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const orderService = new OrderService();
  const userService = new UserService();

  const [products, categories, orders, users] = await Promise.all([
    getProducts().catch(() => []),
    getCategories().catch(() => []),
    orderService.getAllOrders(1, 200).catch(() => []),
    userService.getAll().catch(() => []),
  ]);

  const paidOrders = orders.filter(
    (o) =>
      o.isPaid &&
      o.status !== OrderStatus.Cancelled &&
      o.status !== OrderStatus.Refunded
  );
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue = paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;
  const conversionRate = orders.length > 0 ? (paidOrders.length / orders.length) * 100 : 0;

  const statusBreakdown = [
    {
      label: 'Pending',
      count: orders.filter((o) => o.status === OrderStatus.Pending).length,
      barClass: 'bg-amber-500',
    },
    {
      label: 'Processing',
      count: orders.filter((o) => o.status === OrderStatus.Processing).length,
      barClass: 'bg-sky-500',
    },
    {
      label: 'Shipped',
      count: orders.filter((o) => o.status === OrderStatus.Shipped).length,
      barClass: 'bg-berryfy-primary',
    },
    {
      label: 'Delivered / Completed',
      count: orders.filter(
        (o) =>
          o.status === OrderStatus.Delivered || o.status === OrderStatus.Completed
      ).length,
      barClass: 'bg-emerald-500',
    },
    {
      label: 'Cancelled / Refunded',
      count: orders.filter(
        (o) =>
          o.status === OrderStatus.Cancelled || o.status === OrderStatus.Refunded
      ).length,
      barClass: 'bg-red-500',
    },
  ];

  return (
    <div className="space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-graph-up-arrow mr-2 text-berryfy-primary"></i>
            Store Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time revenue, order conversion, and catalog performance metrics
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/reports"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-file-earmark-bar-graph mr-2"></i>
            View Reports
          </Link>
          <Link
            href="/admin/orders"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-receipt mr-2"></i>
            Manage Orders
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Total Revenue
          </div>
          <h3 className="mt-2 text-2xl font-bold text-berryfy-primary">
            {formatCurrency(totalRevenue)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{paidOrders.length} paid orders</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Average Order Value
          </div>
          <h3 className="mt-2 text-2xl font-bold text-emerald-600">
            {formatCurrency(avgOrderValue)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Across completed checkouts</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Payment Conversion
          </div>
          <h3 className="mt-2 text-2xl font-bold text-sky-600">
            {conversionRate.toFixed(1)}%
          </h3>
          <p className="mt-1 text-xs text-slate-500">{orders.length} total orders placed</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Active Catalog
          </div>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {products.filter((p) => p.isActive).length} / {products.length}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {categories.length} categories, {users.length} users
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">
              Revenue &amp; Sales Trend
            </h5>
          </div>
          <div className="p-5">
            <SalesOverview orders={orders} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-5">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">
              Order Pipeline Breakdown
            </h5>
          </div>
          <div className="space-y-4 p-5">
            {statusBreakdown.map((item) => {
              const pct =
                orders.length > 0 ? Math.round((item.count / orders.length) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <span className="text-slate-500">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${item.barClass}`}
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Analytics | Admin Dashboard | Berryfy',
  description: 'Store revenue, conversion, and catalog analytics for Berryfy.',
};
