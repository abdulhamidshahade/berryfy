import { getCurrentUser } from '../../lib/actions/auth-actions';
import { OrderService } from '../../lib/services/order/service';
import { formatCurrency } from '../../lib/utils/formatCurrency';
import { OrderStatus } from '../../types/order';
import { format } from 'date-fns';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const orderService = new OrderService();
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/login?redirectTo=/orders');
  }
  const orders = await orderService.getUserOrders(user.id);

  const getStatusLabel = (status: OrderStatus): string => {
    switch (status) {
      case OrderStatus.Pending: return 'Pending';
      case OrderStatus.Processing: return 'Processing';
      case OrderStatus.Shipped: return 'Shipped';
      case OrderStatus.Delivered: return 'Delivered';
      case OrderStatus.Completed: return 'Completed';
      case OrderStatus.Cancelled: return 'Cancelled';
      case OrderStatus.Refunded: return 'Refunded';
      default: return 'Unknown';
    }
  };

  const getStatusColor = (status: OrderStatus): string => {
    switch (status) {
      case OrderStatus.Pending: return 'bg-amber-500';
      case OrderStatus.Processing: return 'bg-sky-500';
      case OrderStatus.Shipped: return 'bg-purple-500';
      case OrderStatus.Delivered: return 'bg-emerald-500';
      case OrderStatus.Completed: return 'bg-emerald-600';
      case OrderStatus.Cancelled: return 'bg-red-500';
      case OrderStatus.Refunded: return 'bg-slate-500';
      default: return 'bg-slate-500';
    }
  };

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="py-12 text-center">
          <i className="bi bi-bag-x mb-4 block text-7xl text-slate-300"></i>
          <h2 className="mb-2 text-2xl font-bold text-slate-900">No Orders Found</h2>
          <p className="mb-6 text-slate-500">
            You haven&apos;t placed any orders yet. Start shopping to see your order history here.
          </p>
          <Link
            href="/products"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white no-underline transition"
          >
            <i className="bi bi-bag-plus mr-2"></i>
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="mb-0 text-3xl font-bold text-slate-900">
          <i className="bi bi-bag-check mr-2.5 text-berryfy-primary"></i>
          My Orders
        </h1>
        <span className="inline-flex items-center rounded-full bg-berryfy-primary px-3.5 py-1 text-sm font-semibold text-white">
          {orders.length} order{orders.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="mb-1 text-xl font-semibold text-slate-900">
                  <Link href={`/orders/${order.id}`} className="text-slate-900 no-underline hover:text-berryfy-primary">
                    Order #{order.referenceNumber || order.id}
                  </Link>
                </h2>
                <p className="mb-0 text-sm text-slate-500">
                  Placed on {format(new Date(order.createdAt), 'PPP')}
                </p>
                {order.isPaid && order.paidAt && (
                  <p className="mt-1 mb-0 text-xs text-emerald-600">
                    <i className="bi bi-check-circle-fill mr-1"></i>
                    Paid on {format(new Date(order.paidAt), 'PPP')}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-medium text-white ${getStatusColor(order.status)}`}
                >
                  {getStatusLabel(order.status)}
                </span>
                {order.isPaid ? (
                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    Paid
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    Unpaid
                  </span>
                )}
              </div>
            </div>
            
            <hr className="my-4 border-slate-200" />
            
            <div className="mb-4 space-y-3">
              {order.orderItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="mb-0.5 text-sm font-medium text-slate-900">{item.productName}</p>
                    <p className="mb-0 text-xs text-slate-500">
                      Quantity: {item.quantity} × ${item.unitPrice.toFixed(2)}
                      {item.discountAmount > 0 && (
                        <span className="ml-2 text-emerald-600">
                          (${item.discountAmount.toFixed(2)} discount)
                        </span>
                      )}
                    </p>
                  </div>
                  <p className="mb-0 text-sm font-semibold text-slate-900">
                    ${item.totalPrice.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            
            <hr className="my-4 border-slate-200" />
            
            <div className="mb-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subTotal)}</span>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>-{formatCurrency(order.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Shipping</span>
                <span>{formatCurrency(order.shippingAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Tax</span>
                <span>{formatCurrency(order.taxAmount)}</span>
              </div>
              <hr className="my-2 border-slate-200" />
              <div className="flex justify-between text-lg font-bold text-slate-900">
                <span>Total</span>
                <span className="text-berryfy-primary">{formatCurrency(order.total)}</span>
              </div>
            </div>
            
            <hr className="my-4 border-slate-200" />
            
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-900">Customer Information</h3>
                <div className="space-y-1 text-sm text-slate-500">
                  <p className="mb-0">
                    <i className="bi bi-envelope mr-2"></i>
                    {order.customerEmail}
                  </p>
                  {order.customerPhone && (
                    <p className="mb-0">
                      <i className="bi bi-telephone mr-2"></i>
                      {order.customerPhone}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-900">Shipping Details</h3>
                <div className="space-y-0.5 text-sm text-slate-500">
                  {order.shippingName && <p className="mb-0">{order.shippingName}</p>}
                  {order.shippingAddress1 && <p className="mb-0">{order.shippingAddress1}</p>}
                  {order.shippingAddress2 && <p className="mb-0">{order.shippingAddress2}</p>}
                  {(order.shippingCity || order.shippingState || order.shippingPostalCode) && (
                    <p className="mb-0">
                      {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}
                    </p>
                  )}
                  {order.shippingCountry && <p className="mb-0">{order.shippingCountry}</p>}
                </div>
              </div>
            </div>

            {(order.paymentProvider || order.paymentTransactionId) && (
              <>
                <hr className="my-4 border-slate-200" />
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-slate-900">Payment Information</h3>
                  <div className="space-y-1 text-sm text-slate-500">
                    {order.paymentProvider && (
                      <p className="mb-0">
                        <i className="bi bi-credit-card mr-2"></i>
                        Provider: {order.paymentProvider}
                      </p>
                    )}
                    {order.paymentTransactionId && (
                      <p className="mb-0">
                        <i className="bi bi-receipt mr-2"></i>
                        Transaction ID: {order.paymentTransactionId}
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      
      <div className="mt-8 flex justify-center">
        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
        >
          <i className="bi bi-arrow-left mr-2"></i>
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
