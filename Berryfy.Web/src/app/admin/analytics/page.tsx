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
    (o) => o.isPaid && o.status !== OrderStatus.Cancelled && o.status !== OrderStatus.Refunded
  );
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue = paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;
  const conversionRate = orders.length > 0 ? (paidOrders.length / orders.length) * 100 : 0;

  const statusBreakdown = [
    { label: 'Pending', count: orders.filter((o) => o.status === OrderStatus.Pending).length, color: 'warning' },
    { label: 'Processing', count: orders.filter((o) => o.status === OrderStatus.Processing).length, color: 'info' },
    { label: 'Shipped', count: orders.filter((o) => o.status === OrderStatus.Shipped).length, color: 'primary' },
    { label: 'Delivered / Completed', count: orders.filter((o) => o.status === OrderStatus.Delivered || o.status === OrderStatus.Completed).length, color: 'success' },
    { label: 'Cancelled / Refunded', count: orders.filter((o) => o.status === OrderStatus.Cancelled || o.status === OrderStatus.Refunded).length, color: 'danger' },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold text-dark mb-1">
            <i className="bi bi-graph-up-arrow text-primary me-2"></i>
            Store Analytics
          </h1>
          <p className="text-muted mb-0">
            Real-time revenue, order conversion, and catalog performance metrics
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link href="/admin/reports" className="btn btn-outline-primary">
            <i className="bi bi-file-earmark-bar-graph me-2"></i>
            View Reports
          </Link>
          <Link href="/admin/orders" className="btn btn-primary">
            <i className="bi bi-receipt me-2"></i>
            Manage Orders
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold mb-1">Total Revenue</div>
              <h3 className="fw-bold text-primary mb-1">{formatCurrency(totalRevenue)}</h3>
              <small className="text-muted">{paidOrders.length} paid orders</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold mb-1">Average Order Value</div>
              <h3 className="fw-bold text-success mb-1">{formatCurrency(avgOrderValue)}</h3>
              <small className="text-muted">Across completed checkouts</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold mb-1">Payment Conversion</div>
              <h3 className="fw-bold text-info mb-1">{conversionRate.toFixed(1)}%</h3>
              <small className="text-muted">{orders.length} total orders placed</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small text-uppercase fw-semibold mb-1">Active Catalog</div>
              <h3 className="fw-bold text-dark mb-1">
                {products.filter((p) => p.isActive).length} / {products.length}
              </h3>
              <small className="text-muted">{categories.length} categories, {users.length} users</small>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white">
              <h5 className="mb-0">Revenue &amp; Sales Trend</h5>
            </div>
            <div className="card-body">
              <SalesOverview orders={orders} />
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white">
              <h5 className="mb-0">Order Pipeline Breakdown</h5>
            </div>
            <div className="card-body">
              {statusBreakdown.map((item) => {
                const pct = orders.length > 0 ? Math.round((item.count / orders.length) * 100) : 0;
                return (
                  <div key={item.label} className="mb-3">
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-medium">{item.label}</span>
                      <span className="text-muted">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="progress" style={{ height: '8px' }}>
                      <div
                        className={`progress-bar bg-${item.color}`}
                        role="progressbar"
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
    </div>
  );
}

export const metadata = {
  title: 'Analytics | Admin Dashboard | Berryfy',
  description: 'Store revenue, conversion, and catalog analytics for Berryfy.',
};
