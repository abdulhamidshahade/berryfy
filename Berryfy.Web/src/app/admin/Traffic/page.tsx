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
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold text-dark mb-1">
            <i className="bi bi-activity text-primary me-2"></i>
            Store Activity &amp; Traffic Overview
          </h1>
          <p className="text-muted mb-0">
            Live platform activity across user registrations, active cart reservations, and checkout flow
          </p>
        </div>
        <Link href="/admin/analytics" className="btn btn-outline-primary">
          <i className="bi bi-graph-up me-2"></i>
          View Revenue Analytics
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold mb-1">Registered Users</div>
              <h3 className="fw-bold text-primary mb-1">{users.length}</h3>
              <small className="text-muted">{verifiedUsers.length} email-verified accounts</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold mb-1">Active Cart Reservations</div>
              <h3 className="fw-bold text-warning mb-1">{reservedUnits} units</h3>
              <small className="text-muted">Across {activeCartsEstimate} products in active carts</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold mb-1">Checkout Sessions</div>
              <h3 className="fw-bold text-success mb-1">{orders.length}</h3>
              <small className="text-muted">{orders.filter((o) => o.isPaid).length} completed payments</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold mb-1">Active Catalog Items</div>
              <h3 className="fw-bold text-info mb-1">{products.filter((p) => p.isActive).length}</h3>
              <small className="text-muted">Visible to storefront visitors</small>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Recent Customer Orders &amp; Checkout Activity</h5>
          <Link href="/admin/orders" className="btn btn-sm btn-outline-primary">
            All Orders
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Location</th>
                <th>Payment</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 15).map((order) => (
                <tr key={order.id}>
                  <td className="fw-semibold">#{order.referenceNumber || order.id}</td>
                  <td>
                    <div>{order.shippingName || 'Customer'}</div>
                    <small className="text-muted">{order.customerEmail}</small>
                  </td>
                  <td>
                    {[order.shippingCity, order.shippingState, order.shippingCountry]
                      .filter(Boolean)
                      .join(', ') || 'N/A'}
                  </td>
                  <td>
                    {order.isPaid ? (
                      <span className="badge bg-success">Paid</span>
                    ) : (
                      <span className="badge bg-warning text-dark">Awaiting Payment</span>
                    )}
                  </td>
                  <td className="text-muted small">
                    {new Date(order.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4">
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
