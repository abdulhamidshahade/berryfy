import { OrderService } from '../../../lib/services/order/service';
import { formatCurrency } from '../../../lib/utils/formatCurrency';
import { format } from 'date-fns';
import Link from 'next/link';
import { OrderStatus } from '../../../types/order';
import {
  StatusUpdateModal,
  CancelOrderModal,
  RefundOrderModal,
  MarkPaidModal,
  ProcessOrderModal,
} from '../../../components/admin/OrderActionModals';
import { ExportOrdersModal } from '../../../components/admin/ExportOrdersModal';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';
import { Dropdown } from '@/components/ui/Dropdown';
import { ModalTrigger } from '@/components/ui/Modal';

interface SearchParams {
  success?: string;
  error?: string;
  status?: string;
  page?: string;
  search?: string;
}

function SuccessAlert({ message }: { message: string }) {
  const messages = {
    'status-updated': 'Order status updated successfully!',
    'order-cancelled': 'Order cancelled successfully!',
    'order-refunded': 'Order refunded successfully!',
    'order-marked-paid': 'Order marked as paid successfully!',
    'order-processed': 'Order processed successfully!',
    'export-prepared': 'Export prepared successfully!',
  };

  return (
    <DismissibleAlert variant="success" className="mb-4">
      <i className="bi bi-check-circle-fill mr-2"></i>
      {messages[message as keyof typeof messages] || message}
    </DismissibleAlert>
  );
}

function ErrorAlert({ message }: { message: string }) {
  const messages = {
    'status-update-failed': 'Failed to update order status. Please try again.',
    'cancel-failed': 'Failed to cancel order. Please try again.',
    'refund-failed': 'Failed to refund order. Please try again.',
    'mark-paid-failed': 'Failed to mark order as paid. Please try again.',
    'process-failed': 'Failed to process order. Please try again.',
    'export-failed': 'Failed to export orders. Please try again.',
  };

  return (
    <DismissibleAlert variant="danger" className="mb-4">
      <i className="bi bi-exclamation-circle-fill mr-2"></i>
      {messages[message as keyof typeof messages] || message}
    </DismissibleAlert>
  );
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { success, error, status, page, search } = await searchParams;
  const currentPage = Math.max(1, parseInt(page || '1', 10) || 1);
  const pageSize = 50;
  const orderService = new OrderService();

  let orders;
  if (status && status !== 'all') {
    orders = await orderService.getOrdersByStatus(parseInt(status) as OrderStatus, currentPage, pageSize);
  } else {
    orders = await orderService.getAllOrders(currentPage, pageSize);
  }

  if (search) {
    const q = search.toLowerCase();
    orders = orders.filter(
      (o) =>
        o.referenceNumber?.toLowerCase().includes(q) ||
        o.id.toString().includes(q) ||
        o.shippingName?.toLowerCase().includes(q) ||
        o.customerEmail?.toLowerCase().includes(q)
    );
  }

  return (
    <div className="w-full space-y-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage all customer orders across the platform</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Dropdown
            align="right"
            buttonClassName="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            trigger={
              <>
                <i className="bi bi-funnel mr-1"></i>
                Filter Status
                <i className="bi bi-chevron-down ml-1 text-xs"></i>
              </>
            }
          >
            <Link
              href="/admin/orders"
              role="menuitem"
              className="block px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              All Orders
            </Link>
            <Link
              href="/admin/orders?status=0"
              role="menuitem"
              className="block px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              Pending
            </Link>
            <Link
              href="/admin/orders?status=1"
              role="menuitem"
              className="block px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              Processing
            </Link>
            <Link
              href="/admin/orders?status=2"
              role="menuitem"
              className="block px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              Shipped
            </Link>
            <Link
              href="/admin/orders?status=3"
              role="menuitem"
              className="block px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              Delivered
            </Link>
            <Link
              href="/admin/orders?status=4"
              role="menuitem"
              className="block px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              Completed
            </Link>
            <Link
              href="/admin/orders?status=5"
              role="menuitem"
              className="block px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              Cancelled
            </Link>
            <Link
              href="/admin/orders?status=6"
              role="menuitem"
              className="block px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              Refunded
            </Link>
          </Dropdown>

          <ModalTrigger
            targetId="exportModal"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-download mr-2"></i>Export
          </ModalTrigger>
        </div>
      </div>

      {success && <SuccessAlert message={success} />}
      {error && <ErrorAlert message={error} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center">
            <div className="mr-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-berryfy-primary">
              <i className="bi bi-receipt text-2xl"></i>
            </div>
            <div>
              <h5 className="text-xl font-bold text-slate-900">{orders.length}</h5>
              <p className="text-xs text-slate-500">Total Orders</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center">
            <div className="mr-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <i className="bi bi-clock text-2xl"></i>
            </div>
            <div>
              <h5 className="text-xl font-bold text-slate-900">
                {orders.filter((o) => o.status === OrderStatus.Pending).length}
              </h5>
              <p className="text-xs text-slate-500">Pending Orders</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center">
            <div className="mr-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <i className="bi bi-check-circle text-2xl"></i>
            </div>
            <div>
              <h5 className="text-xl font-bold text-slate-900">
                {orders.filter((o) => o.status === OrderStatus.Completed).length}
              </h5>
              <p className="text-xs text-slate-500">Completed Orders</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center">
            <div className="mr-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
              <i className="bi bi-currency-dollar text-2xl"></i>
            </div>
            <div>
              <h5 className="text-xl font-bold text-slate-900">
                {formatCurrency(orders.reduce((total, order) => total + order.total, 0))}
              </h5>
              <p className="text-xs text-slate-500">Total Revenue</p>
            </div>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mb-4">
            <i className="bi bi-receipt text-6xl text-slate-300"></i>
          </div>
          <h3 className="text-xl font-semibold text-slate-800">No orders found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Orders will appear here once customers start placing them.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">Orders List</h5>
            <div className="flex items-center gap-2">
              <input
                type="search"
                className="w-52 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                placeholder="Search orders..."
              />
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-50"
              >
                <i className="bi bi-search"></i>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3 align-middle">
                      <div className="font-semibold text-slate-900">
                        #{order.referenceNumber || order.id}
                      </div>
                      <small className="text-xs text-slate-500">ID: {order.id}</small>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="font-semibold text-slate-900">{order.shippingName || 'N/A'}</div>
                      <small className="text-xs text-slate-500">{order.customerEmail}</small>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="text-slate-800">
                        {format(new Date(order.createdAt), 'MMM dd, yyyy')}
                      </div>
                      <small className="text-xs text-slate-500">
                        {format(new Date(order.createdAt), 'hh:mm a')}
                      </small>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {order.orderItems?.length || 0} items
                      </span>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="font-semibold text-slate-900">{formatCurrency(order.total)}</div>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${getStatusColor(order.status)}`}
                      >
                        {getStatusText(order.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      {order.isPaid ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                          <i className="bi bi-check-circle mr-1"></i>Paid
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                          <i className="bi bi-clock mr-1"></i>Pending
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <Dropdown
                        align="right"
                        buttonClassName="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        trigger={
                          <>
                            Actions
                            <i className="bi bi-chevron-down text-[10px]"></i>
                          </>
                        }
                      >
                        <Link
                          href={`/admin/orders/${order.id}`}
                          role="menuitem"
                          className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
                        >
                          <i className="bi bi-eye mr-2 text-slate-500"></i>View Details
                        </Link>
                        <ModalTrigger
                          targetId={`statusModal-${order.id}`}
                          role="menuitem"
                          className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
                        >
                          <i className="bi bi-pencil mr-2 text-slate-500"></i>Edit Status
                        </ModalTrigger>
                        {order.status === OrderStatus.Pending && (
                          <ModalTrigger
                            targetId={`processModal-${order.id}`}
                            role="menuitem"
                            className="flex w-full items-center px-4 py-2 text-left text-sm text-berryfy-primary transition hover:bg-slate-100"
                          >
                            <i className="bi bi-gear mr-2"></i>Process Order
                          </ModalTrigger>
                        )}
                        {!order.isPaid && (
                          <ModalTrigger
                            targetId={`markPaidModal-${order.id}`}
                            role="menuitem"
                            className="flex w-full items-center px-4 py-2 text-left text-sm text-emerald-600 transition hover:bg-slate-100"
                          >
                            <i className="bi bi-credit-card mr-2"></i>Mark as Paid
                          </ModalTrigger>
                        )}
                        {(order.status === OrderStatus.Pending ||
                          order.status === OrderStatus.Processing) && (
                          <ModalTrigger
                            targetId={`cancelModal-${order.id}`}
                            role="menuitem"
                            className="flex w-full items-center px-4 py-2 text-left text-sm text-red-600 transition hover:bg-slate-100"
                          >
                            <i className="bi bi-x-circle mr-2"></i>Cancel Order
                          </ModalTrigger>
                        )}
                        {(order.status === OrderStatus.Completed ||
                          order.status === OrderStatus.Delivered) &&
                          order.isPaid && (
                            <ModalTrigger
                              targetId={`refundModal-${order.id}`}
                              role="menuitem"
                              className="flex w-full items-center px-4 py-2 text-left text-sm text-amber-600 transition hover:bg-slate-100"
                            >
                              <i className="bi bi-arrow-counterclockwise mr-2"></i>Refund Order
                            </ModalTrigger>
                          )}
                        <hr className="my-1 border-slate-200" />
                        <button
                          type="button"
                          role="menuitem"
                          className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
                        >
                          <i className="bi bi-printer mr-2 text-slate-500"></i>Print Invoice
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
                        >
                          <i className="bi bi-envelope mr-2 text-slate-500"></i>Send Email
                        </button>
                      </Dropdown>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-3 border-t border-slate-200 px-5 py-3.5 sm:items-center">
            <div className="text-xs text-slate-500">
              Showing {orders.length} orders (Page {currentPage})
            </div>
            <nav aria-label="Orders pagination">
              <ul className="inline-flex items-center -space-x-px text-xs">
                <li>
                  {currentPage <= 1 ? (
                    <span className="inline-flex cursor-not-allowed items-center rounded-l-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-slate-400">
                      Previous
                    </span>
                  ) : (
                    <Link
                      className="inline-flex items-center rounded-l-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700 transition hover:bg-slate-50"
                      href={`/admin/orders?page=${currentPage - 1}${status ? `&status=${status}` : ''}`}
                    >
                      Previous
                    </Link>
                  )}
                </li>
                {[1, 2, 3].map((p) => (
                  <li key={p}>
                    <Link
                      className={`inline-flex items-center border px-3 py-1.5 transition ${
                        currentPage === p
                          ? 'z-10 border-berryfy-primary bg-berryfy-primary font-semibold text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                      href={`/admin/orders?page=${p}${status ? `&status=${status}` : ''}`}
                    >
                      {p}
                    </Link>
                  </li>
                ))}
                <li>
                  {orders.length < pageSize ? (
                    <span className="inline-flex cursor-not-allowed items-center rounded-r-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-slate-400">
                      Next
                    </span>
                  ) : (
                    <Link
                      className="inline-flex items-center rounded-r-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700 transition hover:bg-slate-50"
                      href={`/admin/orders?page=${currentPage + 1}${status ? `&status=${status}` : ''}`}
                    >
                      Next
                    </Link>
                  )}
                </li>
              </ul>
            </nav>
          </div>
        </div>
      )}

      {orders.map((order) => (
        <div key={`modals-${order.id}`}>
          <StatusUpdateModal orderId={order.id} currentStatus={order.status} />
          <ProcessOrderModal orderId={order.id} />
          <CancelOrderModal orderId={order.id} />
          <RefundOrderModal orderId={order.id} />
          <MarkPaidModal orderId={order.id} />
        </div>
      ))}

      <ExportOrdersModal />
    </div>
  );
}

export function getStatusColor(status: OrderStatus): string {
  const colors: { [key in OrderStatus]: string } = {
    [OrderStatus.Pending]: 'bg-amber-500',
    [OrderStatus.Processing]: 'bg-blue-500',
    [OrderStatus.Shipped]: 'bg-emerald-500',
    [OrderStatus.Delivered]: 'bg-emerald-600',
    [OrderStatus.Completed]: 'bg-emerald-600',
    [OrderStatus.Cancelled]: 'bg-red-500',
    [OrderStatus.Refunded]: 'bg-gray-500',
  };
  return colors[status] || 'bg-gray-500';
}

export function getStatusText(status: OrderStatus): string {
  const statusTexts: { [key in OrderStatus]: string } = {
    [OrderStatus.Pending]: 'Pending',
    [OrderStatus.Processing]: 'Processing',
    [OrderStatus.Shipped]: 'Shipped',
    [OrderStatus.Delivered]: 'Delivered',
    [OrderStatus.Completed]: 'Completed',
    [OrderStatus.Cancelled]: 'Cancelled',
    [OrderStatus.Refunded]: 'Refunded',
  };
  return statusTexts[status] || 'Unknown';
}
