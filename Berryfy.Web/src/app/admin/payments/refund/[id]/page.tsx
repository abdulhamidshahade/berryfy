import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPaymentById, refundPayment } from '../../../../../lib/actions/payment-actions';
import { PaymentStatus, PaymentMethod, Payment } from '../../../../../types/payment';

interface Props {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function RefundPaymentPage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const paymentId = parseInt(resolvedParams.id);

  if (isNaN(paymentId)) {
    notFound();
  }

  let payment: Payment;
  try {
    payment = await getPaymentById(paymentId);
  } catch (error) {
    console.error('Failed to load payment:', error);
    notFound();
  }

  if (
    payment.status !== PaymentStatus.Completed &&
    payment.status !== PaymentStatus.PartiallyRefunded
  ) {
    notFound();
  }

  const alreadyRefunded = payment.refundedAmount ?? 0;
  const remainingRefundable = Math.max(0, Number((payment.amount - alreadyRefunded).toFixed(2)));
  if (remainingRefundable <= 0) {
    notFound();
  }

  const getMethodText = (method: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.CreditCard:
        return 'Credit Card';
      case PaymentMethod.DebitCard:
        return 'Debit Card';
      case PaymentMethod.PayPal:
        return 'PayPal';
      case PaymentMethod.BankTransfer:
        return 'Bank Transfer';
      case PaymentMethod.DigitalWallet:
        return 'Digital Wallet';
      case PaymentMethod.Cryptocurrency:
        return 'Cryptocurrency';
      case PaymentMethod.GiftCard:
        return 'Gift Card';
      case PaymentMethod.StoreCredit:
        return 'Store Credit';
      case PaymentMethod.CashOnDelivery:
        return 'Cash on Delivery';
      default:
        return 'Other';
    }
  };

  async function handleRefundPayment(formData: FormData) {
    'use server';
    await refundPayment(formData);
  }

  return (
    <div className="w-full space-y-6 py-4">
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/payments/${payment.id}`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50"
          title="Back to Payment Details"
        >
          <i className="bi bi-arrow-left"></i>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            <i className="bi bi-arrow-return-left mr-2 text-amber-500"></i>
            Refund Payment
          </h1>
          <p className="text-sm text-slate-500">Transaction ID: {payment.transactionId}</p>
        </div>
      </div>

      <div className="mx-auto max-w-2xl space-y-6">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">
              <i className="bi bi-info-circle mr-2 text-berryfy-primary"></i>
              Payment Information
            </h5>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 text-sm md:grid-cols-2">
            <div>
              <div className="text-xs font-medium text-slate-500">Original Amount</div>
              <p className="mt-0.5 text-lg font-bold text-emerald-600">
                ${payment.amount.toFixed(2)} {payment.currency}
              </p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Status</div>
              <div className="mt-1">
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  Completed
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Payment Method</div>
              <p className="mt-0.5 text-slate-800">{getMethodText(payment.method)}</p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Provider</div>
              <p className="mt-0.5 text-slate-800">{payment.provider}</p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Customer</div>
              <p className="mt-0.5 text-slate-800">{payment.payerName || 'N/A'}</p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Email</div>
              <p className="mt-0.5 text-slate-800">{payment.payerEmail || 'N/A'}</p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Processing Fee</div>
              <p className="mt-0.5 text-slate-800">${payment.processingFee.toFixed(2)}</p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Net Amount</div>
              <p className="mt-0.5 text-slate-800">${payment.netAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">
              <i className="bi bi-arrow-return-left mr-2 text-amber-500"></i>
              Refund Details
            </h5>
          </div>
          <div className="p-6">
            <form action={handleRefundPayment} className="space-y-5">
              <input type="hidden" name="id" value={payment.id} />

              <div>
                <label
                  htmlFor="refundAmount"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Refund Amount <span className="text-red-600">*</span>
                </label>
                <div className="flex">
                  <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-600">
                    $
                  </span>
                  <input
                    type="number"
                    name="refundAmount"
                    id="refundAmount"
                    className="block w-full rounded-r-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                    step="0.01"
                    min="0.01"
                    max={remainingRefundable}
                    defaultValue={remainingRefundable}
                    required
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Enter the amount to refund (remaining refundable: ${remainingRefundable.toFixed(2)}
                  {alreadyRefunded > 0 ? `, already refunded: $${alreadyRefunded.toFixed(2)}` : ''})
                </p>
              </div>

              <div>
                <label htmlFor="reason" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Refund Reason <span className="text-red-600">*</span>
                </label>
                <select
                  name="reason"
                  id="reason"
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                  required
                >
                  <option value="">Select a reason...</option>
                  <option value="Customer Request">Customer Request</option>
                  <option value="Product Defect">Product Defect</option>
                  <option value="Wrong Item Shipped">Wrong Item Shipped</option>
                  <option value="Item Not Received">Item Not Received</option>
                  <option value="Duplicate Payment">Duplicate Payment</option>
                  <option value="Fraudulent Transaction">Fraudulent Transaction</option>
                  <option value="Technical Error">Technical Error</option>
                  <option value="Other">Other</option>
                </select>
                <p className="mt-1.5 text-xs text-slate-500">
                  Select the reason for this refund.
                </p>
              </div>

              <div
                role="alert"
                className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
              >
                <i className="bi bi-exclamation-triangle mr-2"></i>
                <strong>Warning:</strong> This action cannot be undone. The refund will be processed
                immediately.
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 shadow-xs transition hover:bg-amber-500"
                >
                  <i className="bi bi-arrow-return-left mr-2"></i>
                  Process Refund
                </button>
                <Link
                  href={`/admin/payments/${payment.id}`}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <i className="bi bi-x-circle mr-2"></i>
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
