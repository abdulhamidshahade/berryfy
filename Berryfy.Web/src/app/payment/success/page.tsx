import Link from 'next/link';
import {
  confirmStripePayment,
  getPaymentByOrderId,
  getPaymentByTransactionId,
} from '../../../lib/actions/payment-actions';
import { PaymentMethod, PaymentStatus, type Payment } from '../../../types/payment';

export const dynamic = 'force-dynamic';

interface PaymentSuccessPageProps {
  searchParams: Promise<{
    transactionId?: string;
    orderId?: string;
    payment_intent?: string;
    redirect_status?: string;
  }>;
}

function formatPaymentMethod(payment: Payment): string {
  const brand = payment.cardBrand ? `${payment.cardBrand} ` : '';
  const base =
    payment.method === PaymentMethod.CreditCard
      ? `${brand}Credit Card`
      : payment.method === PaymentMethod.DebitCard
      ? `${brand}Debit Card`
      : payment.method === PaymentMethod.DigitalWallet
      ? 'Digital Wallet'
      : payment.method === PaymentMethod.BankTransfer
      ? 'Bank Transfer'
      : payment.method === PaymentMethod.PayPal
      ? 'PayPal'
      : 'Stripe Payment';

  return payment.cardLast4 ? `${base} ending in ${payment.cardLast4}` : base;
}

export default async function PaymentSuccessPage({ searchParams }: PaymentSuccessPageProps) {
  const params = await searchParams;
  const paymentIntentId = params.payment_intent;
  const transactionId = params.transactionId;
  const orderId = params.orderId;

  let payment: Payment | null = null;
  let statusMessage: string | undefined;
  let verificationError: string | undefined;

  if (paymentIntentId) {
    try {
      const confirmed = await confirmStripePayment(paymentIntentId);
      payment = confirmed.payment ?? null;
      statusMessage = confirmed.message;
    } catch (error) {
      console.error('Error verifying Stripe payment:', error);
      verificationError =
        error instanceof Error ? error.message : 'Unable to verify payment status with Stripe.';
    }
  }

  if (!payment && transactionId) {
    try {
      payment = await getPaymentByTransactionId(transactionId);
    } catch (error) {
      console.error('Error fetching payment by transaction ID:', error);
    }
  }

  if (!payment && orderId) {
    const parsedOrderId = Number.parseInt(orderId, 10);
    if (!Number.isNaN(parsedOrderId)) {
      try {
        payment = await getPaymentByOrderId(parsedOrderId);
      } catch (error) {
        console.error('Error fetching payment by order ID:', error);
      }
    }
  }

  const effectiveOrderId = payment?.orderId ? String(payment.orderId) : orderId;
  const isCompleted = payment?.status === PaymentStatus.Completed;
  const isProcessing = payment?.status === PaymentStatus.Processing;
  const isFailed =
    Boolean(verificationError) ||
    payment?.status === PaymentStatus.Failed ||
    payment?.status === PaymentStatus.Cancelled ||
    (!payment && params.redirect_status === 'failed');

  return (
    <div className="flex min-h-screen items-center bg-berryfy-bg-light py-12">
      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-10">
          <div className="mb-6">
            {isCompleted ? (
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
                <i className="bi bi-check-circle-fill text-5xl text-emerald-600"></i>
              </div>
            ) : isProcessing ? (
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
                <i className="bi bi-hourglass-split text-5xl text-amber-600"></i>
              </div>
            ) : (
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
                <i className="bi bi-exclamation-circle-fill text-5xl text-red-600"></i>
              </div>
            )}
          </div>

          <h1 className="mb-3 text-3xl font-bold text-slate-900">
            {isCompleted
              ? 'Thank you for your purchase!'
              : isProcessing
              ? 'Payment is Processing'
              : isFailed
              ? 'Payment Could Not Be Completed'
              : 'Payment Status Pending'}
          </h1>

          <p className="mb-8 text-base text-slate-500">
            {isCompleted
              ? 'Your Stripe payment has been verified and confirmed. We appreciate your business!'
              : isProcessing
              ? 'Your payment is being processed by your bank or payment provider. Your order will be confirmed automatically as soon as it settles.'
              : verificationError ||
                payment?.errorMessage ||
                statusMessage ||
                'Your payment has not been completed yet. You can return to checkout to try another payment method.'}
          </p>

          {payment && (
            <div className="mb-6 rounded-xl bg-slate-50 p-5 text-left">
              <h5 className="mb-4 text-center text-base font-semibold text-slate-900">Payment Details</h5>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <small className="block text-xs text-slate-500">Transaction ID</small>
                  <span className="text-sm font-medium text-slate-900">{payment.transactionId}</span>
                </div>
                <div>
                  <small className="block text-xs text-slate-500">Amount</small>
                  <span className="text-sm font-medium text-slate-900">
                    ${payment.amount.toFixed(2)} {payment.currency}
                  </span>
                </div>
                <div>
                  <small className="block text-xs text-slate-500">Payment Method</small>
                  <span className="text-sm font-medium text-slate-900">
                    {formatPaymentMethod(payment)}
                  </span>
                </div>
                <div>
                  <small className="block text-xs text-slate-500">Payment Date</small>
                  <span className="text-sm font-medium text-slate-900">
                    {new Date(payment.completedAt || payment.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {effectiveOrderId && isCompleted && (
            <div className="mb-6 rounded-xl bg-indigo-50 p-5">
              <h5 className="mb-1.5 text-base font-semibold text-berryfy-primary">Order Confirmation</h5>
              <p className="mb-1 text-sm text-slate-700">Your order has been confirmed!</p>
              <p className="mb-0 text-sm text-slate-900">
                <strong>Order ID:</strong> {effectiveOrderId}
              </p>
            </div>
          )}

          {isCompleted && (
            <div className="mb-6 rounded-xl border border-slate-200 p-5 text-left">
              <h5 className="mb-4 text-base font-semibold text-slate-900">What happens next?</h5>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                    <span className="text-xs font-bold text-berryfy-primary">1</span>
                  </div>
                  <div>
                    <h6 className="mb-0.5 text-sm font-semibold text-slate-900">Receipt &amp; Confirmation</h6>
                    <p className="mb-0 text-xs text-slate-500">
                      Your payment receipt is ready in your account and via Stripe receipt email.
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                    <span className="text-xs font-bold text-berryfy-primary">2</span>
                  </div>
                  <div>
                    <h6 className="mb-0.5 text-sm font-semibold text-slate-900">Order Processing</h6>
                    <p className="mb-0 text-xs text-slate-500">
                      Your order is now in processing and being prepared for shipment.
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                    <span className="text-xs font-bold text-berryfy-primary">3</span>
                  </div>
                  <div>
                    <h6 className="mb-0.5 text-sm font-semibold text-slate-900">Shipping Updates</h6>
                    <p className="mb-0 text-xs text-slate-500">
                      Track order progress anytime from your orders dashboard.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-3">
            {!isCompleted && !isProcessing && effectiveOrderId && (
              <Link
                href={`/payment?orderId=${effectiveOrderId}`}
                className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-base font-medium text-white no-underline transition"
              >
                <i className="bi bi-arrow-clockwise mr-2"></i>
                Try Payment Again
              </Link>
            )}

            {effectiveOrderId && (isCompleted || isProcessing) && (
              <Link
                href={`/orders/${effectiveOrderId}`}
                className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-base font-medium text-white no-underline transition"
              >
                <i className="bi bi-receipt mr-2"></i>
                View Order Details
                <i className="bi bi-arrow-right ml-2"></i>
              </Link>
            )}

            {payment && isCompleted && (
              <Link
                href={`/api/receipts/${payment.id}/download`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-lg border border-emerald-500 bg-white px-4 py-2.5 text-sm font-medium text-emerald-700 no-underline transition hover:bg-emerald-50"
              >
                <i className="bi bi-download mr-2"></i>
                Download Receipt
              </Link>
            )}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                href="/products"
                className="inline-flex w-full items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
              >
                Continue Shopping
              </Link>
              <Link
                href="/profile/payments"
                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
              >
                Payment History
              </Link>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5 text-xs text-slate-500">
            <p className="mb-1 font-semibold text-slate-700">Need help?</p>
            <p className="mb-0">
              Contact our support team at{' '}
              <a
                href="mailto:support@berryfy.org"
                className="font-medium text-berryfy-primary no-underline hover:underline"
              >
                support@berryfy.org
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
