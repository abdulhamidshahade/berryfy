import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPaymentById, updatePaymentStatus } from '../../../../../lib/actions/payment-actions';
import { PaymentStatus, PaymentMethod, Payment } from '../../../../../types/payment';

interface Props {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function UpdatePaymentPage({ params, searchParams }: Props) {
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

  const getStatusText = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.Pending:
        return 'Pending';
      case PaymentStatus.Processing:
        return 'Processing';
      case PaymentStatus.Completed:
        return 'Completed';
      case PaymentStatus.Failed:
        return 'Failed';
      case PaymentStatus.Cancelled:
        return 'Cancelled';
      case PaymentStatus.Refunded:
        return 'Refunded';
      case PaymentStatus.PartiallyRefunded:
        return 'Partially Refunded';
      case PaymentStatus.Disputed:
        return 'Disputed';
      case PaymentStatus.Expired:
        return 'Expired';
      default:
        return 'Unknown';
    }
  };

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

  async function handleUpdatePaymentStatus(formData: FormData) {
    'use server';
    await updatePaymentStatus(formData);
  }

  const statusBadgeClass =
    payment.status === PaymentStatus.Completed
      ? 'bg-emerald-100 text-emerald-800'
      : payment.status === PaymentStatus.Failed
        ? 'bg-red-100 text-red-800'
        : payment.status === PaymentStatus.Processing
          ? 'bg-amber-100 text-amber-900'
          : 'bg-slate-200 text-slate-700';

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
            <i className="bi bi-pencil mr-2 text-amber-500"></i>
            Update Payment Status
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
              <div className="text-xs font-medium text-slate-500">Amount</div>
              <p className="mt-0.5 text-lg font-bold text-emerald-600">
                ${payment.amount.toFixed(2)} {payment.currency}
              </p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Current Status</div>
              <div className="mt-1">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass}`}
                >
                  {getStatusText(payment.status)}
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
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">
              <i className="bi bi-gear mr-2 text-berryfy-primary"></i>
              Update Status
            </h5>
          </div>
          <div className="p-6">
            <form action={handleUpdatePaymentStatus} className="space-y-5">
              <input type="hidden" name="id" value={payment.id} />

              <div>
                <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-slate-700">
                  New Status <span className="text-red-600">*</span>
                </label>
                <select
                  name="status"
                  id="status"
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                  required
                  defaultValue={payment.status}
                >
                  <option value={PaymentStatus.Pending}>Pending</option>
                  <option value={PaymentStatus.Processing}>Processing</option>
                  <option value={PaymentStatus.Completed}>Completed</option>
                  <option value={PaymentStatus.Failed}>Failed</option>
                  <option value={PaymentStatus.Cancelled}>Cancelled</option>
                  <option value={PaymentStatus.Refunded}>Refunded</option>
                  <option value={PaymentStatus.PartiallyRefunded}>Partially Refunded</option>
                  <option value={PaymentStatus.Disputed}>Disputed</option>
                  <option value={PaymentStatus.Expired}>Expired</option>
                </select>
                <p className="mt-1.5 text-xs text-slate-500">
                  Select the new status for this payment transaction.
                </p>
              </div>

              <div>
                <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Notes
                </label>
                <textarea
                  name="notes"
                  id="notes"
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                  rows={4}
                  placeholder="Add any notes about this status change..."
                  defaultValue={payment.notes || ''}
                ></textarea>
                <p className="mt-1.5 text-xs text-slate-500">
                  Optional notes explaining the reason for the status change.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50"
                >
                  <i className="bi bi-check-circle mr-2"></i>
                  Update Status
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
