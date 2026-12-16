import Link from 'next/link';
import { OrderService } from '../../../lib/services/order/service';
import { redirect } from 'next/navigation';
import { formatCurrency } from '../../../lib/utils/formatCurrency';

interface OrderReviewPageProps {
  searchParams: Promise<{
    id?: string;
  }>;
}
export const dynamic = 'force-dynamic';
export default async function OrderReviewPage({ searchParams }: OrderReviewPageProps) {

  const resolvedSearchParams = await searchParams;

  if (!resolvedSearchParams.id) {
    redirect('/cart?error=' + encodeURIComponent('Order ID is required to view order details.'));
  }

  let order = null;
  try {
    const orderService = new OrderService();
    order = await orderService.getById(parseInt(resolvedSearchParams.id));
  } catch (error) {
    console.error('Error fetching order:', error);
    redirect('/cart?error=' + encodeURIComponent('Unable to find the requested order. Please try again.'));
  }

  if (!order) {
    redirect('/cart?error=' + encodeURIComponent('Order not found. Please check your order details.'));
  }

  return (
    <div className="min-h-screen bg-berryfy-bg-light">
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
              <Link href="/products" className="text-berryfy-primary no-underline hover:underline">Products</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/cart" className="text-berryfy-primary no-underline hover:underline">Cart</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/checkout" className="text-berryfy-primary no-underline hover:underline">Checkout</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-slate-700" aria-current="page">Order Review</li>
          </ol>
        </nav>

        {/* Checkout progress stepper — scrollable on small screens */}
        <div className="mb-8 overflow-x-auto">
          <div className="mx-auto flex min-w-[360px] max-w-2xl items-center justify-center text-center">
            <div className="flex items-center text-berryfy-primary">
              <i className="bi bi-check-circle-fill mr-1 sm:mr-2"></i>
              <span className="text-xs font-medium sm:text-sm">Checkout</span>
            </div>
            <div className="mx-2 min-w-6 flex-1 border-t-2 border-berryfy-primary sm:mx-3"></div>
            <div className="flex items-center text-berryfy-primary">
              <i className="bi bi-check-circle-fill mr-1 sm:mr-2"></i>
              <span className="text-xs font-medium sm:text-sm">Order Review</span>
            </div>
            <div className="mx-2 min-w-6 flex-1 border-t border-slate-300 sm:mx-3"></div>
            <div className="flex items-center text-slate-400">
              <span className="text-xs font-medium sm:text-sm">Payment</span>
            </div>
            <div className="mx-2 min-w-6 flex-1 border-t border-slate-300 sm:mx-3"></div>
            <div className="flex items-center text-slate-400">
              <span className="text-xs sm:text-sm">Confirmation</span>
            </div>
          </div>
        </div>

        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-slate-900 sm:text-4xl">Order Review</h1>
          <p className="text-slate-500">Please review your order details before proceeding to payment</p>
        </div>

        <div className="mx-auto max-w-3xl">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-white px-6 py-4">
              <h5 className="mb-0 text-lg font-semibold text-slate-900">Order #{order.id}</h5>
            </div>

            <div className="p-6">
              <div className="divide-y divide-slate-200">
                {order.orderItems.map((item: any) => (
                  <div key={item.id} className="flex items-center py-4 first:pt-0 last:pb-0">
                    <div className="mr-4 shrink-0">
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-100">
                        <i className="bi bi-image text-2xl text-slate-400"></i>
                      </div>
                    </div>

                    <div className="flex-1">
                      <div className="mb-1 flex items-start justify-between gap-2">
                        <h6 className="mb-0 text-sm font-semibold text-slate-900">{item.productName}</h6>
                        <span className="text-sm font-semibold text-slate-900">{formatCurrency(item.totalPrice)}</span>
                      </div>
                      <div className="flex flex-wrap items-start justify-between gap-2 text-xs text-slate-500 sm:items-center">
                        <span>Qty {item.quantity}</span>
                        <span>{formatCurrency(item.unitPrice)} each</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50/60 px-6 py-5">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span className="font-medium">Subtotal</span>
                  <span className="font-medium text-slate-900">{formatCurrency(order.subTotal)}</span>
                </div>
                {order.discountTotal > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span className="font-medium">Discount</span>
                    <span className="font-medium">-{formatCurrency(order.discountTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span className="font-medium">Shipping</span>
                  <span className="font-medium text-slate-900">{formatCurrency(order.shippingAmount)}</span>
                </div>
                <div className="flex justify-between pb-2 text-slate-600">
                  <span className="font-medium">Tax</span>
                  <span className="font-medium text-slate-900">{formatCurrency(order.taxAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
                  <span>Total</span>
                  <span className="text-berryfy-primary">{formatCurrency(order.total)}</span>
                </div>
              </div>

              <div className="mt-5">
                <Link
                  href={`/payment?orderId=${order.id}&amount=${order.total}`}
                  className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-base font-medium text-white no-underline transition"
                >
                  Continue to Payment
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
