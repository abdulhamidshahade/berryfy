import { unstable_rethrow } from 'next/navigation';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrderService } from '../../../lib/services/order/service';
import { OrderStatus } from '../../../types/order';

interface OrderDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  try {
    return await loadOrderDetailPage({ params });
  } catch (error) {
    unstable_rethrow(error);
    console.error('Error loading order:', error);
    notFound();
  }
}

async function loadOrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const orderId = parseInt(id);

  if (isNaN(orderId)) {
    notFound();
  }

  const orderService = new OrderService();
  const order = await orderService.getById(orderId);
  if (!order) {
    notFound();
  }

  const getStatusBadgeClass = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.Completed:
        return 'bg-emerald-100 text-emerald-800';
      case OrderStatus.Processing:
        return 'bg-amber-100 text-amber-800';
      case OrderStatus.Shipped:
        return 'bg-sky-100 text-sky-800';
      case OrderStatus.Delivered:
        return 'bg-indigo-100 text-indigo-800';
      case OrderStatus.Cancelled:
        return 'bg-red-100 text-red-800';
      case OrderStatus.Refunded:
        return 'bg-slate-200 text-slate-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.Pending:
        return 'Pending';
      case OrderStatus.Processing:
        return 'Processing';
      case OrderStatus.Shipped:
        return 'Shipped';
      case OrderStatus.Delivered:
        return 'Delivered';
      case OrderStatus.Completed:
        return 'Completed';
      case OrderStatus.Cancelled:
        return 'Cancelled';
      case OrderStatus.Refunded:
        return 'Refunded';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <Link href="/" className="text-berryfy-primary no-underline hover:underline">
              <i className="bi bi-house-fill mr-1.5"></i>
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/profile" className="text-berryfy-primary no-underline hover:underline">Profile</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/orders" className="text-berryfy-primary no-underline hover:underline">My Orders</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-700" aria-current="page">Order Details</li>
        </ol>
      </nav>

      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-slate-900">Order Details</h1>
          <p className="mb-0 text-sm text-slate-500">
            Order #{order.referenceNumber || order.id} • Placed on {new Date(order.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/orders"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
          >
            <i className="bi bi-arrow-left mr-2"></i>
            Back to Orders
          </Link>
          {order.isPaid && (
            <Link
              href={`/profile/payments?orderId=${order.id}`}
              className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
            >
              <i className="bi bi-receipt mr-2"></i>
              View Receipt
            </Link>
          )}
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
          <div>
            <h5 className="mb-2 text-sm font-medium text-slate-500">Order Status</h5>
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${getStatusBadgeClass(order.status)}`}>
              {getStatusText(order.status)}
            </span>
          </div>
          <div className="md:text-right">
            <h5 className="mb-1 text-sm font-medium text-slate-500">Total Amount</h5>
            <h4 className="mb-0 text-2xl font-bold text-berryfy-primary">${order.total.toFixed(2)}</h4>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h5 className="mb-0 text-base font-semibold text-slate-900">
                <i className="bi bi-box-seam mr-2 text-berryfy-primary"></i>
                Order Items ({order.orderItems?.length || 0})
              </h5>
            </div>
            <div className="p-6">
              {order.orderItems && order.orderItems.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="pb-3 pr-4">Product</th>
                        <th className="pb-3 px-4">Quantity</th>
                        <th className="pb-3 px-4">Unit Price</th>
                        <th className="pb-3 px-4">Discount</th>
                        <th className="pb-3 pl-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {order.orderItems.map(item => (
                        <tr key={item.id}>
                          <td className="py-3.5 pr-4">
                            <h6 className="mb-0 font-semibold text-slate-900">{item.productName}</h6>
                            <small className="text-xs text-slate-500">Product ID: {item.productId}</small>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">{item.quantity}</td>
                          <td className="py-3.5 px-4 text-slate-700">${item.unitPrice.toFixed(2)}</td>
                          <td className="py-3.5 px-4">
                            {item.discountAmount > 0 ? (
                              <span className="text-emerald-600">-${item.discountAmount.toFixed(2)}</span>
                            ) : (
                              <span className="text-slate-400">$0.00</span>
                            )}
                          </td>
                          <td className="py-3.5 pl-4 text-right font-semibold text-slate-900">
                            ${item.totalPrice.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center">
                  <i className="bi bi-box text-5xl text-slate-300"></i>
                  <p className="mt-2 text-sm text-slate-500">No items found in this order</p>
                </div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h5 className="mb-0 text-base font-semibold text-slate-900">Order Summary</h5>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-medium text-slate-900">${order.subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tax:</span>
                    <span className="font-medium text-slate-900">${order.taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping:</span>
                    <span className="font-medium text-slate-900">${order.shippingAmount.toFixed(2)}</span>
                  </div>
                  {order.discountTotal > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount:</span>
                      <span className="font-medium">-${order.discountTotal.toFixed(2)}</span>
                    </div>
                  )}
                  <hr className="my-3 border-slate-200" />
                  <div className="flex justify-between text-base font-bold text-slate-900">
                    <span>Total:</span>
                    <span className="text-berryfy-primary">${order.total.toFixed(2)}</span>
                  </div>
                </div>

                <div>
                  <h6 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Payment Status
                  </h6>
                  <div className="mb-4">
                    {order.isPaid ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Unpaid
                      </span>
                    )}
                    {order.paidAt && (
                      <div className="mt-1">
                        <small className="text-xs text-slate-500">
                          Paid on {new Date(order.paidAt).toLocaleDateString()}
                        </small>
                      </div>
                    )}
                  </div>
                  {order.paymentProvider && (
                    <div>
                      <h6 className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Payment Method
                      </h6>
                      <p className="mb-0 text-sm font-medium text-slate-800">{order.paymentProvider}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h5 className="mb-0 text-base font-semibold text-slate-900">Customer Information</h5>
            </div>
            <div className="space-y-1.5 p-5 text-sm text-slate-600">
              <p className="mb-0"><strong className="text-slate-900">Email:</strong> {order.customerEmail}</p>
              {order.customerPhone && (
                <p className="mb-0"><strong className="text-slate-900">Phone:</strong> {order.customerPhone}</p>
              )}
              <p className="mb-0"><strong className="text-slate-900">Order Date:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          {order.shippingName && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-5 py-3.5">
                <h5 className="mb-0 text-base font-semibold text-slate-900">Shipping Address</h5>
              </div>
              <div className="space-y-1 p-5 text-sm text-slate-600">
                <p className="mb-1"><strong className="text-slate-900">Name:</strong> {order.shippingName}</p>
                {order.shippingAddress1 && (
                  <div className="space-y-0.5">
                    <p className="mb-0">{order.shippingAddress1}</p>
                    {order.shippingAddress2 && <p className="mb-0">{order.shippingAddress2}</p>}
                    <p className="mb-0">
                      {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}
                    </p>
                    <p className="mb-0">{order.shippingCountry}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h5 className="mb-0 text-base font-semibold text-slate-900">Actions</h5>
            </div>
            <div className="p-5">
              <div className="grid gap-2.5">
                {order.isPaid && (
                  <Link
                    href={`/profile/payments?orderId=${order.id}`}
                    className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
                  >
                    <i className="bi bi-receipt mr-2"></i>
                    View Receipt
                  </Link>
                )}
                
                <Link
                  href="/orders"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
                >
                  <i className="bi bi-arrow-left mr-2"></i>
                  Back to Orders
                </Link>
                
                {order.status === OrderStatus.Pending && (
                  <Link
                    href={`/orders/${order.id}/cancel`}
                    className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 no-underline transition hover:bg-red-50"
                  >
                    <i className="bi bi-x-circle mr-2"></i>
                    Cancel Order
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h5 className="mb-0 text-base font-semibold text-slate-900">Need Help?</h5>
            </div>
            <div className="p-5">
              <p className="mb-4 text-sm text-slate-600">
                Have questions about this order? We&apos;re here to help.
              </p>
              <div className="grid gap-2">
                <a
                  href="mailto:support@berryfy.org"
                  className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-3 py-1.5 text-xs font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
                >
                  <i className="bi bi-envelope mr-2"></i>
                  Contact Support
                </a>
                <Link
                  href="/help"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 no-underline transition hover:bg-slate-50"
                >
                  <i className="bi bi-question-circle mr-2"></i>
                  Help Center
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
