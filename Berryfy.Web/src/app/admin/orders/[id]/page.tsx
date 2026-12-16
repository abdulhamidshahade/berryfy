import { OrderService } from '../../../../lib/services/order/service';
import { formatCurrency } from '../../../../lib/utils/formatCurrency';
import { format } from 'date-fns';
import Link from 'next/link';
import { OrderStatus } from '../../../../types/order';
import { notFound } from 'next/navigation';
import {
  StatusUpdateModal,
  CancelOrderModal,
  RefundOrderModal,
  MarkPaidModal,
} from '../../../../components/admin/OrderActionModals';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';
import { Dropdown } from '@/components/ui/Dropdown';
import { ModalTrigger } from '@/components/ui/Modal';

interface SearchParams {
  success?: string;
  error?: string;
}

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}

function SuccessAlert({ message }: { message: string }) {
  const messages = {
    'status-updated': 'Order status updated successfully!',
    'order-cancelled': 'Order cancelled successfully!',
    'order-refunded': 'Order refunded successfully!',
    'order-marked-paid': 'Order marked as paid successfully!',
    'order-processed': 'Order processed successfully!',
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
  };

  return (
    <DismissibleAlert variant="danger" className="mb-4">
      <i className="bi bi-exclamation-circle-fill mr-2"></i>
      {messages[message as keyof typeof messages] || message}
    </DismissibleAlert>
  );
}

export default async function OrderDetailsPage({ params, searchParams }: Props) {
  const { success, error } = await searchParams;
  const { id } = await params;
  const orderId = parseInt(id as string);

  if (isNaN(orderId)) {
    notFound();
  }

  const orderService = new OrderService();

  let order;
  try {
    order = await orderService.getById(orderId);
  } catch (error) {
    notFound();
  }

  if (!order) {
    notFound();
  }

  return (
    <div className="w-full space-y-6 py-4">
      <div className="flex flex-wrap items-start justify-between gap-4 sm:items-center">
        <div>
          <nav aria-label="breadcrumb" className="mb-2">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <li>
                <Link href="/admin" className="transition hover:text-berryfy-primary">
                  Admin
                </Link>
              </li>
              <li className="text-slate-300">/</li>
              <li>
                <Link href="/admin/orders" className="transition hover:text-berryfy-primary">
                  Orders
                </Link>
              </li>
              <li className="text-slate-300">/</li>
              <li className="font-medium text-slate-800">
                Order #{order.referenceNumber || order.id}
              </li>
            </ol>
          </nav>
          <h1 className="text-2xl font-bold text-slate-900">
            Order Details #{order.referenceNumber || order.id}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Created on {format(new Date(order.createdAt), "EEEE, MMMM dd, yyyy 'at' hh:mm a")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/orders"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <i className="bi bi-arrow-left mr-2"></i>Back to Orders
          </Link>

          <Dropdown
            align="right"
            buttonClassName="btn-berryfy inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition"
            trigger={
              <>
                <i className="bi bi-gear mr-1"></i>
                Actions
                <i className="bi bi-chevron-down ml-1 text-xs"></i>
              </>
            }
          >
            <ModalTrigger
              targetId={`statusModal-${order.id}`}
              role="menuitem"
              className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
            >
              <i className="bi bi-pencil mr-2 text-slate-500"></i>Update Status
            </ModalTrigger>
            {!order.isPaid && (
              <ModalTrigger
                targetId={`markPaidModal-${order.id}`}
                role="menuitem"
                className="flex w-full items-center px-4 py-2 text-left text-sm text-emerald-600 transition hover:bg-slate-100"
              >
                <i className="bi bi-credit-card mr-2"></i>Mark as Paid
              </ModalTrigger>
            )}
            {(order.status === OrderStatus.Pending || order.status === OrderStatus.Processing) && (
              <ModalTrigger
                targetId={`cancelModal-${order.id}`}
                role="menuitem"
                className="flex w-full items-center px-4 py-2 text-left text-sm text-red-600 transition hover:bg-slate-100"
              >
                <i className="bi bi-x-circle mr-2"></i>Cancel Order
              </ModalTrigger>
            )}
            {(order.status === OrderStatus.Completed || order.status === OrderStatus.Delivered) &&
              order.isPaid && (
                <ModalTrigger
                  targetId={`refundModal-${order.id}`}
                  role="menuitem"
                  className="flex w-full items-center px-4 py-2 text-left text-sm text-amber-600 transition hover:bg-slate-100"
                >
                  <i className="bi bi-arrow-counterclockwise mr-2"></i>Process Refund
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
              <i className="bi bi-envelope mr-2 text-slate-500"></i>Send Email to Customer
            </button>
          </Dropdown>
        </div>
      </div>

      {success && <SuccessAlert message={success} />}
      {error && <ErrorAlert message={error} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h5 className="text-base font-semibold text-slate-900">
                <i className="bi bi-receipt mr-2 text-berryfy-primary"></i>Order Overview
              </h5>
            </div>
            <div className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center">
                    <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-berryfy-primary">
                      <i className="bi bi-hash"></i>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Order ID</div>
                      <div className="font-semibold text-slate-900">{order.id}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                      <i className="bi bi-tag"></i>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Reference Number</div>
                      <div className="font-semibold text-slate-900">
                        {order.referenceNumber || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                      <i className="bi bi-clock"></i>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Status</div>
                      <span
                        className={`mt-0.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${getStatusColor(order.status)}`}
                      >
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <i className="bi bi-credit-card"></i>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Payment Status</div>
                      <div className="mt-0.5">
                        {order.isPaid ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                            <i className="bi bi-check-circle mr-1"></i>Paid
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                            <i className="bi bi-clock mr-1"></i>Pending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {order.isPaid && order.paidAt && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <i className="bi bi-check-circle mr-2"></i>
                  Payment received on {format(new Date(order.paidAt), "MMMM dd, yyyy 'at' hh:mm a")}
                  {order.paymentProvider && (
                    <span className="ml-2">
                      via <strong>{order.paymentProvider}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h5 className="text-base font-semibold text-slate-900">
                <i className="bi bi-box-seam mr-2 text-berryfy-primary"></i>Order Items (
                {order.orderItems?.length || 0})
              </h5>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Unit Price</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Discount</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {order.orderItems?.map((item) => (
                    <tr key={item.id} className="transition hover:bg-slate-50">
                      <td className="px-4 py-3 align-middle">
                        <div className="font-semibold text-slate-900">{item.productName}</div>
                        <small className="text-xs text-slate-500">
                          Product ID: {item.productId}
                        </small>
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-700">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {item.quantity}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        {item.discountAmount > 0 ? (
                          <span className="font-medium text-emerald-600">
                            -{formatCurrency(item.discountAmount)}
                          </span>
                        ) : (
                          <span className="text-slate-400">No discount</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right align-middle font-semibold text-slate-900">
                        {formatCurrency(item.totalPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h5 className="text-base font-semibold text-slate-900">
                <i className="bi bi-person mr-2 text-berryfy-primary"></i>Customer Information
              </h5>
            </div>
            <div className="space-y-4 p-5 text-sm">
              <div>
                <div className="text-xs text-slate-500">Customer Email</div>
                <div className="mt-0.5 font-semibold text-slate-900">{order.customerEmail}</div>
              </div>
              {order.customerPhone && (
                <div>
                  <div className="text-xs text-slate-500">Phone Number</div>
                  <div className="mt-0.5 font-semibold text-slate-900">{order.customerPhone}</div>
                </div>
              )}
              <div>
                <div className="text-xs text-slate-500">User ID</div>
                <div className="mt-0.5 font-semibold text-slate-900">{order.userId}</div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h5 className="text-base font-semibold text-slate-900">
                <i className="bi bi-truck mr-2 text-berryfy-primary"></i>Shipping Information
              </h5>
            </div>
            <div className="space-y-4 p-5 text-sm">
              {order.shippingName ? (
                <>
                  <div>
                    <div className="text-xs text-slate-500">Ship To</div>
                    <div className="mt-0.5 font-semibold text-slate-900">{order.shippingName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Address</div>
                    <div className="mt-0.5 text-slate-700">
                      {order.shippingAddress1}
                      <br />
                      {order.shippingAddress2 && (
                        <>
                          {order.shippingAddress2}
                          <br />
                        </>
                      )}
                      {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}
                      <br />
                      {order.shippingCountry}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-slate-500">No shipping information available</div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h5 className="text-base font-semibold text-slate-900">
                <i className="bi bi-calculator mr-2 text-berryfy-primary"></i>Order Summary
              </h5>
            </div>
            <div className="space-y-2.5 p-5 text-sm">
              <div className="flex justify-between text-slate-700">
                <span>Subtotal:</span>
                <span>{formatCurrency(order.subTotal)}</span>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between font-medium text-emerald-600">
                  <span>Discount:</span>
                  <span>-{formatCurrency(order.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-700">
                <span>Tax:</span>
                <span>{formatCurrency(order.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>Shipping:</span>
                <span>{formatCurrency(order.shippingAmount)}</span>
              </div>
              <hr className="border-slate-200" />
              <div className="flex justify-between text-lg font-bold text-slate-900">
                <span>Total:</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h5 className="text-base font-semibold text-slate-900">
            <i className="bi bi-clock-history mr-2 text-berryfy-primary"></i>Order Timeline
          </h5>
        </div>
        <div className="p-6">
          <div className="relative space-y-6 pl-8 before:absolute before:top-0 before:bottom-0 before:left-2 before:w-0.5 before:bg-slate-200">
            <div className="relative">
              <div className="absolute top-1 -left-8 h-4 w-4 rounded-full border-2 border-white bg-berryfy-primary ring-2 ring-slate-200"></div>
              <div className="rounded-lg border-l-4 border-l-berryfy-primary bg-slate-50 px-4 py-3">
                <div className="font-semibold text-slate-900">Order Created</div>
                <div className="text-xs text-slate-500">
                  {format(new Date(order.createdAt), "MMMM dd, yyyy 'at' hh:mm a")}
                </div>
              </div>
            </div>

            {order.isPaid && order.paidAt && (
              <div className="relative">
                <div className="absolute top-1 -left-8 h-4 w-4 rounded-full border-2 border-white bg-emerald-500 ring-2 ring-slate-200"></div>
                <div className="rounded-lg border-l-4 border-l-berryfy-primary bg-slate-50 px-4 py-3">
                  <div className="font-semibold text-slate-900">Payment Received</div>
                  <div className="text-xs text-slate-500">
                    {format(new Date(order.paidAt), "MMMM dd, yyyy 'at' hh:mm a")}
                  </div>
                </div>
              </div>
            )}

            {order.completedAt && (
              <div className="relative">
                <div className="absolute top-1 -left-8 h-4 w-4 rounded-full border-2 border-white bg-emerald-500 ring-2 ring-slate-200"></div>
                <div className="rounded-lg border-l-4 border-l-berryfy-primary bg-slate-50 px-4 py-3">
                  <div className="font-semibold text-slate-900">Order Completed</div>
                  <div className="text-xs text-slate-500">
                    {format(new Date(order.completedAt), "MMMM dd, yyyy 'at' hh:mm a")}
                  </div>
                </div>
              </div>
            )}

            {order.cancelledAt && (
              <div className="relative">
                <div className="absolute top-1 -left-8 h-4 w-4 rounded-full border-2 border-white bg-red-500 ring-2 ring-slate-200"></div>
                <div className="rounded-lg border-l-4 border-l-berryfy-primary bg-slate-50 px-4 py-3">
                  <div className="font-semibold text-slate-900">Order Cancelled</div>
                  <div className="text-xs text-slate-500">
                    {format(new Date(order.cancelledAt), "MMMM dd, yyyy 'at' hh:mm a")}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <StatusUpdateModal
        orderId={order.id}
        currentStatus={order.status}
        redirectTo={`/admin/orders/${order.id}`}
      />
      <CancelOrderModal orderId={order.id} redirectTo={`/admin/orders/${order.id}`} />
      <RefundOrderModal orderId={order.id} redirectTo={`/admin/orders/${order.id}`} />
      <MarkPaidModal orderId={order.id} redirectTo={`/admin/orders/${order.id}`} />
    </div>
  );
}

function getStatusColor(status: OrderStatus): string {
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

function getStatusText(status: OrderStatus): string {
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
