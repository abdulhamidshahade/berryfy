import Link from 'next/link';
import { getPaymentByTransactionId } from '../../../lib/actions/payment-actions';

interface PaymentSuccessPageProps {
  searchParams: Promise<{
    transactionId?: string;
    orderId?: string;
  }>;
}

export default async function PaymentSuccessPage({ searchParams }: PaymentSuccessPageProps) {
  const params = await searchParams;
  const transactionId = params.transactionId;
  const orderId = params.orderId;

  let payment = null;
  if (transactionId) {
    try {
      payment = await getPaymentByTransactionId(transactionId);
    } catch (error) {
      console.error('Error fetching payment:', error);
    }
  }

  return (
    <div className="flex min-h-screen items-center bg-berryfy-bg-light py-12">
      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-10">
          <div className="mb-6">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
              <i className="bi bi-check-circle-fill text-5xl text-emerald-600"></i>
            </div>
          </div>

          <h1 className="mb-3 text-3xl font-bold text-slate-900">
            Thank you for purchasing!
          </h1>
          
          <p className="mb-8 text-base text-slate-500">
            Your payment has been processed successfully. We appreciate your business!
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
                  <small className="block text-xs text-slate-500">Amount Paid</small>
                  <span className="text-sm font-medium text-slate-900">${payment.amount.toFixed(2)} {payment.currency}</span>
                </div>
                <div>
                  <small className="block text-xs text-slate-500">Payment Method</small>
                  <span className="text-sm font-medium text-slate-900">
                    {payment.method === 0 ? 'Credit Card' : 
                     payment.method === 1 ? 'Debit Card' : 
                     payment.method === 2 ? 'PayPal' : 'Other'}
                    {payment.cardLast4 && ` ending in ${payment.cardLast4}`}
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

          {orderId && (
            <div className="mb-6 rounded-xl bg-indigo-50 p-5">
              <h5 className="mb-1.5 text-base font-semibold text-berryfy-primary">Order Confirmation</h5>
              <p className="mb-1 text-sm text-slate-700">Your order has been confirmed!</p>
              <p className="mb-0 text-sm text-slate-900">
                <strong>Order ID:</strong> {orderId}
              </p>
            </div>
          )}

          <div className="mb-6 rounded-xl border border-slate-200 p-5 text-left">
            <h5 className="mb-4 text-base font-semibold text-slate-900">What happens next?</h5>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                  <span className="text-xs font-bold text-berryfy-primary">1</span>
                </div>
                <div>
                  <h6 className="mb-0.5 text-sm font-semibold text-slate-900">Confirmation Email</h6>
                  <p className="mb-0 text-xs text-slate-500">You&apos;ll receive a confirmation email with your receipt and order details.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                  <span className="text-xs font-bold text-berryfy-primary">2</span>
                </div>
                <div>
                  <h6 className="mb-0.5 text-sm font-semibold text-slate-900">Order Processing</h6>
                  <p className="mb-0 text-xs text-slate-500">Your order will be processed and prepared for shipment.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100">
                  <span className="text-xs font-bold text-berryfy-primary">3</span>
                </div>
                <div>
                  <h6 className="mb-0.5 text-sm font-semibold text-slate-900">Shipping Updates</h6>
                  <p className="mb-0 text-xs text-slate-500">You&apos;ll receive tracking information once your order ships.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3">
            {orderId && (
              <Link
                href="/orders"
                className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-base font-medium text-white no-underline transition"
              >
                <i className="bi bi-receipt mr-2"></i>
                View Order Details
                <i className="bi bi-arrow-right ml-2"></i>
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
                href="/profile"
                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
              >
                View Account
              </Link>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5 text-xs text-slate-500">
            <p className="mb-1 font-semibold text-slate-700">Need help?</p>
            <p className="mb-0">
              Contact our support team at{' '}
              <a href="mailto:support@berryfy.com" className="font-medium text-berryfy-primary no-underline hover:underline">
                support@berryfy.com
              </a>
              {' '}or visit our{' '}
              <Link href="/help" className="font-medium text-berryfy-primary no-underline hover:underline">
                Help Center
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
