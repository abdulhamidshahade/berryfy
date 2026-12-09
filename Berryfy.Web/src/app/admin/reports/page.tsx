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
  const totalInventoryValue = products.reduce((sum, p) => sum + p.price * p.stockQuantity, 0);
  const lowStockCount = products.filter((p) => p.stockQuantity <= p.lowStockThreshold).length;

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold text-dark mb-1">
            <i className="bi bi-file-earmark-spreadsheet text-primary me-2"></i>
            Store Reports &amp; Exports
          </h1>
          <p className="text-muted mb-0">
            Generate and download operational reports for orders, customers, wishlists, and inventory
          </p>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-primary bg-opacity-10 text-primary rounded p-3 me-3">
                    <i className="bi bi-receipt fs-4"></i>
                  </div>
                  <div>
                    <h5 className="mb-0">Orders Report</h5>
                    <small className="text-muted">{orders.length} orders ({formatCurrency(totalSales)} paid)</small>
                  </div>
                </div>
                <p className="text-muted small">
                  Full order history including customer details, payment status, discounts ({formatCurrency(totalDiscounts)}), and totals.
                </p>
              </div>
              <div className="d-flex gap-2 mt-2">
                <a href="/admin/orders/export?format=csv" className="btn btn-sm btn-primary flex-fill">
                  <i className="bi bi-download me-1"></i>CSV
                </a>
                <a href="/admin/orders/export?format=json" className="btn btn-sm btn-outline-secondary flex-fill">
                  <i className="bi bi-filetype-json me-1"></i>JSON
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-success bg-opacity-10 text-success rounded p-3 me-3">
                    <i className="bi bi-people fs-4"></i>
                  </div>
                  <div>
                    <h5 className="mb-0">Customers Report</h5>
                    <small className="text-muted">{users.length} registered accounts</small>
                  </div>
                </div>
                <p className="text-muted small">
                  Customer directory with verification status, lockout status, and account details.
                </p>
              </div>
              <div className="d-flex gap-2 mt-2">
                <a href="/admin/customers/export" className="btn btn-sm btn-success flex-fill">
                  <i className="bi bi-download me-1"></i>Export CSV
                </a>
                <Link href="/admin/customers" className="btn btn-sm btn-outline-secondary flex-fill">
                  View
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-warning bg-opacity-10 text-warning rounded p-3 me-3">
                    <i className="bi bi-boxes fs-4"></i>
                  </div>
                  <div>
                    <h5 className="mb-0">Inventory Summary</h5>
                    <small className="text-muted">{formatCurrency(totalInventoryValue)} stock value</small>
                  </div>
                </div>
                <p className="text-muted small">
                  {products.length} total SKUs tracked, with {lowStockCount} low-stock alerts requiring attention.
                </p>
              </div>
              <div className="d-flex gap-2 mt-2">
                <Link href="/admin/inventory" className="btn btn-sm btn-warning text-dark flex-fill">
                  <i className="bi bi-box-seam me-1"></i>Manage Stock
                </Link>
                <Link href="/admin/inventory/logs" className="btn btn-sm btn-outline-secondary flex-fill">
                  Logs
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-danger bg-opacity-10 text-danger rounded p-3 me-3">
                    <i className="bi bi-heart fs-4"></i>
                  </div>
                  <div>
                    <h5 className="mb-0">Wishlists Export</h5>
                    <small className="text-muted">Customer saved items</small>
                  </div>
                </div>
                <p className="text-muted small">
                  Export all customer wishlists, item counts, and total saved value in CSV or JSON format.
                </p>
              </div>
              <div className="d-flex gap-2 mt-2">
                <a href="/admin/wishlists/export?format=csv" className="btn btn-sm btn-danger flex-fill">
                  <i className="bi bi-download me-1"></i>CSV
                </a>
                <a href="/admin/wishlists/export?format=json" className="btn btn-sm btn-outline-secondary flex-fill">
                  JSON
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white">
          <h5 className="mb-0">Recent Financial Summary</h5>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Metric</th>
                <th>Count</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Paid Orders</td>
                <td>{paidOrders.length}</td>
                <td className="fw-semibold text-success">{formatCurrency(totalSales)}</td>
              </tr>
              <tr>
                <td>Pending Orders</td>
                <td>{orders.filter((o) => o.status === OrderStatus.Pending).length}</td>
                <td>{formatCurrency(orders.filter((o) => o.status === OrderStatus.Pending).reduce((s, o) => s + o.total, 0))}</td>
              </tr>
              <tr>
                <td>Total Discounts Applied</td>
                <td>{orders.filter((o) => o.discountTotal > 0).length}</td>
                <td className="text-danger">-{formatCurrency(totalDiscounts)}</td>
              </tr>
              <tr>
                <td>Total Inventory Valuation</td>
                <td>{products.reduce((s, p) => s + p.stockQuantity, 0)} units</td>
                <td className="fw-semibold">{formatCurrency(totalInventoryValue)}</td>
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
