import Link from 'next/link';
import { getAllPayments } from '../../../lib/actions/payment-actions';
import { PaymentStatus, PaymentMethod, Payment } from '../../../types/payment';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';

interface AdminPaymentsPageProps {
  searchParams: Promise<{
    page?: string;
    success?: string;
    error?: string;
  }>;
}

export default async function AdminPaymentsPage({ searchParams }: AdminPaymentsPageProps) {
  const params = await searchParams;
  const page = parseInt(params.page || '1');
  const success = params.success;
  const error = params.error;

  const payments = await getAllPayments();

  const getStatusBadgeClass = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.Completed:
        return 'bg-emerald-100 text-emerald-800';
      case PaymentStatus.Processing:
        return 'bg-amber-100 text-amber-900';
      case PaymentStatus.Failed:
        return 'bg-red-100 text-red-800';
      case PaymentStatus.Cancelled:
        return 'bg-slate-200 text-slate-700';
      case PaymentStatus.Refunded:
        return 'bg-sky-100 text-sky-800';
      case PaymentStatus.PartiallyRefunded:
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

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

  const completedPayments = payments.filter((p: Payment) => p.status === PaymentStatus.Completed);
  const totalRevenue = completedPayments.reduce((sum: number, p: Payment) => sum + p.amount, 0);
  const processingPayments = payments.filter((p: Payment) => p.status === PaymentStatus.Processing);
  const failedPayments = payments.filter((p: Payment) => p.status === PaymentStatus.Failed);

  return (
    <div className="w-full space-y-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payment Management</h1>
          <p className="mt-1 text-sm text-slate-500">Track and manage payment transactions</p>
        </div>
        <Link
          href="/admin/reports"
          className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-indigo-50"
        >
          <i className="bi bi-download mr-2"></i>
          Export Payments
        </Link>
      </div>

      {success && (
        <DismissibleAlert variant="success">
          <i className="bi bi-check-circle-fill mr-2"></i>
          {decodeURIComponent(success)}
        </DismissibleAlert>
      )}

      {error && (
        <DismissibleAlert variant="danger">
          <i className="bi bi-exclamation-triangle-fill mr-2"></i>
          {decodeURIComponent(error)}
        </DismissibleAlert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-emerald-600 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h6 className="text-sm font-medium text-emerald-100">Total Revenue</h6>
              <h4 className="mt-1 text-2xl font-bold">${totalRevenue.toFixed(2)}</h4>
            </div>
            <i className="bi bi-currency-dollar text-4xl opacity-75"></i>
          </div>
        </div>

        <div className="berryfy-gradient rounded-xl p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h6 className="text-sm font-medium text-indigo-100">Total Payments</h6>
              <h4 className="mt-1 text-2xl font-bold">{payments.length}</h4>
            </div>
            <i className="bi bi-credit-card text-4xl opacity-75"></i>
          </div>
        </div>

        <div className="rounded-xl bg-amber-400 p-5 text-slate-900 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h6 className="text-sm font-medium text-amber-950">Processing</h6>
              <h4 className="mt-1 text-2xl font-bold">{processingPayments.length}</h4>
            </div>
            <i className="bi bi-clock text-4xl opacity-75"></i>
          </div>
        </div>

        <div className="rounded-xl bg-red-600 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h6 className="text-sm font-medium text-red-100">Failed</h6>
              <h4 className="mt-1 text-2xl font-bold">{failedPayments.length}</h4>
            </div>
            <i className="bi bi-x-circle text-4xl opacity-75"></i>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:items-center">
          <h5 className="text-base font-semibold text-slate-900">Payment Transactions</h5>
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-berryfy-primary">
            {payments.length} total
          </span>
        </div>

        <div className="p-5">
          {payments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Transaction ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {payments.slice((page - 1) * 10, page * 10).map((payment: Payment) => (
                    <tr key={payment.id} className="transition hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-900">
                            {payment.transactionId}
                          </span>
                          {payment.orderId && (
                            <small className="text-xs text-slate-500">
                              Order: {payment.orderId}
                            </small>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-900">
                            {payment.payerName || 'N/A'}
                          </span>
                          <small className="text-xs text-slate-500">
                            {payment.payerEmail || 'N/A'}
                          </small>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">
                            ${payment.amount.toFixed(2)}
                          </span>
                          <small className="text-xs text-slate-500">{payment.currency}</small>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="text-slate-800">{getMethodText(payment.method)}</span>
                          {payment.cardLast4 && (
                            <small className="text-xs text-slate-500">
                              ****{payment.cardLast4}
                            </small>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                            payment.status
                          )}`}
                        >
                          {getStatusText(payment.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="text-slate-800">
                            {new Date(payment.createdAt).toLocaleDateString()}
                          </span>
                          <small className="text-xs text-slate-500">
                            {new Date(payment.createdAt).toLocaleTimeString()}
                          </small>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center" role="group">
                          <Link
                            href={`/admin/payments/${payment.id}`}
                            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-2.5 py-1.5 text-xs text-berryfy-primary transition hover:bg-indigo-50"
                            title="View Details"
                          >
                            <i className="bi bi-eye"></i>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center">
              <i className="bi bi-credit-card-2-front mb-3 block text-6xl text-slate-300"></i>
              <h5 className="text-lg font-semibold text-slate-600">No payments found</h5>
              <p className="mt-1 text-sm text-slate-500">No payment transactions available.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
