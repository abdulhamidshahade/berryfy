import Link from 'next/link';
import { getMyPayments } from '../../../lib/actions/payment-actions';
import { PaymentStatus, PaymentMethod, Payment } from '../../../types/payment';

interface UserPaymentsPageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function UserPaymentsPage({ searchParams }: UserPaymentsPageProps) {
  const params = await searchParams;
  const page = parseInt(params.page || '1');
  const pageSize = 10;

  const payments = await getMyPayments(page, pageSize);

  const getStatusBadgeClass = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.Completed:
        return 'bg-emerald-100 text-emerald-800';
      case PaymentStatus.Processing:
        return 'bg-amber-100 text-amber-800';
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

  const getMethodIcon = (method: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.CreditCard:
      case PaymentMethod.DebitCard:
        return 'bi-credit-card';
      case PaymentMethod.PayPal:
        return 'bi-paypal';
      case PaymentMethod.BankTransfer:
        return 'bi-bank';
      case PaymentMethod.DigitalWallet:
        return 'bi-wallet2';
      case PaymentMethod.Cryptocurrency:
        return 'bi-currency-bitcoin';
      case PaymentMethod.GiftCard:
        return 'bi-gift';
      case PaymentMethod.StoreCredit:
        return 'bi-credit-card-2-front';
      case PaymentMethod.CashOnDelivery:
        return 'bi-cash-coin';
      default:
        return 'bi-credit-card';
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
          <li className="font-medium text-slate-700" aria-current="page">Payment History</li>
        </ol>
      </nav>

      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-slate-900">Payment History</h1>
          <p className="mb-0 text-sm text-slate-500">View your payment transactions and receipts</p>
        </div>
        <Link
          href="/profile"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
        >
          <i className="bi bi-arrow-left mr-2"></i>
          Back to Profile
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-emerald-600 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h6 className="mb-1 text-sm font-medium text-emerald-100">Total Spent</h6>
              <h4 className="mb-0 text-2xl font-bold">
                ${payments
                  .filter((p: Payment) => p.status === PaymentStatus.Completed)
                  .reduce((sum: number, p: Payment) => sum + p.amount, 0)
                  .toFixed(2)}
              </h4>
            </div>
            <i className="bi bi-currency-dollar text-4xl opacity-75"></i>
          </div>
        </div>

        <div className="berryfy-gradient rounded-xl p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h6 className="mb-1 text-sm font-medium text-indigo-100">Total Payments</h6>
              <h4 className="mb-0 text-2xl font-bold">{payments.length}</h4>
            </div>
            <i className="bi bi-receipt text-4xl opacity-75"></i>
          </div>
        </div>

        <div className="rounded-xl bg-amber-400 p-5 text-slate-900 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h6 className="mb-1 text-sm font-medium text-amber-950/80">Successful</h6>
              <h4 className="mb-0 text-2xl font-bold">
                {payments.filter((p: Payment) => p.status === PaymentStatus.Completed).length}
              </h4>
            </div>
            <i className="bi bi-check-circle text-4xl opacity-75"></i>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h5 className="mb-0 text-base font-semibold text-slate-900">
            <i className="bi bi-clock-history mr-2 text-berryfy-primary"></i>
            Recent Transactions
          </h5>
        </div>

        <div className="p-6">
          {payments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="pb-3 pr-4">Transaction</th>
                    <th className="pb-3 px-4">Amount</th>
                    <th className="pb-3 px-4">Method</th>
                    <th className="pb-3 px-4">Status</th>
                    <th className="pb-3 px-4">Date</th>
                    <th className="pb-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((payment: Payment) => (
                    <tr key={payment.id} className="transition hover:bg-slate-50">
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-900">{payment.transactionId}</span>
                          {payment.orderId && (
                            <small className="text-xs text-slate-500">
                              Order #{payment.orderId}
                            </small>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">${payment.amount.toFixed(2)}</span>
                          <small className="text-xs text-slate-500">{payment.currency}</small>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center">
                          <i className={`bi ${getMethodIcon(payment.method)} mr-2 text-berryfy-primary`}></i>
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-800">{getMethodText(payment.method)}</span>
                            {payment.cardLast4 && (
                              <small className="text-xs text-slate-500">****{payment.cardLast4}</small>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(payment.status)}`}>
                          {getStatusText(payment.status)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="text-slate-700">{new Date(payment.createdAt).toLocaleDateString()}</span>
                          <small className="text-xs text-slate-500">
                            {new Date(payment.createdAt).toLocaleTimeString()}
                          </small>
                        </div>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs" role="group">
                          <Link
                            href={`/profile/payments/${payment.id}`}
                            className="inline-flex items-center justify-center px-2.5 py-1.5 text-xs text-berryfy-primary no-underline transition hover:bg-indigo-50"
                            title="View Receipt"
                          >
                            <i className="bi bi-receipt"></i>
                          </Link>
                          
                          {payment.orderId && (
                            <Link
                              href={`/orders/${payment.orderId}`}
                              className="inline-flex items-center justify-center border-l border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 no-underline transition hover:bg-slate-50"
                              title="View Order"
                            >
                              <i className="bi bi-box-seam"></i>
                            </Link>
                          )}
                          
                          {payment.status === PaymentStatus.Completed && (
                            <Link
                              href={`/api/receipts/${payment.id}/download`}
                              className="inline-flex items-center justify-center border-l border-slate-200 px-2.5 py-1.5 text-xs text-sky-600 no-underline transition hover:bg-sky-50"
                              title="Download Receipt"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <i className="bi bi-download"></i>
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center">
              <i className="bi bi-credit-card mb-3 block text-7xl text-slate-300"></i>
              <h5 className="mb-1 text-lg font-semibold text-slate-600">No payment history</h5>
              <p className="mb-6 text-sm text-slate-500">You haven&apos;t made any payments yet.</p>
              <Link
                href="/products"
                className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
              >
                <i className="bi bi-shop mr-2"></i>
                Start Shopping
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <i className="bi bi-question-circle mb-3 block text-4xl text-berryfy-primary"></i>
          <h5 className="mb-2 text-base font-semibold text-slate-900">Need Help?</h5>
          <p className="mb-4 text-sm text-slate-500">
            Have questions about a payment? Our support team is here to help.
          </p>
          <a
            href="mailto:support@berryfy.org"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-envelope mr-2"></i>
            Contact Support
          </a>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <i className="bi bi-shield-check mb-3 block text-4xl text-emerald-600"></i>
          <h5 className="mb-2 text-base font-semibold text-slate-900">Secure Payments</h5>
          <p className="mb-4 text-sm text-slate-500">
            All your payments are protected with bank-level security and encryption.
          </p>
          <Link
            href="/security"
            className="inline-flex items-center justify-center rounded-lg border border-emerald-600 bg-white px-4 py-2 text-sm font-medium text-emerald-700 no-underline transition hover:bg-emerald-600 hover:text-white"
          >
            <i className="bi bi-info-circle mr-2"></i>
            Learn More
          </Link>
        </div>
      </div>
    </div>
  );
}
