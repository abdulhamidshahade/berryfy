import Link from 'next/link';
import { OrderService } from '../../lib/services/order/service';
import { PaymentService } from '../../lib/services/payment/service';
import { getPaymentBillingData } from '../../lib/utils/payment-storage';
import { getCheckoutData } from '../../lib/utils/checkout-storage';
import { OrderStatus } from '../../types/order';
import type { CreateStripePaymentIntentResponse } from '../../types/payment';
import StripePaymentCheckout, { type BillingDefaults } from '../../components/payment/StripePaymentCheckout';

export const dynamic = 'force-dynamic';

interface PaymentPageProps {
  searchParams: Promise<{
    orderId?: string;
    error?: string;
  }>;
}

export default async function PaymentPage({ searchParams }: PaymentPageProps) {
  const params = await searchParams;
  const parsedOrderId = params.orderId ? Number.parseInt(params.orderId, 10) : NaN;
  const hasValidOrderId = Number.isInteger(parsedOrderId) && parsedOrderId > 0;
  const queryError = params.error;

  let order = null;
  let orderLoadError: string | undefined;

  if (hasValidOrderId) {
    try {
      const orderService = new OrderService();
      order = await orderService.getById(parsedOrderId);
    } catch (err) {
      console.error('Error fetching order details:', err);
      orderLoadError = 'We could not load this order. Please return to your orders and try again.';
    }
  } else {
    orderLoadError = 'An order ID is required to complete payment.';
  }

  const savedPaymentData = await getPaymentBillingData();
  const savedCheckoutData = await getCheckoutData();

  const initialBilling: BillingDefaults = {
    payerName:
      savedPaymentData?.payerName ||
      order?.shippingName ||
      (savedCheckoutData ? `${savedCheckoutData.firstName} ${savedCheckoutData.lastName}`.trim() : ''),
    payerEmail:
      savedPaymentData?.payerEmail ||
      order?.customerEmail ||
      savedCheckoutData?.email ||
      '',
    billingAddress1:
      savedPaymentData?.billingAddress1 ||
      order?.shippingAddress1 ||
      savedCheckoutData?.address ||
      '',
    billingAddress2:
      savedPaymentData?.billingAddress2 ||
      order?.shippingAddress2 ||
      savedCheckoutData?.address2 ||
      '',
    billingCity:
      savedPaymentData?.billingCity ||
      order?.shippingCity ||
      savedCheckoutData?.city ||
      '',
    billingState:
      savedPaymentData?.billingState ||
      order?.shippingState ||
      savedCheckoutData?.state ||
      '',
    billingPostalCode:
      savedPaymentData?.billingPostalCode ||
      order?.shippingPostalCode ||
      savedCheckoutData?.zipCode ||
      '',
    billingCountry:
      savedPaymentData?.billingCountry ||
      order?.shippingCountry ||
      savedCheckoutData?.country ||
      'US',
  };

  const isOrderAlreadyPaid = Boolean(order && (order.isPaid || order.status !== OrderStatus.Pending));

  let stripeIntent: CreateStripePaymentIntentResponse | null = null;
  let intentError: string | undefined = queryError;

  if (order && !isOrderAlreadyPaid) {
    try {
      const paymentService = new PaymentService();
      stripeIntent = await paymentService.createStripePaymentIntent({
        orderId: order.id,
        payerName: initialBilling.payerName || undefined,
        payerEmail: initialBilling.payerEmail || undefined,
        billingAddress1: initialBilling.billingAddress1 || undefined,
        billingAddress2: initialBilling.billingAddress2 || undefined,
        billingCity: initialBilling.billingCity || undefined,
        billingState: initialBilling.billingState || undefined,
        billingPostalCode: initialBilling.billingPostalCode || undefined,
        billingCountry: initialBilling.billingCountry || 'US',
      });
    } catch (err) {
      console.error('Error initializing Stripe PaymentIntent:', err);
      intentError =
        err instanceof Error
          ? err.message
          : 'Unable to initialize Stripe checkout. Please try again.';
    }
  }

  const total = order?.total ?? 0;
  const hasSavedData = Boolean(savedPaymentData || savedCheckoutData || order);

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
            <li>
              <Link
                href={order ? `/checkout/order?id=${order.id}` : '/checkout/order'}
                className="text-berryfy-primary no-underline hover:underline"
              >
                Order Review
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-slate-700" aria-current="page">Payment</li>
          </ol>
        </nav>

        {!isOrderAlreadyPaid && order && (
          <div className="mb-6 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center">
                <i className="bi bi-info-circle-fill mr-2.5 shrink-0"></i>
                <div>
                  <strong>Need to make changes?</strong> You can still modify your cart items before completing payment.
                </div>
              </div>
              <Link
                href="/cart"
                className="inline-flex shrink-0 items-center rounded-lg border border-berryfy-primary bg-white px-3 py-1.5 text-xs font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
              >
                <i className="bi bi-cart mr-1.5"></i> Edit Cart
              </Link>
            </div>
          </div>
        )}

        {/* Payment progress stepper */}
        <div className="mb-8 overflow-x-auto">
          <div className="mx-auto flex min-w-[320px] max-w-2xl items-center justify-center text-center">
            <div className="flex items-center text-berryfy-primary">
              <i className="bi bi-check-circle-fill mr-1 sm:mr-2"></i>
              <span className="text-xs font-medium sm:text-sm">Cart</span>
            </div>
            <div className="mx-2 min-w-6 flex-1 border-t-2 border-berryfy-primary sm:mx-3"></div>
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
            <div className="flex items-center text-slate-700">
              <span className="text-xs font-semibold sm:text-sm">Payment</span>
            </div>
          </div>
        </div>

        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-slate-900 sm:text-4xl">Secure Payment</h1>
          <p className="text-slate-500">Complete your purchase securely with Stripe</p>
        </div>

        {orderLoadError || !order ? (
          <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <i className="bi bi-exclamation-circle-fill mb-3 inline-block text-4xl text-red-500"></i>
            <h2 className="mb-2 text-xl font-semibold text-slate-900">Order Unavailable</h2>
            <p className="mb-6 text-sm text-slate-600">{orderLoadError || 'Order not found.'}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/orders"
                className="btn-berryfy inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline"
              >
                View My Orders
              </Link>
              <Link
                href="/cart"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline hover:bg-slate-50"
              >
                Return to Cart
              </Link>
            </div>
          </div>
        ) : isOrderAlreadyPaid ? (
          <div className="mx-auto max-w-xl rounded-xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <i className="bi bi-check-circle-fill mb-3 inline-block text-4xl text-emerald-600"></i>
            <h2 className="mb-2 text-xl font-semibold text-slate-900">
              {order.isPaid ? 'Order Already Paid' : 'Order Is Not Awaiting Payment'}
            </h2>
            <p className="mb-6 text-sm text-slate-600">
              Order #{order.referenceNumber || order.id} does not require additional payment.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href={`/orders/${order.id}`}
                className="btn-berryfy inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline"
              >
                View Order Details
              </Link>
              <Link
                href="/profile/payments"
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline hover:bg-slate-50"
              >
                Payment History
              </Link>
            </div>
          </div>
        ) : (
          <>
            {hasSavedData && !intentError && (
              <div
                className="mb-6 flex items-center rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
                role="status"
              >
                <i className="bi bi-info-circle-fill mr-3 shrink-0"></i>
                <div>
                  Your billing information has been pre-filled from your checkout details. You can modify any field before paying.
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-200 bg-white px-6 py-4">
                    <h5 className="mb-0.5 text-lg font-semibold text-slate-900">Payment Information</h5>
                    <p className="mb-0 text-sm text-slate-500">
                      Choose a payment method and complete your Stripe payment
                    </p>
                  </div>

                  <div className="p-6">
                    <StripePaymentCheckout
                      orderId={order.id}
                      orderTotal={order.total}
                      orderReference={order.referenceNumber}
                      initialBilling={initialBilling}
                      initialIntent={stripeIntent}
                      initialError={intentError}
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="sticky top-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-200 bg-white px-6 py-4">
                    <h5 className="mb-0 text-base font-semibold text-slate-900">Payment Summary</h5>
                  </div>

                  <div className="p-6">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Subtotal</span>
                        <span className="font-medium text-slate-900">${order.subTotal.toFixed(2)}</span>
                      </div>
                      {order.discountTotal > 0 && (
                        <div className="flex justify-between text-emerald-600">
                          <span className="font-medium">Discount</span>
                          <span className="font-medium">-${order.discountTotal.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Shipping</span>
                        <span className="font-medium text-slate-900">${order.shippingAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Tax</span>
                        <span className="font-medium text-slate-900">${order.taxAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
                        <span>Total</span>
                        <span className="text-berryfy-primary">${total.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-slate-200 pt-5">
                      <h6 className="mb-1.5 text-sm font-semibold text-slate-900">Order Details</h6>
                      <p className="mb-0 text-sm text-slate-500">
                        Order ID: <span className="font-medium text-slate-800">{order.id}</span>
                      </p>
                      {order.referenceNumber && (
                        <p className="mb-0 mt-1 text-sm text-slate-500">
                          Reference: <span className="font-medium text-slate-800">{order.referenceNumber}</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-5 space-y-1.5 border-t border-slate-200 pt-5 text-xs text-slate-500">
                      <div className="flex items-center">
                        <i className="bi bi-shield-check mr-2 text-emerald-600"></i>
                        <span>256-bit TLS encryption</span>
                      </div>
                      <div className="flex items-center">
                        <i className="bi bi-lock mr-2 text-emerald-600"></i>
                        <span>PCI-DSS Level 1 certified via Stripe</span>
                      </div>
                      <div className="flex items-center">
                        <i className="bi bi-arrow-repeat mr-2 text-emerald-600"></i>
                        <span>3D Secure (SCA) supported automatically</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
