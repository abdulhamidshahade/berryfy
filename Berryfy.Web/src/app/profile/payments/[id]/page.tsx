import { unstable_rethrow } from 'next/navigation';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPaymentById } from '../../../../lib/actions/payment-actions';
import { getOrderByPaymentId } from '../../../../lib/actions/order-actions';
import { PaymentStatus, PaymentMethod } from '../../../../types/payment';
import { OrderStatus } from '../../../../types/order';

interface ReceiptPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ReceiptPage({ params }: ReceiptPageProps) {
  try {
    return await loadReceiptPage({ params });
  } catch (error) {
    unstable_rethrow(error);
    console.error('Error loading payment:', error);
    notFound();
  }
}

async function loadReceiptPage({ params }: ReceiptPageProps) {
  const { id } = await params;
  const paymentId = parseInt(id);

  if (isNaN(paymentId)) {
    notFound();
  }

  const payment = await getPaymentById(paymentId);
  if (!payment) {
    notFound();
  }

  let order = null;
  if (payment.orderId) {
    try {
      order = await getOrderByPaymentId(paymentId);
    } catch (error) {
      console.warn('Order not found for payment:', paymentId);
    }
  }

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
          <li>
            <Link href="/profile/payments" className="text-berryfy-primary no-underline hover:underline">Payment History</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-700" aria-current="page">Receipt</li>
        </ol>
      </nav>

      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-slate-900">Payment Receipt</h1>
          <p className="mb-0 text-sm text-slate-500">Transaction ID: {payment.transactionId}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/profile/payments"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
          >
            <i className="bi bi-arrow-left mr-2"></i>
            Back to Payments
          </Link>
          {payment.status === PaymentStatus.Completed && (
            <Link
              href={`/api/receipts/${payment.id}/download`}
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="bi bi-download mr-2"></i>
              Download PDF
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="berryfy-gradient px-6 py-4 text-white">
              <h5 className="mb-0 text-base font-semibold">
                <i className="bi bi-receipt mr-2"></i>
                Receipt Details
              </h5>
            </div>
            <div className="p-6">
              <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-1 text-sm text-slate-600">
                  <h6 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Transaction Information
                  </h6>
                  <p className="mb-0"><strong className="text-slate-900">Transaction ID:</strong> {payment.transactionId}</p>
                  <p className="mb-0"><strong className="text-slate-900">Date:</strong> {new Date(payment.createdAt).toLocaleDateString()}</p>
                  <p className="mb-0"><strong className="text-slate-900">Time:</strong> {new Date(payment.createdAt).toLocaleTimeString()}</p>
                  {payment.completedAt && (
                    <p className="mb-0"><strong className="text-slate-900">Completed:</strong> {new Date(payment.completedAt).toLocaleDateString()}</p>
                  )}
                </div>
                <div className="space-y-1 text-sm text-slate-600">
                  <h6 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Payment Method
                  </h6>
                  <p className="mb-0"><strong className="text-slate-900">Method:</strong> {getMethodText(payment.method)}</p>
                  <p className="mb-0"><strong className="text-slate-900">Provider:</strong> {payment.provider}</p>
                  {payment.cardLast4 && (
                    <p className="mb-0"><strong className="text-slate-900">Card:</strong> **** **** **** {payment.cardLast4}</p>
                  )}
                  {payment.cardBrand && (
                    <p className="mb-0"><strong className="text-slate-900">Brand:</strong> {payment.cardBrand}</p>
                  )}
                </div>
              </div>

              {payment.payerName && (
                <div className="mb-6 space-y-1 text-sm text-slate-600">
                  <h6 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Billing Information
                  </h6>
                  <p className="mb-0"><strong className="text-slate-900">Name:</strong> {payment.payerName}</p>
                  {payment.payerEmail && (
                    <p className="mb-0"><strong className="text-slate-900">Email:</strong> {payment.payerEmail}</p>
                  )}
                  {payment.billingAddress1 && (
                    <div className="mt-1 space-y-0.5">
                      <p className="mb-0"><strong className="text-slate-900">Address:</strong></p>
                      <p className="mb-0">{payment.billingAddress1}</p>
                      {payment.billingAddress2 && <p className="mb-0">{payment.billingAddress2}</p>}
                      <p className="mb-0">
                        {payment.billingCity}, {payment.billingState} {payment.billingPostalCode}
                      </p>
                      <p className="mb-0">{payment.billingCountry}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="border-t border-slate-200 pt-5">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2 text-sm">
                    <h6 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Amount Details
                    </h6>
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal:</span>
                      <span className="font-medium text-slate-900">${payment.amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Processing Fee:</span>
                      <span className="font-medium text-slate-900">${payment.processingFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                      <span>Total Paid:</span>
                      <span className="text-berryfy-primary">${payment.amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Net Amount:</span>
                      <span>${payment.netAmount.toFixed(2)}</span>
                    </div>
                  </div>
                  <div>
                    <h6 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Status
                    </h6>
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${getStatusBadgeClass(payment.status)}`}>
                      {getStatusText(payment.status)}
                    </span>
                    {payment.notes && (
                      <div className="mt-4">
                        <h6 className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Notes
                        </h6>
                        <p className="mb-0 text-sm text-slate-600">{payment.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {order && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="bg-sky-600 px-6 py-4 text-white">
                <h5 className="mb-0 text-base font-semibold">
                  <i className="bi bi-box-seam mr-2"></i>
                  Order Details
                </h5>
              </div>
              <div className="p-6">
                <div className="mb-4 grid grid-cols-1 gap-4 text-sm text-slate-600 md:grid-cols-2">
                  <div className="space-y-1">
                    <p className="mb-0"><strong className="text-slate-900">Order #:</strong> {order.referenceNumber || order.id}</p>
                    <p className="mb-0"><strong className="text-slate-900">Status:</strong> {Object.keys(OrderStatus)[order.status]}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="mb-0"><strong className="text-slate-900">Customer:</strong> {order.customerEmail}</p>
                    {order.customerPhone && (
                      <p className="mb-0"><strong className="text-slate-900">Phone:</strong> {order.customerPhone}</p>
                    )}
                  </div>
                </div>

                {order.orderItems && order.orderItems.length > 0 && (
                  <div className="mb-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="pb-2.5 pr-4">Product</th>
                          <th className="pb-2.5 px-4">Quantity</th>
                          <th className="pb-2.5 px-4">Price</th>
                          <th className="pb-2.5 pl-4 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {order.orderItems.map(item => (
                          <tr key={item.id}>
                            <td className="py-2.5 pr-4 font-medium text-slate-900">{item.productName}</td>
                            <td className="py-2.5 px-4 text-slate-700">{item.quantity}</td>
                            <td className="py-2.5 px-4 text-slate-700">${item.unitPrice.toFixed(2)}</td>
                            <td className="py-2.5 pl-4 text-right font-semibold text-slate-900">${item.totalPrice.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex justify-end">
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center justify-center rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-medium text-sky-700 no-underline transition hover:bg-sky-50"
                  >
                    <i className="bi bi-eye mr-2"></i>
                    View Full Order
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h5 className="mb-0 text-base font-semibold text-slate-900">Quick Actions</h5>
            </div>
            <div className="p-5">
              <div className="grid gap-2.5">
                {payment.status === PaymentStatus.Completed && (
                  <Link
                    href={`/api/receipts/${payment.id}/download`}
                    className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="bi bi-download mr-2"></i>
                    Download Receipt
                  </Link>
                )}
                
                {order && (
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
                  >
                    <i className="bi bi-box-seam mr-2"></i>
                    View Order
                  </Link>
                )}
                
                <Link
                  href="/profile/payments"
                  className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
                >
                  <i className="bi bi-arrow-left mr-2"></i>
                  Back to Payments
                </Link>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h5 className="mb-0 text-base font-semibold text-slate-900">Need Help?</h5>
            </div>
            <div className="p-5">
              <p className="mb-4 text-sm text-slate-600">
                Have questions about this payment? Our support team is here to help.
              </p>
              <div className="grid gap-2">
                <a
                  href="mailto:support@berryfy.org"
                  className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-3 py-1.5 text-xs font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
                >
                  <i className="bi bi-envelope mr-2"></i>
                  Contact Support
                </a>
                <Link
                  href="/help"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 no-underline transition hover:bg-slate-50"
                >
                  <i className="bi bi-question-circle mr-2"></i>
                  Help Center
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
