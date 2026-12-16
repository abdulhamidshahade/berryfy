import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPaymentById, deletePayment } from '../../../../../lib/actions/payment-actions';
import { PaymentStatus, PaymentMethod, Payment } from '../../../../../types/payment';

interface Props {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DeletePaymentPage({ params, searchParams }: Props) {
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

  async function handleDeletePayment(formData: FormData) {
    'use server';
    await deletePayment(formData);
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
            <i className="bi bi-trash mr-2 text-red-600"></i>
            Delete Payment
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
              <div className="text-xs font-medium text-slate-500">Status</div>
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

            <div>
              <div className="text-xs font-medium text-slate-500">Created At</div>
              <p className="mt-0.5 text-slate-800">
                {new Date(payment.createdAt).toLocaleString()}
              </p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">Last Updated</div>
              <p className="mt-0.5 text-slate-800">
                {new Date(payment.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-red-300 bg-white shadow-sm">
          <div className="bg-red-600 px-5 py-4 text-white">
            <h5 className="text-base font-semibold">
              <i className="bi bi-exclamation-triangle mr-2"></i>
              Delete Confirmation
            </h5>
          </div>
          <div className="space-y-6 p-6">
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <h6 className="mb-1 font-semibold">
                <i className="bi bi-exclamation-triangle-fill mr-2"></i>
                Warning: This action cannot be undone!
              </h6>
              <p>
                You are about to permanently delete this payment record. This action will remove all
                payment data including transaction details, customer information, and billing
                details.
              </p>
            </div>

            <div>
              <h6 className="mb-3 text-sm font-semibold text-slate-800">What will be deleted:</h6>
              <ul className="space-y-2 text-sm text-slate-700">
                <li>
                  <i className="bi bi-check-circle mr-2 text-red-600"></i>
                  Payment transaction record
                </li>
                <li>
                  <i className="bi bi-check-circle mr-2 text-red-600"></i>
                  Customer billing information
                </li>
                <li>
                  <i className="bi bi-check-circle mr-2 text-red-600"></i>
                  Payment method details
                </li>
                <li>
                  <i className="bi bi-check-circle mr-2 text-red-600"></i>
                  Transaction history
                </li>
                <li>
                  <i className="bi bi-check-circle mr-2 text-red-600"></i>
                  All associated metadata and notes
                </li>
              </ul>
            </div>

            <form action={handleDeletePayment} className="space-y-5">
              <input type="hidden" name="id" value={payment.id} />

              <div>
                <label
                  htmlFor="confirmation"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Type &quot;DELETE&quot; to confirm <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="confirmation"
                  id="confirmation"
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/25"
                  placeholder="Type DELETE to confirm"
                  pattern="DELETE"
                  required
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Type &quot;DELETE&quot; (in uppercase) to confirm that you want to permanently
                  delete this payment.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-red-700"
                >
                  <i className="bi bi-trash mr-2"></i>
                  Delete Payment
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
