import Link from 'next/link';
import { OrderService } from '../../../lib/services/order/service';
import { UserService } from '../../../lib/services/user/service';
import { getProducts } from '../../../lib/actions/product-actions';

export const dynamic = 'force-dynamic';

export default async function TrafficPage() {
  const orderService = new OrderService();
  const userService = new UserService();

  const [orders, users, products] = await Promise.all([
    orderService.getAllOrders(1, 100).catch(() => []),
    userService.getAll().catch(() => []),
    getProducts().catch(() => []),
  ]);

  const verifiedUsers = users.filter((u) => u.emailConfirmed);
  const reservedUnits = products.reduce((sum, p) => sum + p.reservedStock, 0);
  const activeCartsEstimate = products.filter((p) => p.reservedStock > 0).length;

  return (
    <div className="space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-activity mr-2 text-berryfy-primary"></i>
            Store Activity &amp; Traffic Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live platform activity across user registrations, active cart reservations, and checkout flow
          </p>
        </div>
        <Link
          href="/admin/analytics"
          className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
        >
          <i className="bi bi-graph-up mr-2"></i>
          View Revenue Analytics
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Registered Users
          </div>
          <h3 className="mt-2 text-2xl font-bold text-berryfy-primary">{users.length}</h3>
          <p className="mt-1 text-xs text-slate-500">
            {verifiedUsers.length} email-verified accounts
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Active Cart Reservations
          </div>
          <h3 className="mt-2 text-2xl font-bold text-amber-600">{reservedUnits} units</h3>
          <p className="mt-1 text-xs text-slate-500">
            Across {activeCartsEstimate} products in active carts
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Checkout Sessions
          </div>
          <h3 className="mt-2 text-2xl font-bold text-emerald-600">{orders.length}</h3>
          <p className="mt-1 text-xs text-slate-500">
            {orders.filter((o) => o.isPaid).length} completed payments
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Active Catalog Items
          </div>
          <h3 className="mt-2 text-2xl font-bold text-sky-600">
            {products.filter((p) => p.isActive).length}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Visible to storefront visitors</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <h5 className="text-base font-semibold text-slate-900">
            Recent Customer Orders &amp; Checkout Activity
          </h5>
          <Link
            href="/admin/orders"
            className="inline-flex items-center rounded-lg border border-berryfy-primary/40 px-3 py-1 text-xs font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
          >
            All Orders
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 15).map((order) => (
                <tr key={order.id} className="transition hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    #{order.referenceNumber || order.id}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-slate-900">
                      {order.shippingName || 'Customer'}
                    </div>
                    <div className="text-xs text-slate-500">{order.customerEmail}</div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {[order.shippingCity, order.shippingState, order.shippingCountry]
                      .filter(Boolean)
                      .join(', ') || 'N/A'}
                  </td>
                  <td className="px-5 py-3.5">
                    {order.isPaid ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                        Awaiting Payment
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                    No checkout activity recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Traffic & Activity | Admin Dashboard | Berryfy',
  description: 'Store traffic and customer checkout activity overview for Berryfy.',
};
